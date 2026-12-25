import sys
s=open('/home/claude/nc/tr9.py').read()
i=s.index("    for i,(q,v) in enumerate([");j=s.index("    print(await pg.evaluate(\"__nc.perf()")
s=s[:i]+'''    await pg.evaluate("window.__ph=.42")
    n=0
    for m,vs in (('canyon2',[[250,-100,300,.6,-.2],[300,-200,150,1.2,-.35],[0,0,1500,.6,-.1]]),('oasis',[[0,0,300,.6,-.2],[100,0,1300,.6,-.1],[-100,150,130,2,-.35]])):
      await pg.evaluate("([m,js])=>__T1(m,js)",[m,open('c9.jsx').read()])
      for v in vs:
        await pg.evaluate(MV,v);await pg.wait_for_timeout(4500);await pg.evaluate(h);await pg.screenshot(path=f'/tmp/tr{n}.png');n+=1
'''+s[j:]
open('/home/claude/nc/dv1.py','w').write(s)
