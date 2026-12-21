"""Exercise native keyboard events in Chrome against the released HTML."""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time
from urllib.request import urlopen

import websocket

width = int(sys.argv[1]) if len(sys.argv) > 1 else 1366

with tempfile.TemporaryDirectory() as profile:
    chrome = subprocess.Popen([
        os.environ["BROWSER_PATH"], "--headless=new", "--remote-debugging-port=0",
        "--no-first-run", f"--user-data-dir={profile}", "about:blank"
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        port_file = Path(profile) / "DevToolsActivePort"
        for _ in range(100):
            if port_file.exists():
                break
            time.sleep(0.1)
        port = port_file.read_text().splitlines()[0]
        with urlopen(f"http://127.0.0.1:{port}/json/list", timeout=5) as response:
            target = json.load(response)[0]
        ws = websocket.create_connection(target["webSocketDebuggerUrl"], suppress_origin=True, timeout=10)
        seq = 0

        def command(method, **params):
            global seq
            seq += 1
            ws.send(json.dumps({"id": seq, "method": method, "params": params}))
            while True:
                response = json.loads(ws.recv())
                if response.get("id") == seq:
                    assert not response.get("error"), response
                    return response["result"]

        def read(expression):
            result = command("Runtime.evaluate", expression=expression, returnByValue=True, awaitPromise=True)
            assert "exceptionDetails" not in result, result
            return result["result"].get("value")

        def key(name, code, virtual_key):
            for action in ("rawKeyDown", "keyUp"):
                fields = {"text": "\r"} if name == "Enter" and action == "rawKeyDown" else {}
                command("Input.dispatchKeyEvent", type="keyDown" if fields else action, key=name, code=code,
                        windowsVirtualKeyCode=virtual_key, **fields)

        def tab_to(selector):
            for _ in range(50):
                if read(f"document.activeElement.matches({json.dumps(selector)})"):
                    assert read("document.activeElement.matches(':focus-visible')")
                    return
                key("Tab", "Tab", 9)
            raise AssertionError(selector)

        def accessible(selector, role, name):
            root = command("DOM.getDocument")["root"]["nodeId"]
            node = command("DOM.querySelector", nodeId=root, selector=selector)["nodeId"]
            assert node, selector
            result = command("Accessibility.getPartialAXTree", nodeId=node, fetchRelatives=False)
            entry = result["nodes"][0]
            assert not entry["ignored"], entry
            assert entry.get("role", {}).get("value") == role, entry
            assert name in entry.get("name", {}).get("value", ""), entry

        command("Emulation.setDeviceMetricsOverride", width=width, height=860, deviceScaleFactor=1,
                mobile=False)
        command("Page.navigate", url=(Path.cwd()/"dist"/"Handoff-Ledger.html").as_uri())
        for _ in range(50):
            if read("!!document.querySelector('[data-page=evidence]')"):
                break
            time.sleep(0.1)
        tab_to("[data-page=evidence]")
        key("Enter", "Enter", 13)
        assert read("document.activeElement.id === 'heading'")
        tab_to("#proof-item")
        accessible("#proof-item", "combobox", "Commitment")
        accessible("#confirmed", "checkbox", "Owner accepted these terms")
        tab_to("#confirmed")
        if not read("document.querySelector('#confirmed').checked"):
            key(" ", "Space", 32)
        assert read("document.querySelector('#confirmed').checked")
        tab_to("#proof")
        accessible("#proof", "textbox", "Completion note or link")
        command("Input.insertText", text="Synthetic onboarding checklist reviewed")
        tab_to("#claim")
        key("Enter", "Enter", 13)
        tab_to("#reviewer")
        accessible("#reviewer", "textbox", "Reviewer name")
        command("Input.insertText", text="Synthetic independent reviewer")
        tab_to("#reason")
        accessible("#reason", "textbox", "What did the reviewer check?")
        command("Input.insertText", text="Compared the checklist to the commitment.")
        tab_to("#verify")
        accessible("#verify", "button", "Verify evidence")
        key("Enter", "Enter", 13)
        assert read("document.querySelector('#notice').textContent.includes('Verified by')")
        tab_to("[data-page=backup]")
        key("Enter", "Enter", 13)
        tab_to("#restore-file")
        accessible("#restore-file", "button", "Backup JSON")
        read("""(async () => {
            const transfer = new DataTransfer();
            const workspace = JSON.parse(localStorage.getItem('handoff-demo-v2'));
            if (!workspace.items.some(item => item.decision === 'approved')) throw Error('Missing approval');
            const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(workspace)));
            const digest = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('');
            const backup = {schema:3,workspace,digest};
            transfer.items.add(new File([JSON.stringify(backup)], 'synthetic.json'));
            document.querySelector('#restore-file').files = transfer.files;
        })()""")
        tab_to("#inspect")
        key("Enter", "Enter", 13)
        for _ in range(50):
            if read("!!document.querySelector('dialog[open]')"):
                break
            time.sleep(0.1)
        assert read("document.querySelector('dialog[open]').contains(document.activeElement)")
        accessible("dialog[open]", "dialog", "Replace demo workspace?")
        accessible("#restore", "button", "Replace workspace")
        key("Escape", "Escape", 27)
        assert read("!document.querySelector('dialog[open]') && document.activeElement.id === 'inspect'")
        assert read("""JSON.parse(localStorage.getItem('handoff-demo-v2')).items
            .some(item => item.decision === 'approved')""")
        key("Enter", "Enter", 13)
        for _ in range(50):
            if read("!!document.querySelector('dialog[open]')"):
                break
            time.sleep(0.1)
        tab_to("#restore")
        key("Enter", "Enter", 13)
        assert read("document.querySelector('#notice').textContent.includes('Restored.')")
        assert read("document.activeElement.id === 'heading'")
        assert read("""(() => {
            const db = JSON.parse(localStorage.getItem('handoff-demo-v2'));
            return db.items.length === 6 && db.items.every(i => i.decision !== 'approved') &&
                db.audit.at(-1).action === 'Restored';
        })()""")
        print(f"PASS {width}px offline. Keyboard claim, review, cancel and restore. "
              "Named Chrome AX controls and dialog. Valid checksum; approvals reset on restore. "
              "Synthetic file assigned programmatically.")
        ws.close()
    finally:
        chrome.terminate()
        chrome.wait(timeout=10)
