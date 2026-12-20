import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
test('local server serves the app and rejects unknown paths', async t=>{
  const child = spawn(process.execPath,['server.mjs'],{cwd:fileURLToPath(new URL('.',import.meta.url)),env:{...process.env,PORT:'0'},stdio:['ignore','pipe','pipe']});
  t.after(()=>child.kill());
  const [chunk] = await once(child.stdout,'data');
  const url = String(chunk).match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
  assert.ok(url,'server announced its URL');
  for (const [route,type] of [['/','text/html'],['/style.css','text/css'],['/app.mjs','text/javascript'],['/core.mjs','text/javascript']]) {
    const response = await fetch(url+route);
    assert.equal(response.status,200);
    assert.ok(response.headers.get('content-type').includes(type));
    assert.ok((await response.text()).length);
  }
  assert.deepEqual(await (await fetch(url+'/health')).json(),{status:'ok'});
  assert.equal((await fetch(url+'/package.json')).status,404);
  assert.equal((await fetch(url+'/',{method:'POST'})).status,404);
});
