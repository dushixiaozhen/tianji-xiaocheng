#!/bin/bash
# 天际小城 · 一键安装/更新（在阿里云服务器上运行）
# 用法：curl -fsSL https://dushixiaozhen.github.io/tianji-xiaocheng/server/install.sh | bash
DIR=/opt/tianji
PORT=${PORT:-8080}
SUDO=""; [ "$(id -u)" != "0" ] && SUDO="sudo"
echo "== 天际小城：开始安装 =="
$SUDO mkdir -p $DIR/web || exit 1
$SUDO chown -R "$(id -u)":"$(id -g)" $DIR

if ! command -v python3 >/dev/null 2>&1; then
  echo "安装 Python3 ..."
  ($SUDO yum install -y python3 || $SUDO dnf install -y python3 || ($SUDO apt-get update && $SUDO apt-get install -y python3)) >/dev/null 2>&1
fi
command -v python3 >/dev/null 2>&1 || { echo "✗ 没装上 Python3，把这段文字截图发给 Claude"; exit 1; }

fetch(){
  for base in https://dushixiaozhen.github.io/tianji-xiaocheng https://cdn.jsdelivr.net/gh/dushixiaozhen/tianji-xiaocheng@main https://fastly.jsdelivr.net/gh/dushixiaozhen/tianji-xiaocheng@main; do
    if curl -fsSL --connect-timeout 8 -m 90 "$base/$1?t=$(date +%s)" -o "$2.tmp" && [ -s "$2.tmp" ]; then mv "$2.tmp" "$2"; echo "  ✓ $1"; return 0; fi
  done
  rm -f "$2.tmp"; echo "  ✗ 下载失败：$1"; return 1
}
echo "下载游戏文件 ..."
fetch index.html $DIR/web/index.html || exit 1
fetch sim.js $DIR/web/sim.js || exit 1
for f in manifest.json sw.js icon-192.png icon-512.png GLTFLoader.js; do fetch $f $DIR/web/$f; done
mkdir -p $DIR/web/models/Textures; for f in $(curl -fsSL --connect-timeout 8 -m 30 "$base/models/list.txt?t=$(date +%s)" 2>/dev/null); do mkdir -p "$(dirname $DIR/web/models/$f)"; fetch models/$f $DIR/web/models/$f; done
fetch server/server.py $DIR/server.py || exit 1
if [ ! -s $DIR/web/three.min.js ]; then
  for u in https://registry.npmmirror.com/three/0.128.0/files/build/three.min.js https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js https://unpkg.com/three@0.128.0/build/three.min.js; do
    curl -fsSL --connect-timeout 8 -m 90 "$u" -o $DIR/web/three.min.js && [ -s $DIR/web/three.min.js ] && { echo "  ✓ three.min.js"; break; }
  done
fi

PY=$(command -v python3)
$SUDO tee /etc/systemd/system/tianji.service >/dev/null <<EOF
[Unit]
Description=Tianji Xiaocheng
After=network.target
[Service]
WorkingDirectory=$DIR
ExecStart=$PY $DIR/server.py $PORT
Restart=always
[Install]
WantedBy=multi-user.target
EOF
$SUDO systemctl daemon-reload
$SUDO systemctl enable tianji >/dev/null 2>&1
$SUDO systemctl restart tianji
sleep 2

if command -v firewall-cmd >/dev/null 2>&1 && $SUDO firewall-cmd --state >/dev/null 2>&1; then
  $SUDO firewall-cmd --add-port=$PORT/tcp --permanent >/dev/null && $SUDO firewall-cmd --reload >/dev/null
fi
if command -v ufw >/dev/null 2>&1 && $SUDO ufw status | grep -q active; then $SUDO ufw allow $PORT/tcp >/dev/null; fi

# 自动更新：每 30 分钟从 GitHub（或国内镜像）取最新的游戏文件，玩家刷新就是新版本
$SUDO tee $DIR/update.sh >/dev/null <<'EOF2'
#!/bin/bash
D=/opt/tianji
for f in index.html sim.js manifest.json sw.js icon-192.png icon-512.png GLTFLoader.js $(curl -fsSL -m 30 "https://dushixiaozhen.github.io/tianji-xiaocheng/models/list.txt" 2>/dev/null | sed 's#^#models/#'); do
  mkdir -p "$(dirname $D/web/$f)"
  for base in https://dushixiaozhen.github.io/tianji-xiaocheng https://cdn.jsdelivr.net/gh/dushixiaozhen/tianji-xiaocheng@main https://fastly.jsdelivr.net/gh/dushixiaozhen/tianji-xiaocheng@main; do
    if curl -fsSL --connect-timeout 8 -m 90 "$base/$f?t=$(date +%s)" -o "$D/web/$f.tmp" && [ -s "$D/web/$f.tmp" ]; then mv "$D/web/$f.tmp" "$D/web/$f"; break; fi
  done
  rm -f "$D/web/$f.tmp"
done
EOF2
$SUDO chmod +x $DIR/update.sh
( crontab -l 2>/dev/null | grep -v tianji/update.sh; echo "*/30 * * * * $DIR/update.sh >/dev/null 2>&1" ) | crontab - 2>/dev/null && echo "  ✓ 已设置每 30 分钟自动更新"

if curl -fs -m 5 http://127.0.0.1:$PORT/api/ping >/dev/null; then
  IP=$(curl -fs -m 5 http://100.100.100.200/latest/meta-data/eipv4 || curl -fs -m 5 http://100.100.100.200/latest/meta-data/public-ipv4 || echo "你的公网IP")
  echo ""
  echo "== ✓ 安装成功 =="
  echo "游戏地址：http://$IP:$PORT"
  echo "如果手机打不开：去阿里云控制台 → 安全组 → 入方向，放行 TCP $PORT 端口"
else
  echo "✗ 服务器没启动起来，把下面这段截图发给 Claude："
  $SUDO journalctl -u tianji -n 20 --no-pager
fi
