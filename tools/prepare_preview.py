"""Export only the static ASTRA preview files to a new directory."""
import argparse
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('destination', type=Path)
args = parser.parse_args()
out = args.destination.resolve()
if out.is_relative_to(ROOT):
    parser.error('Use a new directory outside the checkout.')

out.mkdir(parents=True, exist_ok=False)
for pattern in ('index.html', 'video.html', 'play.mp4', 'poster.jpg',
                'astra/*.js', 'astra/*.css', 'astra/manifest.webmanifest',
                'assets/audio/*.mp3', 'assets/audio/manifest.json', 'assets/audio/SOURCE.txt',
                'bgm/*.mp3', 'classic.html', 'icon-192.png', 'icon-512.png',
                'manifest.webmanifest', 'bgm_manifest.json'):
    sources = list(ROOT.glob(pattern))
    if not sources:
        parser.error(f'Missing preview files: {pattern}')
    for src in sources:
        dest = out / src.relative_to(ROOT)
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(src, dest)
