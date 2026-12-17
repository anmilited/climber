"""Build two private trial artifacts from one Git commit. No deployment."""
from pathlib import Path
import json
import subprocess
import sys
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
out = Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root.parent
out.mkdir(exist_ok=True,parents=True)


def git(*args):
    return subprocess.check_output(['git', *args], cwd=root)


sha = git('rev-parse', 'HEAD').decode().strip()
paths = git('ls-tree', '-r', '--name-only', sha, '--',
            'index.html', 'astra', 'assets/audio', 'bgm', 'bgm_manifest.json',
            'manifest.webmanifest', 'icon-192.png', 'icon-512.png').decode().splitlines()
config = {'trailingSlash': True,
          'headers': [{'source':'/(.*)', 'headers':[
              {'key':'X-Robots-Tag','value':'noindex, nofollow'},
              {'key':'X-CLIMBER-Revision','value':sha}]}],
          'redirects': [
    {'source':'/', 'destination':'/climber/', 'permanent':False}]}
with ZipFile(out/'CLIMBER-BEASTS-50F.zip','w',ZIP_DEFLATED) as vercel, \
     ZipFile(out/'CLIMBER-BEASTS-50F.pyz','w',ZIP_DEFLATED) as lan:
    for name in paths:
        data = git('show', sha+':'+name)
        for package in (vercel,lan):
            package.writestr('climber/'+name,data)
    vercel.writestr('vercel.json',json.dumps(config,indent=2))
    lan.writestr('__main__.py',git('show',sha+':tools/tower_lan.py'))
    lan.writestr('revision',sha)
print(sha,len(paths),'game files per build')
