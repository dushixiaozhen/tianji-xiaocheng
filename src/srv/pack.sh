# pack.sh：做给服务器用的完整压缩包
set -e
O=/home/claude/out; rm -rf $O; mkdir -p $O/zhangzhong; cd /home/claude/srv; cp server.py install.sh $O/zhangzhong/; cp -r web $O/zhangzhong/web; cp 说明.txt $O/zhangzhong/ 2>/dev/null || true
cd $O; python3 - <<'P'
import zipfile,os
z=zipfile.ZipFile('zhangzhong.zip','w',zipfile.ZIP_DEFLATED)
for d,_,fs in os.walk('zhangzhong'):
    for f in sorted(fs):
        p=os.path.join(d,f);i=zipfile.ZipInfo(p,(2026,12,26,0,0,0));i.compress_type=zipfile.ZIP_STORED if f.endswith(('.apk','.mp4','.webp','.zip')) else zipfile.ZIP_DEFLATED;i.external_attr=(0o755 if f.endswith('.sh') else 0o644)<<16;i.create_system=3;z.writestr(i,open(p,'rb').read())
z.close();print('压缩包',os.path.getsize('zhangzhong.zip')//1048576,'MB')
P
