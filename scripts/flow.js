const frame = document.querySelector('iframe');
const result = document.getElementById('result');
const params = new URLSearchParams(location.search);
const capture = params.get('capture');
const audits = [];
const seen = [];
function check(condition, message) {
  if (!condition) throw Error(message);
}
async function journey() {
  const loaded = () => new Promise((resolve) => frame.addEventListener('load', resolve, { once: true }));
  const initial = loaded();
  frame.src = '/';
  await initial;
  const doc = () => frame.contentDocument;
  const get = (selector) => {
    const el = doc().querySelector(selector);
    check(el, 'Missing ' + selector);
    return el;
  };
  const page = (name) => get('[data-page="' + name + '"]').click();
  const set = (selector, value) => {
    const el = get(selector);
    el.value = value;
    for (const type of ['input', 'change'])
      el.dispatchEvent(new frame.contentWindow.Event(type, { bubbles: true }));
  };
  async function inspect(view) {
    const root = doc().documentElement;
    check(root.scrollWidth <= root.clientWidth + 1, view + ' overflows at ' + root.clientWidth + 'px');
    check(
      !/\\u(?:[0-9a-f]{4}|\{[0-9a-f]+\})/i.test(doc().body.innerText),
      view + ' displays a literal Unicode escape'
    );
    if (capture) return;
    if (!frame.contentWindow.axe) {
      const script = doc().createElement('script');
      const ready = new Promise((resolve, reject) => {
        script.onload = resolve;
        script.onerror = () => reject(Error('axe-core load failed'));
      });
      script.src = '/__axe';
      doc().head.append(script);
      await ready;
    }
    const report = await frame.contentWindow.axe.run(doc(), {
      preload: false,
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    });
    seen.push(view);
    for (const v of report.violations.filter((v) => ['critical', 'serious'].includes(v.impact))) {
      audits.push({ view, rule: v.id, nodes: v.nodes.map((n) => n.target) });
    }
  }
  await inspect('overview');
  page('simulator');
  for (const type of ['owner', 'reject', 'failure', 'slip', 'proof']) {
    set('#scenario', type);
    get('#simulate').click();
    check(get('#preview').innerText.includes('Blocked'), 'Expected downstream impact');
  }
  await inspect('simulator');
  page('backup');
  await inspect('backup');
  page('transparency');
  await inspect('transparency');
  page('commitments');
  await inspect('commitments');
  page('risks');
  await inspect('risks');
  page('inbox');
  get('#example').click();
  check(get('#transcript').value.trim(), 'Example transcript missing');
  get('#extract').click();
  check(doc().querySelectorAll('#candidates .candidate').length >= 3, 'Expected at least three candidates');
  await inspect('inbox');
  if (capture === 'inbox') return;
  const firstOutput = get('.candidate .pair label:nth-child(4) input');
  firstOutput.value = 'a different file';
  firstOutput.dispatchEvent(new frame.contentWindow.Event('input'));
  get('#approve').click();
  await new Promise((resolve) => setTimeout(resolve, 20));
  check(/prerequisite changed/i.test(get('#notice').innerText), 'Expected stale-link warning');
  get('#extract').click();
  get('#approve').click();
  page('graph');
  check(
    /pricing sheet/i.test(get('#graph').innerText) && /blocked/i.test(get('#graph').innerText),
    'Missing pricing sheet or blocked dependency'
  );
  await inspect('graph');
  if (capture === 'graph') return;
  const ravi = get('#focus-item').value;
  const stillBlocked = () => /Blocked/.test(get('#graph .selected').innerText);
  check(stillBlocked(), 'Ravi is blocked before a claim');
  page('evidence');
  const option = [...get('#proof-item').options].find((o) => /pricing sheet/i.test(o.text));
  check(option, 'Missing pricing sheet evidence option');
  set('#proof-item', option.value);
  get('#report-missing').click();
  check(/Missing evidence/.test(get('#view').innerText), 'Missing evidence should appear as a risk');
  page('evidence');
  set('#proof-item', option.value);
  if (!get('#confirmed').checked) get('#confirmed').click();
  check(get('#kind').selectedOptions[0].text === 'Note', 'Expected Note evidence type');
  set('#proof', 'Synthetic pricing review record 42');
  get('#claim').click();
  await new Promise((resolve) => setTimeout(resolve, 20));
  page('graph');
  set('#focus-item', ravi);
  check(stillBlocked(), 'Claim alone must not clear the prerequisite');
  page('evidence');
  set('#proof-item', option.value);
  set('#reviewer', 'Maya');
  set('#reason', 'Matched the reviewed pricing sheet to the agreement.');
  get('#verify').click();
  check(
    /differ|different|independent|self.review|cannot review|another reviewer/i.test(doc().body.innerText),
    'Expected owner review rejection'
  );
  set('#reviewer', 'Priya');
  get('#verify').click();
  check(/Verified by Priya/.test(get('#notice').innerText), 'Missing verified status');
  await inspect('evidence');
  page('graph');
  set('#focus-item', ravi);
  check(!stillBlocked(), 'Review did not unblock Ravi');
  page('timeline');
  check(/\bverified\b/i.test(doc().body.innerText), 'Missing verified history');
  await inspect('timeline');
  page('automation');
  const visibleDrafts = [...doc().querySelectorAll('textarea')]
    .filter((el) => el.getClientRects().length)
    .map((el) => el.value);
  check(
    /mobile layout/i.test([doc().body.innerText, ...visibleDrafts].join(' ')),
    'Missing generated follow-up for the mobile layout commitment'
  );
  await inspect('automation');
  const reloaded = loaded();
  frame.contentWindow.location.reload();
  await reloaded;
  page('timeline');
  check(
    /Verified · Send the pricing sheet/i.test(doc().body.innerText),
    'Verified pricing history missing after reload'
  );
  page('commitments');
  get('.row .link').click();
  set('#due', '2099-05-04');
  check(!get('#accepted').checked, 'A new due date must reset acceptance');
  get('#save').click();
  page('graph');
  set('#focus-item', ravi);
  check(stillBlocked(), 'A changed deadline must re-block Ravi');
  page('inbox');
  set('#transcript', 'Ria: I will send <img src=x onerror=alert(1)> tomorrow.');
  get('#extract').click();
  check(
    !doc().querySelector('#candidates img') && get('#candidates').textContent.includes('<img'),
    'Imported markup must remain inert'
  );
  frame.contentWindow.localStorage.setItem('handoff-demo-v2', 'concurrent');
  get('#approve').click();
  await new Promise((resolve) => setTimeout(resolve, 20));
  check(/Another tab/.test(get('#notice').textContent) && get('.candidate'), 'Conflict must preserve draft');
  const corrupt = loaded();
  frame.contentWindow.location.reload();
  await corrupt;
  check(
    !get('#warning').hidden && frame.contentWindow.localStorage.getItem('handoff-demo-v2') === 'concurrent',
    'Damaged storage must remain intact'
  );
  const win = frame.contentWindow;
  const workspace = { version: 2, items: [], audit: [], settings: { monitor: false, staleDays: 7 } };
  const hash = await win.crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(workspace)));
  const digest = Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
  page('backup');
  function pickBackup(checksum) {
    const transfer = new win.DataTransfer();
    transfer.items.add(
      new win.File([JSON.stringify({ schema: 3, workspace, digest: checksum })], 'synthetic.json')
    );
    get('#restore-file').files = transfer.files;
    get('#inspect').click();
  }
  async function until(predicate, error) {
    for (let attempt = 0; attempt < 100; attempt++) {
      if (predicate()) return;
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
    throw Error(error);
  }
  pickBackup('wrong');
  await until(
    () => /integrity check failed/i.test(get('#notice').innerText),
    'Missing invalid checksum warning'
  );
  check(win.localStorage.getItem('handoff-demo-v2') === 'concurrent', 'Bad checksum overwrote storage');
  pickBackup(digest);
  await until(() => doc().querySelector('dialog[open] #restore'), 'Valid backup did not open confirmation');
  check(get('dialog').contains(doc().activeElement), 'Restore dialog did not receive focus');
  check(win.localStorage.getItem('handoff-demo-v2') === 'concurrent', 'Inspection wrote before consent');
  get('#restore').click();
  const restored = JSON.parse(win.localStorage.getItem('handoff-demo-v2'));
  check(!restored.items.length && restored.audit.at(-1)?.action === 'Restored', 'Restored snapshot missing');
  check(get('#warning').hidden, 'Recovery warning persisted after restore');
  check(!audits.length, JSON.stringify(audits));
}
journey().then(
  () => {
    result.textContent =
      'PASS ' + seen.join(', ') + (capture ? '' : ', checksum rejection and backup recovery');
  },
  (error) => {
    result.textContent = 'FAIL ' + error.message;
  }
);
