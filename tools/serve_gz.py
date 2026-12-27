# like serve_site.py, but compressed and with the cache headers the hosting gives, for speed measurements
import http.server,os,sys,socketserver,mimetypes,gzip
root,port=sys.argv[1],int(sys.argv[2]); C={}
for e,t in [('.woff2','font/woff2'),('.webp','image/webp'),('.webmanifest','application/manifest+json'),('.js','text/javascript')]: mimetypes.add_type(t,e)
try: import brotli
except Exception: brotli=None
class H(http.server.BaseHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def do_GET(s):
        p=s.path.split('?')[0]; f=os.path.normpath(root+p); st=200
        if os.path.isdir(f): f+='/index.html'
        if not f.startswith(root) or not os.path.isfile(f): f=root+'/404.html'; st=404
        tx=f.endswith(('.html','.js','.css','.json','.svg','.xml','.txt','.webmanifest')); enc=''
        ae=s.headers.get('Accept-Encoding','')
        if tx and brotli and 'br' in ae: enc='br'
        elif tx and 'gzip' in ae: enc='gzip'
        k=(f,enc)
        if k not in C: b=open(f,'rb').read(); C[k]=brotli.compress(b,quality=9) if enc=='br' else gzip.compress(b,6) if enc=='gzip' else b
        b=C[k]; s.send_response(st); s.send_header('Content-Type',(mimetypes.guess_type(f)[0] or 'application/octet-stream')+('; charset=utf-8' if tx else '')); s.send_header('Content-Length',str(len(b)))
        if enc: s.send_header('Content-Encoding',enc)
        s.send_header('Cache-Control','public, max-age=0, s-maxage=300'); s.send_header('X-Content-Type-Options','nosniff'); s.end_headers()
        if s.command=='GET': s.wfile.write(b)
    do_HEAD=do_GET
    def log_message(s,*a): pass
class S(socketserver.ThreadingMixIn,http.server.HTTPServer): daemon_threads=True; allow_reuse_address=True
S(('127.0.0.1',port),H).serve_forever()
