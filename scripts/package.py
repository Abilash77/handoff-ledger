"""Package the tested files only. Run from a clean full clone after node build.mjs."""
from hashlib import sha256
from pathlib import Path
import json
import subprocess
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'dist'


def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT).decode().strip()


def package():
    if git('status', '--porcelain', '--untracked-files=no'):
        raise RuntimeError('Commit tracked changes before packaging.')
    version = json.loads((ROOT / 'package.json').read_text(encoding='utf-8'))['version']
    runtime = DIST / f'Handoff-Ledger-v{version}.zip'
    evidence = DIST / 'Codex-Evidence-Pack.zip'
    standalone = DIST / 'Handoff-Ledger.html'
    names = ['RUN.txt', 'index.html', 'app.mjs', 'core.mjs', 'extract.mjs',
             'graph.mjs', 'ledger.mjs', 'server.mjs', 'style.css','context.mjs','integrity.mjs']
    with ZipFile(runtime, 'w') as archive:
        for name in sorted(names + [standalone.name]):
            data = (DIST / name).read_bytes()
            if name in names and data != (ROOT / name).read_bytes():
                raise RuntimeError('Stale build for ' + name)
            archive.writestr(ZipInfo(name), data, compress_type=ZIP_DEFLATED)
    git('archive', '--format=zip', '--prefix=Handoff-Ledger/', '--output=' + str(evidence), 'HEAD')
    with ZipFile(evidence) as archive:
        if archive.testzip() or 'Handoff-Ledger/evidence/README.md' not in archive.namelist():
            raise RuntimeError('Invalid evidence archive')
    with ZipFile(runtime) as archive:
        if archive.testzip() or archive.read(standalone.name) != standalone.read_bytes():
            raise RuntimeError('Invalid runtime archive')
    lines = [sha256(p.read_bytes()).hexdigest() + '  ' + p.name for p in (standalone, runtime, evidence)]
    (DIST / 'SHA256SUMS.txt').write_bytes(('\n'.join(lines) + '\n').encode())
    print(git('rev-parse', 'HEAD'))
    print(*lines, sep='\n')


if __name__ == '__main__':
    package()
