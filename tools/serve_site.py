# serves a built folder the way Render does: /x/ -> /x/index.html, unknown -> 404.html with status 404
import http.server,os,sys,socketserver,mimetypes
root,port=sys.argv[1],int(sys.argv[2]); mimetypes.add_type('font/woff2','.woff2'); mimetypes.add_type('image/webp','.webp'); mimetypes.add_type('application/manifest+json','.webmanifest'); mimetypes.add_type('text/javascript','.js')
class H(http.server.BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def do_GET(s):
        p=s.path.split('?')[0].split('#')[0]; f=os.path.normpath(root+p); st=200
        if not f.startswith(root): f=root+'/404.html'; st=404
        if os.path.isdir(f): f=f+'/index.html' if p.endswith('/') else root+'/nope'
        if not os.path.isfile(f): f=root+'/404.html'; st=404
        b=open(f,'rb').read(); s.send_response(st); s.send_header('Content-Type',(mimetypes.guess_type(f)[0] or 'application/octet-stream')+('; charset=utf-8' if f.endswith(('.html','.js','.css','.json','.xml','.txt')) else '')); s.send_header('Content-Length',str(len(b))); s.send_header('Cache-Control','max-age=0'); s.end_headers(); s.wfile.write(b)
    do_HEAD=do_GET
    def log_message(s,*a): pass
class S(socketserver.ThreadingMixIn,http.server.HTTPServer): daemon_threads=True; allow_reuse_address=True
S(('127.0.0.1',port),H).serve_forever()
