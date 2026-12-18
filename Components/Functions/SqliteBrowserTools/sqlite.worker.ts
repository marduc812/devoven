import sqlite3InitModule from '@sqlite.org/sqlite-wasm';
import { checkDatabaseHeader, checkSqlTail, quoteIdentifier, readCell } from './logic';
import {
  MAX_FILE_BYTES, MAX_FILE_MIB, MAX_SQL_LENGTH, PAGE_SIZE, QUERY_LIMIT,
  type Cell, type Relation, type Request, type Response, type Result,
} from './protocol';

type SQLite = Awaited<ReturnType<typeof sqlite3InitModule>>;
type Database = InstanceType<SQLite['oo1']['DB']>;

const MAX_COLUMNS = 200;
const SCHEMA_PRAGMAS = new Set([
  'table_list', 'table_info', 'table_xinfo', 'index_list', 'index_info', 'index_xinfo', 'foreign_key_list',
]);

let sqlite: SQLite;
let db: Database | undefined;
let relations: Relation[] = [];
let deadline = 0;
let timedOut = false;

async function open(file: File): Promise<Response> {
  if (file.size > MAX_FILE_BYTES) throw new Error(`Choose a database up to ${MAX_FILE_MIB} MiB.`);

  const bytes = new Uint8Array(await file.arrayBuffer());
  checkDatabaseHeader(bytes);

  sqlite = await sqlite3InitModule();
  const { capi, oo1, wasm } = sqlite;
  const database = new oo1.DB();
  try {
    const data = wasm.allocFromTypedArray(bytes);
    // SQLite owns the buffer after this call, including when deserialization fails.
    database.checkRc(capi.sqlite3_deserialize(
      database, 'main', data, bytes.length, bytes.length,
      capi.SQLITE_DESERIALIZE_FREEONCLOSE | capi.SQLITE_DESERIALIZE_READONLY,
    ));
    database.exec('PRAGMA trusted_schema = OFF; PRAGMA temp_store = MEMORY;');
    capi.sqlite3_limit(database, capi.SQLITE_LIMIT_LENGTH, 8 * 1024 * 1024);
    capi.sqlite3_progress_handler(database, 1_000, () => {
      timedOut = performance.now() > deadline;
      return Number(timedOut);
    }, 0);

    deadline = performance.now() + 3_000;
    relations = database.selectArrays(`
      SELECT name, CASE type WHEN 'view' THEN 'view' ELSE 'table' END
      FROM pragma_table_list
      WHERE schema = 'main' AND type IN ('table', 'view', 'virtual')
        AND name NOT GLOB 'sqlite_*'
      ORDER BY name COLLATE NOCASE, name
    `).map(([name, type]) => ({ name: String(name), type: type as Relation['type'] }));

    database.checkRc(capi.sqlite3_set_authorizer(database, (_context, action, name, argument) => {
      switch (action) {
        case capi.SQLITE_READ:
        case capi.SQLITE_SELECT:
        case capi.SQLITE_RECURSIVE:
          return capi.SQLITE_OK;
        case capi.SQLITE_FUNCTION:
          return argument === 'load_extension' ? capi.SQLITE_DENY : capi.SQLITE_OK;
        case capi.SQLITE_PRAGMA: {
          // FTS5 checks data_version when it reads its index.
          const pragma = String(name).toLowerCase();
          return SCHEMA_PRAGMAS.has(pragma) || (pragma === 'data_version' && !argument)
            ? capi.SQLITE_OK : capi.SQLITE_DENY;
        }
        default:
          return capi.SQLITE_DENY;
      }
    }, 0));

    db = database;
    return { type: 'opened', relations };
  } catch (error) {
    database.close();
    throw error;
  }
}

function collect(sql: string, limit: number, bind?: number[]): Result {
  if (!db) throw new Error('Open a SQLite database first.');
  if (sql.includes('\0') || sql.length > MAX_SQL_LENGTH) throw new Error('This SQL statement is too long or contains a null character.');

  const statement = db.prepare(sql);
  try {
    const { capi } = sqlite;
    checkSqlTail(sql.slice(capi.sqlite3_sql(statement).length));
    if (statement.columnCount === 0) throw new Error('Run a read-only query that returns columns.');
    if (statement.columnCount > MAX_COLUMNS) throw new Error(`Select up to ${MAX_COLUMNS} columns at a time.`);

    if (bind) statement.bind(bind);
    const columns = statement.getColumnNames();
    const rows: Cell[][] = [];
    while (statement.step()) {
      if (rows.length === limit) return { columns, rows, hasMore: true };
      rows.push(statement.get([]).map(readCell));
    }
    return { columns, rows, hasMore: false };
  } finally {
    statement.finalize();
  }
}

const send = (response: Response) => self.postMessage(response);

self.onmessage = async ({ data }: MessageEvent<Request>) => {
  timedOut = false;
  deadline = performance.now() + 3_000;
  try {
    switch (data.type) {
      case 'open':
        send(await open(data.file));
        break;
      case 'browse': {
        const { page, table } = data;
        if (!relations.some(relation => relation.name === table)) throw new Error('Choose a table or view.');
        const sql = `SELECT * FROM main.${quoteIdentifier(table)} LIMIT ? OFFSET ?`;
        send({ type: 'browsed', page, result: collect(sql, PAGE_SIZE, [PAGE_SIZE + 1, page * PAGE_SIZE]) });
        break;
      }
      case 'query':
        send({ type: 'queried', result: collect(data.sql, QUERY_LIMIT) });
        break;
    }
  } catch (error) {
    let message = error instanceof Error ? error.message : String(error);
    if (timedOut) message = 'SQLite stopped the query after 3 seconds.';
    else if (/not authorized|authorization denied/i.test(message)) message = 'Only read-only SQL queries are allowed.';
    send({ type: 'error', message });
  }
};
