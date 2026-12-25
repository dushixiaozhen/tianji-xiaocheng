import re,subprocess,sys
h=open('/home/claude/nc/new.html',encoding='utf-8').read()
for i,x in enumerate(re.findall(r'<script>(.*?)</script>',h,re.S)):
    open('/tmp/chk.js','w').write(x);r=subprocess.run(['node','--check','/tmp/chk.js'],capture_output=True,text=True)
    if r.returncode:print(i,r.stderr[:700])
