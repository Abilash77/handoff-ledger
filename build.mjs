import {mkdir, copyFile, readFile, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(root,'dist');
await mkdir(out,{recursive:true});
for (const file of ['index.html','style.css','app.mjs','core.mjs','server.mjs','RUN.txt']) {
  await copyFile(path.join(root,file),path.join(out,file));
}
// Only the two local modules are bundled. Fail if a future import needs a bundler.
const read = file => readFile(path.join(root,file),'utf8');
const [html, css, core, app] = await Promise.all(['index.html','style.css','core.mjs','app.mjs'].map(read));
const source = core.replace(/^export /gm,'')+'\n'+app.replace(/^import [^\n]+ from '\.\/core\.mjs';/m,'');
if (/^(import|export) /m.test(source) || /<\/script/i.test(source)) throw Error('Unexpected module syntax');
const standalone = html
  .replace('<link rel="stylesheet" href="./style.css">',()=>'<style>'+css+'</style>')
  .replace('<script type="module" src="./app.mjs"></script>',()=>'<script type="module">'+source+'</script>');
if (/src="\.\/|href="\.\//.test(standalone)) throw Error('Offline release still references other files');
await writeFile(path.join(out,'Handoff-Ledger.html'),standalone);
console.log('Built dist/Handoff-Ledger.html and local server.');
