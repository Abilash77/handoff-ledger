"""Exercise native keyboard events in Chrome against the released HTML."""
import json
import os
from pathlib import Path
import subprocess
import tempfile
import time
from urllib.request import urlopen

import websocket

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

        command("Page.navigate", url=(Path.cwd()/"dist"/"Handoff-Ledger.html").as_uri())
        for _ in range(50):
            if read("!!document.querySelector('[data-page=evidence]')"):
                break
            time.sleep(0.1)
        tab_to("[data-page=evidence]")
        key("Enter", "Enter", 13)
        assert read("document.activeElement.id === 'heading'")
        tab_to("#proof-item")
        tab_to("[data-page=backup]")
        key("Enter", "Enter", 13)
        tab_to("#restore-file")
        read("""(() => {
            const transfer = new DataTransfer();
            const backup = {version:2,items:[],audit:[],settings:{monitor:false,staleDays:7}};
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
        key("Escape", "Escape", 27)
        assert read("!document.querySelector('dialog[open]') && document.activeElement.id === 'inspect'")
        print("PASS native Tab, Enter and Escape on offline v3.1. Evidence controls reachable. Backup dialog takes and returns focus. Synthetic file assigned programmatically.")
        ws.close()
    finally:
        chrome.terminate()
        chrome.wait(timeout=10)
