"""Run the packaged .pyz on a trusted private Wi-Fi network with Python 3."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from http.cookies import SimpleCookie
from ipaddress import ip_address
import mimetypes
import re
import secrets
import socket
import sys
from urllib.parse import urlsplit
from zipfile import ZipFile

# Only expose game bytes, never the checkout, host filesystem or request logs.
with ZipFile(sys.argv[0]) as package:
    files = {'/'+name: package.read(name) for name in package.namelist()
             if name.startswith('climber/') and not name.endswith('/')}
    revision = package.read('revision').decode().strip()
mimetypes.add_type('text/javascript','.js')
mimetypes.add_type('audio/mpeg','.mp3')
mimetypes.add_type('application/manifest+json','.webmanifest')
token = secrets.token_urlsafe(16)
cookie = secrets.token_urlsafe(24)


class Preview(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header('Cache-Control', 'private, no-store')
        self.send_header('Referrer-Policy', 'no-referrer')
        self.send_header('X-CLIMBER-Revision', revision)
        super().end_headers()

    def do_HEAD(self):
        self.do_GET()

    def do_GET(self):
        if not ip_address(self.client_address[0]).is_private:
            return self.send_error(403)
        path = urlsplit(self.path).path
        if path in ('/'+token, '/'+token+'/qa'):
            self.send_response(303)
            self.send_header('Set-Cookie', 'tower_session='+cookie+'; HttpOnly; SameSite=Lax; Path=/climber/')
            self.send_header('Location', '/climber/'+('?qa=1' if path.endswith('/qa') else ''))
            self.end_headers()
            return
        session = SimpleCookie(self.headers.get('Cookie', '')).get('tower_session')
        if not session or session.value != cookie:
            return self.send_error(403)
        if path == '/climber/':
            path += 'index.html'
        if path not in files:
            return self.send_error(404)
        data = files[path]
        size = len(data)
        # Safari probes byte ranges before playing a music track.
        requested = re.fullmatch(r'bytes=(\d+)-(\d*)', self.headers.get('Range', ''))
        if requested:
            start = int(requested[1])
            end = min(size - 1, int(requested[2] or size - 1))
            if not 0 <= start <= end:
                return self.send_error(416)
            self.send_response(206)
            self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
            data = data[start:end+1]
        else:
            self.send_response(200)
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Type', mimetypes.guess_type(path)[0] or 'application/octet-stream')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        if self.command == 'GET':
            try:
                self.wfile.write(data)
            except (BrokenPipeError, ConnectionResetError):
                pass


host = '127.0.0.1'
if '--localhost' not in sys.argv:
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as probe:
        # OS route lookup only. No packet is sent.
        probe.connect(('192.0.2.1', 80))
        host = probe.getsockname()[0]
if not ip_address(host).is_private:
    sys.exit('Connect to private Wi-Fi first.')
with ThreadingHTTPServer((host, 3081), Preview) as server:
    url = f'http://{host}:3081/{token}'
    print('CLIMBER ASTRA', revision)
    print('Trusted Wi-Fi only. Keep these links private. Ctrl+C stops the preview.')
    print('Progress  ', url)
    print('All floors (no save) ', url+'/qa', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
