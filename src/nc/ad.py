# 测试脚本换成新按钮
import re
for f in ['n8.py','n9.py','n10b.py']:
    s=open(f).read()
    s=s.replace("await pg.tap('#nc_l [data-t=","await pg.tap('#nc_go');await pg.wait_for_timeout(150);await pg.tap('#nc_l [data-t=").replace("await pg.tap('#nc_rb [data-g=kind]')","await pg.wait_for_timeout(50)").replace("await pg.tap('#nc_rb [data-g=more]')","await pg.tap('#nc_rb [data-e=\"2\"]')").replace("#nr_bot [data-c","#nc_rb [data-c").replace("#nr_bot [data-n","#nc_rb [data-n").replace("#nr_bot [data-m=","#nc_rm [data-m=").replace("pg.tap('#nr_pr')","pg.tap('#nc_rb [data-o=\"1\"]')")
    open(f,'w').write(s)
