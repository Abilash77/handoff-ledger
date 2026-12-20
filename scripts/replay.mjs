// Run the current interaction checks against two recorded snapshots.
// Only the five application files vary. Both runs use the same harness.
import {execFileSync, spawnSync} from 'node:child_process';
import {mkdtempSync, mkdirSync, rmSync, writeFileSync, copyFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('..',import.meta.url));
const revisions = ['cff1e957b6111b79ce3ce8212479a7a0818b8d23','49f18f93a92a55332bbe10f18a7d87ba9019821c'];
if (!process.env.BROWSER_PATH) throw Error('Set BROWSER_PATH to a Chromium executable');
for (const ref of revisions) {
  const dir = mkdtempSync(join(tmpdir(),'handoff-replay-'));
  try {
    for (const name of ['index.html','app.mjs','core.mjs','style.css','server.mjs']) {
      writeFileSync(join(dir,name),execFileSync('git',['show',ref+':'+name],{cwd:root}));
    }
    mkdirSync(join(dir,'scripts'));
    const script = join('scripts','interaction-check.mjs');
    copyFileSync(join(root,script),join(dir,script));
    const result = spawnSync(process.execPath,[script],{cwd:dir,encoding:'utf8',timeout:60000});
    if (result.error) throw result.error;
    if (ref===revisions[0]) {
      assert.equal(result.status,1);
      const failure = result.stderr.match(/INTERACTION_FAIL: changed deadline cancels acceptance/);
      assert.ok(failure,result.stderr);
      console.log(ref+' reproduced the expected failure');
      console.log(failure[0]);
    } else {
      assert.equal(result.status,0,result.stderr);
      console.log(ref+' passed the same check');
      console.log(result.stdout.trim());
    }
  } finally {
    rmSync(dir,{recursive:true,force:true,maxRetries:4});
  }
}
