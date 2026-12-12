"""Assemble a static ASTRA preview. The movie stays outside the public repository."""
import argparse
import hashlib
from pathlib import Path
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[1]
MOVIE_HASH = 'a002aac28bf07fe2688b68f1551ba6750597aa5bd8f38184a387825b7cfe40e8'

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('movie', type=Path)
parser.add_argument('destination', type=Path)
args = parser.parse_args()
out = args.destination.resolve()
if out.is_relative_to(ROOT):
    parser.error('Use a new directory outside the checkout.')
if hashlib.sha256(args.movie.read_bytes()).hexdigest() != MOVIE_HASH:
    parser.error('Expected the 18.88 second CLIMBER-ASTRA.mp4 cut.')

html = (ROOT / 'index.html').read_text()
marker = '    <div class="floorLabel">'
if html.count(marker) != 1:
    parser.error('Cannot locate the ASTRA title footer.')
html = html.replace(marker, (ROOT / 'preview/link.html').read_text() + marker)

out.mkdir(parents=True, exist_ok=False)
for pattern in ('astra/*.js', 'astra/*.css', 'astra/manifest.webmanifest',
                'assets/audio/*.mp3', 'assets/audio/manifest.json', 'assets/audio/SOURCE.txt',
                'bgm/*.mp3', 'classic.html', 'icon-192.png', 'icon-512.png',
                'manifest.webmanifest', 'bgm_manifest.json'):
    for src in ROOT.glob(pattern):
        dest = out / src.relative_to(ROOT)
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src, dest)

(out / 'index.html').write_text(html)
with (out / 'astra/interface.css').open('a') as css:
    css.write('\n' + (ROOT / 'preview/links.css').read_text())
shutil.copyfile(ROOT / 'preview/video.html', out / 'video.html')
shutil.copyfile(args.movie, out / 'play.mp4')
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-ss', '1.2', '-i', str(args.movie),
                '-frames:v', '1', '-q:v', '2', str(out / 'poster.jpg')], check=True)
