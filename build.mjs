import { mkdir, copyFile, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createHash } from 'node:crypto';
const root = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(root, 'dist');
await mkdir(out, { recursive: true });
const modules = ['core', 'extract', 'ledger', 'graph', 'context', 'integrity'];
for (const file of [
  'index.html',
  'style.css',
  'app.mjs',
  ...modules.map((m) => m + '.mjs'),
  'server.mjs',
  'RUN.txt',
]) {
  await copyFile(path.join(root, file), path.join(out, file));
}
// Isolate each local module. Support named imports and declaration exports only.
const read = async (file) => (await readFile(path.join(root, file), 'utf8')).replace(/\r\n/g, '\n');
const [html, css, app] = await Promise.all(['index.html', 'style.css', 'app.mjs'].map(read));
const chunks = [];
for (const name of modules) {
  const body = (await read(name + '.mjs')).replace(/^import {[^}]+} from ['"][^'"]+['"];?/gm, '');
  const imports = app.match(new RegExp("^import ({[^}]+}) from '\\./" + name + "\\.mjs';", 'm'));
  if (!imports) throw Error('Missing local module ' + name);
  chunks.push(
    'const ' + imports[1] + '=(()=>{\n' + body.replace(/^export /gm, '') + '\nreturn ' + imports[1] + ';})();'
  );
}
const source =
  chunks.join('\n') +
  '\n' +
  app.replace(/^import {[^}]+} from '\.\/(core|extract|ledger|graph|context|integrity)\.mjs';/gm, '');
if (/^(import|export) /m.test(source) || /<\/script/i.test(source)) throw Error('Unexpected module syntax');
const standalone = html
  .replace(
    "script-src 'self'",
    "script-src 'sha256-" + createHash('sha256').update(source).digest('base64') + "'"
  )
  .replace('<link rel="stylesheet" href="./style.css">', () => '<style>' + css + '</style>')
  .replace(
    '<script type="module" src="./app.mjs"></script>',
    () => '<script type="module">' + source + '</script>'
  );
if (/src="\.\/|href="\.\//.test(standalone)) throw Error('Offline release still references other files');
await writeFile(path.join(out, 'Handoff-Ledger.html'), standalone);
console.log('Built dist/Handoff-Ledger.html and local server.');
