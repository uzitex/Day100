from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
import webbrowser
root=Path(__file__).resolve().parent/'dist'
with ThreadingHTTPServer(('127.0.0.1',8765),partial(SimpleHTTPRequestHandler,directory=str(root))) as http:
    url='http://127.0.0.1:8765/'
    print(url,flush=True)
    webbrowser.open(url)
    http.serve_forever()
