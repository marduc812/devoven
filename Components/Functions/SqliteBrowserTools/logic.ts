import { bytesToHex } from '@noble/hashes/utils.js';
import type { SqlValue } from '@sqlite.org/sqlite-wasm';
import type { Cell } from './protocol';

const HEADER = 'SQLite format 3\0';
const MAX_CELL_LENGTH = 512;
const MAX_BLOB_PREVIEW_BYTES = 64;

export function checkDatabaseHeader(bytes: Uint8Array): void {
  if (bytes.length < 100 || String.fromCharCode(...bytes.subarray(0, HEADER.length)) !== HEADER) {
    throw new Error('Choose a valid SQLite database file.');
  }
  if (bytes[18] === 2 || bytes[19] === 2) {
    throw new Error('This database uses WAL mode. Make a SQLite backup, run PRAGMA journal_mode=DELETE on the backup, then open it here.');
  }
}

export function quoteIdentifier(name: string): string {
  return '"' + name.replaceAll('"', '""') + '"';
}

export function checkSqlTail(tail: string): void {
  const trivia = /[\t\n\v\f\r ;\uFEFF]+|--[^\n]*|\/\*[^]*?\*\//y;
  while (trivia.lastIndex < tail.length) {
    if (!trivia.test(tail)) throw new Error('Run one SQL statement at a time.');
  }
}

export function readCell(value: SqlValue): Cell {
  if (value === null) return { text: 'NULL', kind: 'null' };
  if (typeof value === 'string') {
    return { text: value.slice(0, MAX_CELL_LENGTH), kind: 'value', shortened: value.length > MAX_CELL_LENGTH };
  }
  if (typeof value === 'object') {
    const bytes = value instanceof Uint8Array
      ? value
      : value instanceof Int8Array
        ? new Uint8Array(value.buffer, value.byteOffset, value.byteLength)
        : new Uint8Array(value);
    return {
      text: bytesToHex(bytes.subarray(0, MAX_BLOB_PREVIEW_BYTES)),
      kind: 'blob',
      byteLength: bytes.byteLength,
      shortened: bytes.byteLength > MAX_BLOB_PREVIEW_BYTES,
    };
  }
  return { text: String(value), kind: 'value' };
}
