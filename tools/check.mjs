#!/usr/bin/env node
/* Package sanity check: manifest, referenced files, JS syntax, HTML references, rulesets. Run: npm run check */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'extension');
let bad = 0;
const fail = (m) => {
  console.error('✗', m);
  bad++;
};
const ok = (m) => console.log('✓', m);
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
if (manifest.manifest_version !== 3) fail('manifest_version must be 3');
if (manifest.incognito !== 'not_allowed') fail('incognito should be not_allowed');
if (!/^\d+\.\d+\.\d+$/.test(manifest.version)) fail('version must be x.y.z');
const refs = [
  manifest.background?.service_worker,
  manifest.action?.default_popup,
  manifest.options_page,
  manifest.side_panel?.default_path,
  manifest.devtools_page,
  ...Object.values(manifest.icons || {}),
  ...Object.values(manifest.action?.default_icon || {}),
  ...(manifest.declarative_net_request?.rule_resources || []).map((r) => r.path),
].filter(Boolean);
for (const r of refs) if (!fs.existsSync(path.join(root, r))) fail('missing file referenced by manifest: ' + r);
ok(`manifest references ${refs.length} files`);
const walk = (d) =>
  fs
    .readdirSync(d, { withFileTypes: true })
    .flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = walk(path.join(root, 'src'));
let n = 0;
for (const f of files.filter((f) => f.endsWith('.js'))) {
  try {
    execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
    n++;
  } catch (e) {
    fail(
      'syntax error in ' + path.relative(root, f) + '\n' + e.stderr.toString().split('\n').slice(0, 4).join('\n')
    );
  }
}
ok(`${n} JavaScript files parse`);
let h = 0;
for (const f of files.filter((f) => f.endsWith('.html'))) {
  for (const m of fs.readFileSync(f, 'utf8').matchAll(/(?:src|href)="([^"#?]+)"/g)) {
    if (/^(https?:|data:|\/\/)/.test(m[1])) continue;
    if (!fs.existsSync(path.resolve(path.dirname(f), m[1])))
      fail(`${path.relative(root, f)} references missing ${m[1]}`);
    h++;
  }
}
ok(`${h} HTML references resolve`);
for (const f of files.filter((f) => /rules.*\.json$/.test(f))) JSON.parse(fs.readFileSync(f, 'utf8'));
const cat = JSON.parse(fs.readFileSync(path.join(root, 'rulesets', 'catalog.json'), 'utf8')),
  declared = new Set((manifest.declarative_net_request?.rule_resources || []).map((r) => r.id));
for (const c of cat) if (!declared.has(c.id)) fail('catalog id not declared in manifest: ' + c.id);
ok(`${cat.length} filter collections declared`);
const bg = fs.readFileSync(path.join(root, 'src', 'background.js'), 'utf8');
if (
  /(^|[^.\w])eval\(|new Function\(/.test(
    files
      .filter((f) => f.endsWith('.js'))
      .map((f) => fs.readFileSync(f, 'utf8'))
      .join('\n')
      .replace(/\/\*[\s\S]*?\*\//g, '')
  )
)
  fail('eval/new Function found in extension code');
else ok('no eval / new Function in extension code');
void bg;
if (bad) {
  console.error(`\n${bad} problem(s)`);
  process.exit(1);
}

// Check the runtime's injection order and parse the rules actually shipped by Chrome.
const errors = [];
const scriptList = [...bg.matchAll(/['"](src\/[\w-]+\.js)['"]/g)].map((m) => m[1]);
for (const name of scriptList) if (!fs.existsSync(path.join(root, name))) errors.push(name);
for (const scripts of [
  scriptList,
  ...['sidepanel', 'options'].map((name) =>
    [...fs.readFileSync(path.join(root, 'src', name + '.html'), 'utf8').matchAll(/src="([\w-]+\.js)"/g)].map(
      (m) => 'src/' + m[1]
    )
  ),
]) {
  const v = scripts.indexOf('src/vectors.js'),
    w = scripts.indexOf('src/workspace.js'),
    p = scripts.indexOf('src/panel.js');
  if (v < 0 || v >= w || w >= p) errors.push('Vector, workspace and panel scripts must load in order');
}
const resources = manifest.declarative_net_request.rule_resources;
for (const item of resources) {
  const data = JSON.parse(fs.readFileSync(path.join(root, item.path), 'utf8'));
  const row = cat.find((v) => v.id === item.id);
  if (!Array.isArray(data) || !row || row.count !== data.length) errors.push('Bad rule count in ' + item.path);
}
if (errors.length) throw Error(errors.join('\n'));
ok('All injected scripts and ' + resources.length + ' filter collection counts verified');
console.log('\nAll checks passed');
