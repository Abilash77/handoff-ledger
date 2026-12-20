import http from 'node:http';
import {spawn,execFile} from 'node:child_process';
import {once} from 'node:events';
import {promisify} from 'node:util';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const browser = process.env.BROWSER_PATH;
if (!browser) { console.error('Set BROWSER_PATH to a Chromium executable.'); process.exit(1); }
const profile = await mkdtemp(path.join(tmpdir(),'handoff-interaction-'));
const app = spawn(process.execPath,['server.mjs'],{cwd:fileURLToPath(new URL('..',import.meta.url)),env:{...process.env,PORT:'0'},stdio:['ignore','pipe','pipe']});
let proxy;
try {
  const [chunk] = await once(app.stdout,'data');
  const upstream = String(chunk).match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
  if (!upstream) throw new Error('Server did not announce a URL.');
  const harness = `<!doctype html><html><body><p id="result">WAIT</p>
    <iframe id="frame" style="width:390px;height:844px;border:0" src="/"></iframe>
    <script>
    const frame = document.getElementById('frame');
    const result = document.getElementById('result');
    let phase = 0;
    function check(condition,message) { if (!condition) throw Error(message); }
    frame.addEventListener('load',()=>{
      try {
        const d = frame.contentDocument;
        const get = id=>d.getElementById(id);
        if (phase++ === 0) {
          check(get('count').textContent === '6 of 6','demo count');
          check(d.documentElement.scrollWidth <= d.documentElement.clientWidth+1,'mobile page overflow '+d.documentElement.scrollWidth+'/'+d.documentElement.clientWidth+' '+[...d.querySelectorAll('*')].filter(x=>x.getBoundingClientRect().right>d.documentElement.clientWidth+1).slice(0,8).map(x=>x.tagName+'.'+x.className).join(','));
          d.querySelectorAll('.metric')[2].click();
          check(get('count').textContent === '1 of 6','unassigned filter');
          get('new').click();
          const form = get('form');
          form.elements.title.value = 'Verify browser workflow';
          form.elements.owner.value = 'Reviewer';
          form.elements.notes.value = 'Private notes';
          form.elements.due.value = '2099-01-01';
          form.elements.accepted.checked = true;
          form.requestSubmit();
          check(!get('editor').open,'save closes editor');
          get('filter').value = 'All';
          get('filter').dispatchEvent(new frame.contentWindow.Event('change'));
          const edit = [...d.querySelectorAll('.edit')].find(b=>b.getAttribute('aria-label')==='Edit Verify browser workflow');
          check(!!edit,'created commitment appears');
          edit.click();
          form.elements.status.value = 'Done';
          form.requestSubmit();
          check(get('editor').open && get('error').textContent.includes('evidence'),'completion requires evidence');
          form.elements.evidence.value = 'Review reference 42';
          form.requestSubmit();
          check(!get('editor').open,'completion with evidence saves');
          d.querySelector('.edit').click();
          form.elements.due.value = '2099-01-03';
          form.elements.due.dispatchEvent(new frame.contentWindow.Event('input'));
          check(!form.elements.accepted.checked && !get('revision').hidden,'changed deadline cancels acceptance');
          check(form.elements.status.value==='Open' && !form.elements.evidence.value,'reopens old completion');
          form.requestSubmit();
          d.querySelector('[data-view="overview"]').click();
          get('follow').click();
          check(get('draft').value.includes('2099-01-03') && !get('draft').value.includes('Private notes'),'private follow-up preview');
          get('dismiss').click();
          d.querySelector('[data-view="activity"]').click();
          check(get('events').textContent.includes('Created · Verify browser workflow'),'activity recorded: '+get('events').textContent);
          frame.style.width = '1100px';
          frame.contentWindow.location.reload();
        } else if (phase===2) {
          check(get('count').textContent === '7 of 7','workspace persisted');
          check(d.documentElement.scrollWidth <= d.documentElement.clientWidth+1,'desktop page overflow');
          check(get('events').textContent.includes('Due date changed from 2099-01-01 to 2099-01-03') && get('events').textContent.includes('Previous acceptance cleared'),'saved revision history');
          frame.contentWindow.localStorage.setItem('handoff-ledger-workspace-v1','broken');
          frame.contentWindow.location.reload();
        } else {
          check(!get('storage-warning').hidden && frame.contentWindow.localStorage.getItem('handoff-ledger-workspace-v1')==='broken','preserve unreadable storage');
          result.textContent = 'INTERACTION_PASS';
        }
      } catch (e) { result.textContent = 'INTERACTION_FAIL: '+e.message; }
    });
    </script></body></html>`;
  proxy = http.createServer(async (req,res)=>{
    if (req.url==='/__check') { res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(harness); return; }
    try {
      const response = await fetch(upstream+req.url);
      res.writeHead(response.status,{'Content-Type':response.headers.get('content-type') || 'application/octet-stream'});
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch { res.writeHead(502).end(); }
  });
  proxy.listen(0,'127.0.0.1'); await once(proxy,'listening');
  const url = 'http://127.0.0.1:'+proxy.address().port+'/__check';
  const {stdout} = await promisify(execFile)(browser,[
    '--headless=new','--disable-gpu','--no-first-run','--no-default-browser-check',
    '--disable-background-networking','--user-data-dir='+profile,'--virtual-time-budget=8000','--dump-dom',url
  ],{timeout:45000,maxBuffer:5_000_000,windowsHide:true});
  if (!stdout.includes('<p id="result">INTERACTION_PASS</p>')) {
    throw new Error(stdout.match(/<p id="result">([^<]*)/)?.[1] || 'No test result');
  }
  console.log('Interaction check passed: mobile and desktop width, filters, creation, proof gate, revised deadlines, draft privacy, history, reload and damaged storage.');
} finally {
  proxy?.close(); app.kill();
  await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200}).catch(()=>{});
}
