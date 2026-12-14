// Node 26.15.0 includes the December 2026 security fixes.
function assertSupportedNode(version = process.versions.node) {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);
  const [major, minor] = match ? match.slice(1).map(Number) : [];
  if (major !== 26 || minor < 15) {
    throw new Error(
      `DevOven requires Node.js >=26.15.0 <27. You are running ${version}. ` +
      'Run nvm install && nvm use, or install a patched Node.js 26 release.',
    );
  }
}

module.exports = { assertSupportedNode };

if (require.main === module) assertSupportedNode();
