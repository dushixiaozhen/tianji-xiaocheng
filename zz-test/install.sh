#!/bin/bash
# 掌中之城 · 安装（宝塔、阿里云 Linux 都能用）。重复运行没关系，不会动玩家的数据
# 装好：bash install.sh        忘了管理员密码：bash install.sh 密码        看状态：bash install.sh 状态
cd "$(dirname "$(readlink -f "$0")")" || exit 1
DIR=$(pwd); PORT=8088; NAME=zhangzhong; UN=/etc/systemd/system/$NAME.service
no(){ echo; echo "✗ $1"; echo "  把这段文字截图发给 Claude"; exit 1; }
[ "$(id -u)" = 0 ] || no "权限不够。在命令前面加 sudo 和一个空格，再运行一次"
[ -f server.py ] && [ -d web ] || no "文件不全：要在解压出来的文件夹里运行"
PY=""
for p in python3 /usr/bin/python3 /www/server/panel/pyenv/bin/python3 /www/server/panel/pyenv/bin/python; do
  q=$(command -v $p 2>/dev/null) || continue
  "$q" -c 'import sys,sqlite3,ssl,hashlib,secrets;sys.exit(sys.version_info<(3,6))' 2>/dev/null && { PY=$q; break; }
done
[ -n "$PY" ] || { echo "没找到 Python，正在装……"; (yum install -y python3 || dnf install -y python3 || (apt-get update && apt-get install -y python3)) >/dev/null 2>&1; PY=$(command -v python3); }
[ -n "$PY" ] || no "没装上 Python3"
id $NAME >/dev/null 2>&1 || useradd -r -M -s "$(command -v nologin || echo /bin/false)" $NAME 2>/dev/null
RUN=$NAME; id $NAME >/dev/null 2>&1 || RUN=root
as(){ if [ $RUN = root ]; then "$@"; else runuser -u $RUN -- "$@"; fi; }
if [ "$RUN" != root ] && ! as "$PY" -c 'import sqlite3' 2>/dev/null; then RUN=root; fi
own(){ mkdir -p data; chown -R $RUN "$DIR" 2>/dev/null; chmod 700 data; [ "$RUN" = root ] || as test -w "$DIR/data" || RUN=root; }
case "$1" in
  密码|password) own; as "$PY" server.py admin; exit;;
  状态|status) systemctl status $NAME --no-pager | head -12; curl -s -m 5 http://127.0.0.1:$PORT/api/hello | cut -c1-40; echo; exit;;
esac
echo "== 掌中之城：开始安装 =="
systemctl stop $NAME 2>/dev/null
if (ss -ltn 2>/dev/null || netstat -ltn 2>/dev/null) | grep -q ":$PORT "; then no "$PORT 这个入口被别的程序占着：$( (ss -ltnp 2>/dev/null || netstat -ltnp) | grep ":$PORT " | head -1)"; fi
own
cat > $UN <<EOF
[Unit]
Description=ZhangZhong City
After=network.target
[Service]
User=$RUN
WorkingDirectory=$DIR
ExecStart=$PY $DIR/server.py $PORT
Restart=always
RestartSec=3
LimitNOFILE=8192
MemoryMax=900M
NoNewPrivileges=true
PrivateTmp=true
[Install]
WantedBy=multi-user.target
EOF
systemctl daemon-reload; systemctl enable $NAME >/dev/null 2>&1; systemctl start $NAME || no "启动不了：$(journalctl -u $NAME -n 5 --no-pager 2>/dev/null)"
OK=""; for i in $(seq 1 30); do sleep 1; curl -s -m 3 http://127.0.0.1:$PORT/api/hello 2>/dev/null | grep -q '"srv"' && { OK=1; break; }; done
[ -n "$OK" ] || no "启动了但是没有回应：$(journalctl -u $NAME -n 8 --no-pager 2>/dev/null)"
echo "✓ 服务器跑起来了，开机会自己启动"
if systemctl is-active firewalld >/dev/null 2>&1; then firewall-cmd --permanent --add-port=$PORT/tcp >/dev/null 2>&1; firewall-cmd --reload >/dev/null 2>&1; echo "✓ 服务器自己的防火墙放行了 $PORT"
elif command -v ufw >/dev/null 2>&1 && ufw status 2>/dev/null | grep -q "Status: active"; then ufw allow $PORT/tcp >/dev/null 2>&1; echo "✓ 服务器自己的防火墙放行了 $PORT"
elif command -v iptables >/dev/null 2>&1 && iptables -S INPUT 2>/dev/null | grep -q -- "-P INPUT DROP"; then iptables -C INPUT -p tcp --dport $PORT -j ACCEPT 2>/dev/null || iptables -I INPUT -p tcp --dport $PORT -j ACCEPT; fi
IP=$(curl -s -m 4 http://100.100.100.200/latest/meta-data/eipv4 2>/dev/null); echo "$IP" | grep -qE '^[0-9.]+$' || IP=$(curl -s -m 5 https://ifconfig.me 2>/dev/null); echo "$IP" | grep -qE '^[0-9.]+$' || IP=你的IP
echo; echo "主页：      http://$IP:$PORT"; echo "管理后台：  http://$IP:$PORT/admin"
HAS=$(as "$PY" - <<'P'
import sqlite3
print(sqlite3.connect('data/game.db').execute('select count(*) from users where role=1').fetchone()[0])
P
)
if [ "$HAS" = 0 ]; then echo; as "$PY" server.py admin; echo "（密码只显示这一次，马上记下来。忘了就运行：bash $DIR/install.sh 密码）"; else echo "（管理员账号还是原来的，玩家的数据都在）"; fi
echo; echo "还差最后一步：到阿里云的「安全组」或「防火墙」里，放行 TCP $PORT。没放行的话，手机上打不开。"
