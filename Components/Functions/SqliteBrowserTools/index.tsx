'use client';

import { useEffect, useRef, useState } from 'react';
import { IoCloudUploadOutline } from 'react-icons/io5';
import Panel from '@/Components/MainView/MainPanel/Panel';
import { quoteIdentifier } from './logic';
import {
  MAX_FILE_BYTES, MAX_FILE_MIB, MAX_SQL_LENGTH, PAGE_SIZE, QUERY_LIMIT,
  type Relation, type Request, type Response, type Result,
} from './protocol';

const labelClass = 'text-xs font-bold uppercase tracking-widest text-gray-500';
const fieldClass = 'border border-gray-300 bg-white p-2 text-sm text-gray-900 font-mono focus:outline-none focus:border-gray-900';
const buttonBase = 'border px-3 py-1.5 text-xs font-bold uppercase tracking-wide transition-colors disabled:opacity-40 disabled:cursor-not-allowed';
const buttonClass = `${buttonBase} border-gray-300 bg-white text-gray-700 hover:border-gray-900 hover:text-gray-900`;

function Results({ result, title }: { result: Result; title: string }) {
  return (
    <div role="region" aria-label={title} tabIndex={0} className="max-h-[28rem] overflow-auto border border-gray-300 bg-white focus-visible:outline focus-visible:outline-2">
      <table className="w-full border-separate border-spacing-0 text-left font-mono text-xs text-gray-900">
        <thead className="sticky top-0 bg-gray-50">
          <tr>
            {result.columns.map((column, index) => (
              <th key={index} scope="col" className="max-w-72 break-words border-b border-gray-300 px-3 py-2 font-semibold">{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {result.rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="hover:bg-gray-50">
              {row.map((cell, columnIndex) => (
                <td key={columnIndex} className="max-w-72 min-w-24 whitespace-pre-wrap break-words border-b border-gray-200 px-3 py-2 align-top">
                  {cell.kind === 'null' ? <span className="italic text-gray-500">{cell.text}</span> : cell.text}
                  {cell.shortened && <span className="text-gray-500" aria-label="Value shortened">…</span>}
                  {cell.kind === 'blob' && (
                    <span className="block text-gray-500">
                      BLOB · {cell.byteLength.toLocaleString()} {cell.byteLength === 1 ? 'byte' : 'bytes'}
                    </span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {result.rows.length === 0 && <p className="px-3 py-4 text-sm text-gray-500">No rows returned.</p>}
    </div>
  );
}

export function SqliteBrowser() {
  const [fileName, setFileName] = useState('');
  const [relations, setRelations] = useState<Relation[] | null>(null);
  const [selected, setSelected] = useState(0);
  const [mode, setMode] = useState<'browse' | 'query'>('browse');
  const [sql, setSql] = useState('');
  const [browse, setBrowse] = useState<{ page: number; result: Result } | null>(null);
  const [query, setQuery] = useState<Result | null>(null);
  const [pending, setPending] = useState<Request['type'] | null>(null);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const workerRef = useRef<Worker | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => {
    window.clearTimeout(timer.current);
    workerRef.current?.terminate();
    workerRef.current = null;
  }, []);

  function close() {
    window.clearTimeout(timer.current);
    workerRef.current?.terminate();
    workerRef.current = null;
    setFileName('');
    setRelations(null);
    setSelected(0);
    setMode('browse');
    setSql('');
    setBrowse(null);
    setQuery(null);
    setPending(null);
    setError('');
  }

  function send(worker: Worker, request: Request) {
    setPending(request.type);
    setError('');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      close();
      setError('SQLite stopped responding. Open the database again.');
    }, 20_000);
    worker.postMessage(request);
  }

  function open(file: File) {
    close();
    if (file.size > MAX_FILE_BYTES) {
      setError(`Choose a database up to ${MAX_FILE_MIB} MiB.`);
      return;
    }

    try {
      const worker = new Worker(new URL('./sqlite.worker.ts', import.meta.url), { type: 'module' });
      workerRef.current = worker;
      setFileName(file.name);
      worker.onerror = () => {
        if (workerRef.current !== worker) return;
        close();
        setError('The SQLite worker stopped. Open the database again.');
      };
      worker.onmessage = ({ data }: MessageEvent<Response>) => {
        if (workerRef.current !== worker) return;
        window.clearTimeout(timer.current);
        setPending(null);

        switch (data.type) {
          case 'opened': {
            setRelations(data.relations);
            const first = data.relations[0];
            if (first) {
              setSql(`SELECT * FROM ${quoteIdentifier(first.name)} LIMIT 100;`);
              send(worker, { type: 'browse', table: first.name, page: 0 });
            }
            break;
          }
          case 'browsed':
            setBrowse({ page: data.page, result: data.result });
            break;
          case 'queried':
            setQuery(data.result);
            break;
          case 'error':
            setError(data.message);
            break;
        }
      };
      send(worker, { type: 'open', file });
    } catch (err) {
      close();
      setError(err instanceof Error ? err.message : 'Could not start SQLite.');
    }
  }

  function loadPage(index: number, page: number) {
    const relation = relations?.[index];
    if (!relation || !workerRef.current || pending) return;
    if (selected !== index) setBrowse(null);
    setSelected(index);
    send(workerRef.current, { type: 'browse', table: relation.name, page });
  }

  function runQuery() {
    if (!workerRef.current || pending || !sql.trim()) return;
    setQuery(null);
    send(workerRef.current, { type: 'query', sql });
  }

  return (
    <Panel
      title="SQLite Browser"
      description="Open a local SQLite database to browse tables and views or run read-only SQL. Your file and queries stay in your browser."
      backColor="lime"
      extraElements={
        <div className="min-w-0 space-y-5">
          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className={labelClass}>Database file</span>
              {fileName && <button type="button" className={buttonClass} onClick={close}>Clear</button>}
            </div>
            <label
              onDragOver={event => { event.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={event => {
                event.preventDefault();
                setDragging(false);
                const file = event.dataTransfer.files[0];
                if (file) open(file);
              }}
              className={`flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 border border-dashed bg-white p-4 text-center transition-colors focus-within:outline focus-within:outline-2 ${dragging ? 'border-gray-900' : 'border-gray-300 hover:border-gray-900'}`}
            >
              <input
                type="file"
                accept=".sqlite,.sqlite3,.db,.db3,.s3db,application/vnd.sqlite3,application/x-sqlite3"
                aria-label="Open SQLite database"
                className="sr-only"
                onChange={event => {
                  const file = event.currentTarget.files?.[0];
                  if (file) open(file);
                  event.currentTarget.value = '';
                }}
              />
              <IoCloudUploadOutline aria-hidden="true" className="text-2xl text-gray-500" />
              <span className={fileName ? 'break-all font-mono text-sm text-gray-900' : labelClass}>
                {fileName || 'Drop a SQLite database or click to browse'}
              </span>
              <span className="text-xs text-gray-500">{fileName ? 'Click or drop a file to replace it' : `.sqlite, .sqlite3, or .db up to ${MAX_FILE_MIB} MiB`}</span>
            </label>
          </div>

          {relations && (
            <div className="space-y-4">
              <div role="group" aria-label="Database view" className="flex flex-wrap gap-2 border-b border-gray-200 pb-3">
                {(['browse', 'query'] as const).map(value => (
                  <button
                    key={value}
                    type="button"
                    className={mode === value ? `${buttonBase} border-gray-900 bg-gray-100 text-gray-900` : buttonClass}
                    aria-pressed={mode === value}
                    disabled={pending !== null}
                    onClick={() => { setMode(value); setError(''); }}
                  >
                    {value === 'browse' ? 'Browse data' : 'Run SQL'}
                  </button>
                ))}
              </div>

              {mode === 'browse' && (
                relations.length === 0 ? <p className="text-sm text-gray-500">This database has no tables or views.</p> : (
                  <div className="min-w-0 space-y-3">
                    <div className="flex flex-wrap items-end justify-between gap-3">
                      <label className="flex min-w-0 flex-col gap-1.5">
                        <span className={labelClass}>Table or view</span>
                        <select
                          className={`${fieldClass} max-w-full sm:max-w-96`}
                          value={selected}
                          disabled={pending !== null}
                          onChange={event => loadPage(Number(event.target.value), 0)}
                        >
                          {relations.map((relation, index) => (
                            <option key={relation.name} value={index}>{relation.name || '""'}{relation.type === 'view' ? ' (view)' : ''}</option>
                          ))}
                        </select>
                      </label>
                      {browse && (
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs text-gray-500" aria-live="polite">
                            {browse.result.rows.length
                              ? `Rows ${browse.page * PAGE_SIZE + 1} to ${browse.page * PAGE_SIZE + browse.result.rows.length}`
                              : '0 rows'}
                          </span>
                          <button type="button" className={buttonClass} disabled={pending !== null || browse.page === 0} onClick={() => loadPage(selected, browse.page - 1)}>Previous</button>
                          <button type="button" className={buttonClass} disabled={pending !== null || !browse.result.hasMore} onClick={() => loadPage(selected, browse.page + 1)}>Next</button>
                        </div>
                      )}
                    </div>
                    {browse && <Results result={browse.result} title="Table rows" />}
                  </div>
                )
              )}

              {mode === 'query' && (
                <form className="min-w-0 space-y-3" onSubmit={event => { event.preventDefault(); runQuery(); }}>
                  <label className="flex flex-col gap-1.5">
                    <span className={labelClass}>SQL query</span>
                    <textarea
                      className={`${fieldClass} w-full resize-y p-3`}
                      value={sql}
                      maxLength={MAX_SQL_LENGTH}
                      onChange={event => setSql(event.target.value)}
                      placeholder="SELECT * FROM my_table;"
                      rows={5}
                      spellCheck={false}
                      disabled={pending !== null}
                    />
                  </label>
                  <button type="submit" className={buttonClass} disabled={pending !== null || !sql.trim()}>Run query</button>
                  {query && (
                    <div className="space-y-2">
                      <p className="text-xs text-gray-500" aria-live="polite">
                        {query.hasMore ? `Showing the first ${QUERY_LIMIT} rows.` : `${query.rows.length} ${query.rows.length === 1 ? 'row' : 'rows'} returned.`}
                      </p>
                      <Results result={query} title="Query results" />
                    </div>
                  )}
                </form>
              )}
            </div>
          )}

          {pending && <p className="text-sm text-gray-500" role="status">{pending === 'open' ? 'Opening database…' : pending === 'browse' ? 'Loading rows…' : 'Running query…'}</p>}
          {error && <p className="break-words text-sm text-red-600 dark:text-red-400" role="alert">{error}</p>}
        </div>
      }
    />
  );
}
