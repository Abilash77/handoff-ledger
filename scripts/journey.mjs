import http from 'node:http';
import { spawn, execFile } from 'node:child_process';
import { once } from 'node:events';
import { promisify } from 'node:util';
import { mkdtemp, readFile, rm, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const browser = process.env.BROWSER_PATH;
if (!browser) throw Error('Set BROWSER_PATH to a Chrome or Chromium executable.');
const root = fileURLToPath(new URL('../', import.meta.url));
const flow = await readFile(new URL('./flow.js', import.meta.url));
const axe = await readFile(path.join(root, 'node_modules', 'axe-core', 'axe.min.js'));
const app = spawn(process.execPath, ['server.mjs'], {
  cwd: root,
  env: { ...process.env, PORT: '0' },
  stdio: ['ignore', 'pipe', 'inherit'],
  windowsHide: true,
});
let proxy;
try {
  const [chunk] = await once(app.stdout, 'data');
  const upstream = String(chunk).match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
  if (!upstream) throw Error('Server did not announce a loopback address.');
  proxy = http.createServer(async (req, res) => {
    const url = new URL(req.url, upstream);
    const send = (type, content) => res.writeHead(200, { 'Content-Type': type }).end(content);
    if (url.pathname === '/__flow') return send('text/javascript; charset=utf-8', flow);
    if (url.pathname === '/__axe') return send('text/javascript; charset=utf-8', axe);
    if (url.pathname === '/__journey') {
      const width = url.searchParams.get('width') === '390' ? 390 : 1366;
      return send(
        'text/html; charset=utf-8',
        `<!doctype html><html lang="en"><meta charset="utf-8"><title>Browser journey</title><style>*{box-sizing:border-box}body{margin:0}iframe{width:${width}px;height:100vh;border:0;display:block}</style><pre hidden id="result">WAIT</pre><iframe title="Workspace"></iframe><script src="/__flow"></script></html>`
      );
    }
    try {
      const response = await fetch(upstream + url.pathname + url.search);
      res
        .writeHead(response.status, {
          'Content-Type': response.headers.get('content-type') || 'application/octet-stream',
        })
        .end(Buffer.from(await response.arrayBuffer()));
    } catch {
      res.writeHead(502).end();
    }
  });
  proxy.listen(0, '127.0.0.1');
  await once(proxy, 'listening');
  async function run(width, height, capture = '') {
    const profile = await mkdtemp(path.join(tmpdir(), 'handoff-journey-'));
    try {
      const args = [
        '--headless=new',
        '--disable-gpu',
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-background-networking',
        '--force-device-scale-factor=1',
        '--disable-component-update',
        '--disable-sync',
        '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1',
        '--user-data-dir=' + profile,
        '--virtual-time-budget=30000',
        '--window-size=' + width + ',' + height,
        '--dump-dom',
      ];
      if (capture) {
        await mkdir(path.join(root, 'evidence'), { recursive: true });
        args.push('--screenshot=' + path.join(root, 'evidence', capture + '-' + width + '.png'));
      }
      args.push(
        'http://127.0.0.1:' + proxy.address().port + '/__journey?width=' + width + '&capture=' + capture
      );
      const { stdout } = await promisify(execFile)(browser, args, {
        timeout: 90000,
        maxBuffer: 5_000_000,
        windowsHide: true,
      });
      const status = stdout.match(/<pre[^>]*id="result"[^>]*>([^<]*)<\/pre>/)?.[1];
      if (!status?.startsWith('PASS ')) throw Error(width + 'px ' + (status || 'No browser result'));
      console.log(width + 'px ' + (capture ? 'captured ' + capture : status));
    } finally {
      await rm(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    }
  }
  await run(390, 844);
  await run(1366, 900);
  if (process.env.CAPTURE_DEMO === '1') {
    await run(390, 1750, 'inbox');
    await run(1366, 900, 'graph');
  }
} finally {
  proxy?.close();
  app.kill();
}
