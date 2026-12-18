export const MAX_FILE_MIB = 64;
export const MAX_FILE_BYTES = MAX_FILE_MIB * 1024 * 1024;
export const PAGE_SIZE = 50;
export const QUERY_LIMIT = 100;
export const MAX_SQL_LENGTH = 32_000;

export type Relation = { name: string; type: 'table' | 'view' };

export type Cell =
  | { text: string; kind: 'value' | 'null'; shortened?: boolean }
  | { text: string; kind: 'blob'; shortened: boolean; byteLength: number };

export type Result = { columns: string[]; rows: Cell[][]; hasMore: boolean };

export type Request =
  | { type: 'open'; file: File }
  | { type: 'browse'; table: string; page: number }
  | { type: 'query'; sql: string };

export type Response =
  | { type: 'opened'; relations: Relation[] }
  | { type: 'browsed'; page: number; result: Result }
  | { type: 'queried'; result: Result }
  | { type: 'error'; message: string };
