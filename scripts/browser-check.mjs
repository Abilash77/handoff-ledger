import {spawn,execFile} from 'node:child_process';
import {once} from 'node:events';
import {promisify} from 'node:util';
import {mkdtemp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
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
  const offline = pathToFileURL(path.join(root,'dist','Handoff-Ledger.html')).href;
  for (const page of [url,offline]) {
  const {stdout} = await promisify(execFile)(browser,[
    '--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check',
    '--disable-background-networking','--user-data-dir='+profile,'--virtual-time-budget=5000','--dump-dom',page
  ],{timeout:45000,maxBuffer:5_000_000,windowsHide:true});
  if (!stdout.includes('Can Ravi publish yet?') || !stdout.includes('Confirm onboarding access') || !stdout.includes('Synthetic data')) {
    throw new Error('Rendered dashboard did not contain the expected demo data.');
  }
  console.log('Browser smoke check passed: '+(page===offline?'standalone HTML':'localhost'));
  }
  if (process.env.CAPTURE_DEMO==='1') {
    // Chrome may allocate a wider desktop viewport than the requested capture.
    // Fix the mobile viewport with an iframe so its right edge stays visible.
    const mobile = path.join(profile,'mobile.html');
    await writeFile(mobile,'<!doctype html><body style="margin:0"><iframe style="border:0;width:390px;height:1650px" src="'+url+'"></iframe>');
    for (const [name,size,page] of [['overview','1440,1210',offline],['mobile','390,1650',pathToFileURL(mobile).href]]) {
      await promisify(execFile)(browser,[
        '--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check',
        '--disable-background-networking','--user-data-dir='+profile,'--hide-scrollbars',
        '--window-size='+size,'--screenshot='+path.join(root,'docs',name+'.png'),page
      ],{timeout:45000,windowsHide:true});
    }
  }
} finally {
  server.kill();
  await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200}).catch(()=>{});
}
