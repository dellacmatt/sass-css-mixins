// Prints the changelog entry of a version: node scripts/release-notes.js 1.0.0
const fs = require('node:fs');
const path = require('node:path');

function releaseNotes(version) {
  const changelog = fs.readFileSync(path.join(__dirname, '../CHANGELOG.md'), 'utf8');
  const section = changelog.split(/^## /m).find((text) => text.split(/\s/)[0] === version);
  if (!section) throw new Error(`CHANGELOG.md has no entry for ${version}`);
  return section.slice(section.indexOf('\n')).trim();
}

module.exports = { releaseNotes };

if (require.main === module) console.log(releaseNotes(process.argv[2]));
