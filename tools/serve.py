"""Local preview server for the homepage (no caching, so edits show on reload).

Usage:  python3 tools/serve.py [port]      then open http://localhost:8123
"""
import functools
import http.server
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8123


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, must-revalidate")
        super().end_headers()


if __name__ == "__main__":
    handler = functools.partial(NoCacheHandler, directory=ROOT)
    for port in range(PORT, PORT + 20):
        try:
            httpd = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
            break
        except OSError:
            print(f"Port {port} is busy (maybe the site is already being served there), trying {port + 1}…")
    else:
        sys.exit(f"No free port between {PORT} and {PORT + 19}.")
    with httpd:
        print(f"Serving {ROOT} at http://localhost:{port}  (Ctrl+C to stop)")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nStopped.")
