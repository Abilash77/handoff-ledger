import {mkdir, copyFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(root,'dist');
await mkdir(out,{recursive:true});
for (const file of ['index.html','style.css','app.mjs','core.mjs','server.mjs','RUN.txt']) {
  await copyFile(path.join(root,file),path.join(out,file));
}
console.log('Built static app and local server in dist/');
