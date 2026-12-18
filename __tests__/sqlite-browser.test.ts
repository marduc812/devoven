import { checkDatabaseHeader, checkSqlTail, quoteIdentifier, readCell } from '@/Components/Functions/SqliteBrowserTools/logic';

describe('SQLite Browser', () => {
  const validHeader = new Uint8Array(100);
  validHeader.set(Buffer.from('SQLite format 3\0'));
  validHeader[18] = validHeader[19] = 1;

  it('accepts a SQLite header and rejects invalid and WAL headers', () => {
    expect(() => checkDatabaseHeader(validHeader)).not.toThrow();
    expect(() => checkDatabaseHeader(validHeader.subarray(0, 99))).toThrow('valid SQLite');
    expect(() => checkDatabaseHeader(new Uint8Array(100))).toThrow('valid SQLite');
    const walHeader = validHeader.slice();
    walHeader[18] = walHeader[19] = 2;
    expect(() => checkDatabaseHeader(walHeader)).toThrow('WAL mode');
  });

  it('quotes table names containing double quotes and SQL punctuation', () => {
    expect(quoteIdentifier('logs"; DROP TABLE logs;')).toBe('"logs""; DROP TABLE logs;"');
  });

  it('accepts trailing comments and separators but rejects another statement', () => {
    expect(() => checkSqlTail(' ; -- comment\n /* comment */ ')).not.toThrow();
    expect(() => checkSqlTail(' -- comment\n SELECT 2;')).toThrow('one SQL statement');
    expect(() => checkSqlTail(' /* comment */ DELETE FROM logs;')).toThrow('one SQL statement');
  });

  it('keeps large integers exact and distinguishes text from null', () => {
    expect(readCell(9223372036854775807n)).toEqual({ text: '9223372036854775807', kind: 'value' });
    expect(readCell('NULL')).toMatchObject({ text: 'NULL', kind: 'value' });
    expect(readCell(null)).toEqual({ text: 'NULL', kind: 'null' });
    expect(readCell('a'.repeat(513))).toMatchObject({ text: 'a'.repeat(512), shortened: true });
  });

  it('shows BLOB bytes in hex and limits the preview to 64 bytes', () => {
    expect(readCell(new Uint8Array([0, 1, 0xab, 0xff]))).toEqual({
      text: '0001abff', kind: 'blob', byteLength: 4, shortened: false,
    });
    expect(readCell(new Int8Array([0, -1, 2]).subarray(1, 2))).toMatchObject({
      text: 'ff', byteLength: 1,
    });
    expect(readCell(new ArrayBuffer(0))).toEqual({
      text: '', kind: 'blob', byteLength: 0, shortened: false,
    });
    expect(readCell(new Uint8Array(65).fill(0xab))).toEqual({
      text: 'ab'.repeat(64), kind: 'blob', byteLength: 65, shortened: true,
    });
  });
});
