import {spawn,execFile} from 'node:child_process';
import {once} from 'node:events';
import {promisify} from 'node:util';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const browser = process.env.BROWSER_PATH;
if (!browser) {
  console.error('Set BROWSER_PATH to a Chromium, Chrome or Edge executable.');
  process.exit(1);
}
const root = fileURLToPath(new URL('..',import.meta.url));
const profile = await mkdtemp(path.join(tmpdir(),'handoff-browser-'));
const server = spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,PORT:'0'},stdio:['ignore','pipe','pipe']});
try {
  const [chunk] = await once(server.stdout,'data');
  const url = String(chunk).match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
  if (!url) throw new Error('Server did not announce a URL.');
  const {stdout} = await promisify(execFile)(browser,[
    '--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check',
    '--disable-background-networking','--user-data-dir='+profile,'--virtual-time-budget=5000','--dump-dom',url
  ],{timeout:45000,maxBuffer:5_000_000,windowsHide:true});
  if (!stdout.includes('6 of 6') || !stdout.includes('Confirm onboarding access') || !stdout.includes('Awaiting acceptance')) {
    throw new Error('Rendered dashboard did not contain the expected demo data.');
  }
  console.log('Browser smoke check passed: demo dashboard rendered.');
} finally {
  server.kill();
  await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200}).catch(()=>{});
}
