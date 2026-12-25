import sys
s=open('tr.py').read()
M={'common_tree_1':'T01','common_tree_2':'T06','common_tree_3':'T07','pine_tree_1':'T13','pine_tree_2':'T14','pine_tree_3':'T17'}
s=s.replace("    pg=await c.new_page()","    M=%r\n    if NEW:\n      async def tree(r):\n        a=r.request.url.split('/')[-1].split('.')[0];await (r.fulfill(body=open('/tmp/up/'+M[a]+'_summer.glb','rb').read(),content_type='model/gltf-binary') if a in M else r.continue_())\n      await c.route('**/nat2/*',tree)\n    pg=await c.new_page()"%M,1)
s=s.replace("[[-20,60,110,2.2,.25],[60,150,230,1.2,.1]]","[[-10,170,120,1.2,-.35],[40,190,170,1.2,-.2]]").replace("/tmp/tr{i}","/tmp/tr{NEW}{i}")
s=s.replace('for i,v in enumerate(','Q=await pg.evaluate("()=>{const P=[];for(let x=-300;x<=300;x+=30)for(let z=-300;z<=300;z+=30)P.push([x,z,__trN(x,z)]);return P.sort((a,b)=>b[2]-a[2])[0]}") if 0 else 0\n    for i,v in enumerate(',1)
for k in(0,1):exec(compile("NEW=%d\n"%k+s,'t','exec'))
