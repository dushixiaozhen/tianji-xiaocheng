# app.sh：重新编译安装包（素材或外壳变了才要跑），下载回来签名
set -e
R=/home/claude/tianji-xiaocheng; Q=repos/dushixiaozhen/tianji-xiaocheng
bash /home/claude/srv/rel.sh "${1:-新版}"; cp /home/claude/srv/web/game/game.zip /tmp/gb/bundle.json $R/zz-android/
C=$(python3 -c "import json;print(json.load(open('/home/claude/srv/apk.json'))['code'])"); sed -i "s/versionCode [0-9]*; versionName '[^']*'/versionCode $C; versionName '$(cat /home/claude/nc/vnum)'/" $R/zz-android/app/build.gradle
cd $R; git add zz-android; git commit -qm "安装包 $(cat /home/claude/nc/vnum)

Co-Authored-By: Claude <noreply@anthropic.com>" || true; git push -q origin main; H=$(git rev-parse HEAD); sleep 25
for i in $(seq 1 40);do s=$(gh api "$Q/actions/workflows/zz.yml/runs?head_sha=$H&per_page=1" --jq '.workflow_runs[0]|.status+" "+(.conclusion//"")'); case "$s" in completed*) break;; esac; sleep 8; done; echo "编译 $s"
I=$(gh api $Q/releases/tags/zz-build --jq '.assets[]|select(.name=="zz-unsigned.apk")|.id'); gh api -H "Accept: application/octet-stream" $Q/releases/assets/$I > /tmp/u.apk; python3 /home/claude/srv/sign.py /tmp/u.apk /home/claude/srv/web/app/zhangzhong.apk; unzip -p /tmp/u.apk assets/www/bundle.json; echo
