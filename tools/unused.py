import re,glob,sys
js=''.join(open(f).read() for f in glob.glob('site/src/js/*.js') if '_const' not in f)
css=open(sys.argv[1]).read()
cl=sorted(set(re.findall(r'\.([a-zA-Z][\w-]*)',re.sub(r'url\([^)]*\)|"[^"]*"','',css))))
un=[c for c in cl if not re.search(r'(?<![\w-])'+re.escape(c)+r'(?![\w-])',js)]
print(un)
