import { execFileSync } from 'node:child_process';
import path from 'node:path';

const { assertSupportedNode } = require('../scripts/check-node.cjs');

describe('Node security minimum', () => {
  it.each(['26.15.0', '26.15.1', '26.16.0'])('accepts patched Node %s', version => {
    expect(() => assertSupportedNode(version)).not.toThrow();
  });

  it.each(['22.24.0', '24.24.0', '26.14.0', '26.15.0-rc.1', '27.0.0', 'invalid'])('rejects unsupported Node %s', version => {
    expect(() => assertSupportedNode(version)).toThrow('requires Node.js >=26.15.0 <27');
  });

  it('checks the actual process version by default', () => {
    expect(() => assertSupportedNode()).not.toThrow();
  });

  it('rejects a vulnerable runtime when Next loads its configuration', () => {
    const config = path.resolve(__dirname, '../next.config.js');
    expect(() => execFileSync(process.execPath, ['-e',
      `Object.defineProperty(process.versions, 'node', { value: '26.14.0' }); require(${JSON.stringify(config)});`,
    ], { stdio: 'pipe' })).toThrow(/requires Node.js >=26.15.0 <27/);
  });
});
