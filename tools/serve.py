# static server that behaves like Render: folder index, 404.html, gzip off
import http.server,sys,os,functools
root=sys.argv[1]; port=int(sys.argv[2])
class H(http.server.SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def log_message(s,*a): pass
    def send_error(s,code,msg=None,explain=None):
        p=s.path.split('?')[0].strip('/').split('/')[0]
        f=os.path.join(root,p,'404.html') if os.path.exists(os.path.join(root,p,'404.html')) else os.path.join(root,'404.html')
        if code==404 and os.path.exists(f):
            b=open(f,'rb').read(); s.send_response(404); s.send_header('Content-Type','text/html; charset=utf-8'); s.send_header('Content-Length',str(len(b))); s.end_headers(); s.wfile.write(b)
        else: super().send_error(code,msg,explain)
H.extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.webp':'image/webp','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.js':'text/javascript; charset=utf-8','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8'}
http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(H,directory=root)).serve_forever()
