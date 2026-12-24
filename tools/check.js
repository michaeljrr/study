// Checks sites.js: required fields, known group and diagram, and that every link is live.
// Run from the study/ folder: node tools/check.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), window = {};
for (const f of ['sites.js', 'assets/art.js']) vm.runInNewContext(fs.readFileSync(path.join(root, f), 'utf8'), { window });
const { SITES, GROUPS, ART } = window, bad = [], urls = [], ids = new Set();

for (const s of SITES) {
  const name = s.id || s.title || '(no id)';
  for (const k of ['id', 'group', 'title', 'about', 'color']) if (!s[k]) bad.push(`${name}: missing ${k}`);
  if (ids.has(s.id)) bad.push(`${name}: listed twice`);
  ids.add(s.id);
  if (!GROUPS.some(g => g.id === s.group)) bad.push(`${name}: unknown group "${s.group}"`);
  if (s.art && !ART[s.art]) bad.push(`${name}: unknown art "${s.art}"`);
  if (s.progress && !(s.progress.key && s.progress.total && s.progress.label)) bad.push(`${name}: progress needs key, total and label`);
  const base = s.url || `https://michaeljrr.github.io/${s.id}/`;
  urls.push(base, ...(s.links || []).map(([, u]) => new URL(u, base).href));
}
Promise.all(urls.map(async u => {
  try { const r = await fetch(u, { signal: AbortSignal.timeout(20000) }); if (!r.ok) bad.push(`${u}: HTTP ${r.status}`); }
  catch (e) { bad.push(`${u}: ${e.message}`); }
})).then(() => {
  bad.forEach(b => console.log('  ' + b));
  console.log(`sites ${SITES.length}, links ${urls.length}, bad ${bad.length}`);
  process.exitCode = bad.length ? 1 : 0;
});
