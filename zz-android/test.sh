mkdir -p out srv; P=com.zhangzhong.city; A=$1
(cd srv && unzip -q ../zz/update.zip && cp ../zz-android/tb/* web/game/ && python3 server.py admin && (nohup python3 server.py 8088 > ../out/srv.log 2>&1 &)); sleep 2
sudo iptables -t nat -A OUTPUT -d 121.196.233.2 -p tcp --dport 8088 -j DNAT --to-destination 127.0.0.1:8088
adb shell settings put secure immersive_mode_confirmations confirmed
adb install zz/app/zhangzhong.apk | tee out/install.txt
adb logcat -c; adb shell am start -W -n $P/.MainActivity | tee out/start.txt
S(){ adb exec-out screencap -p > out/$1.png; }; T(){ adb shell input tap $1 $2; sleep ${3:-3}; }
[ "$A" = 26 ] && { sleep 20; S old; exit 0; }
sleep 100; adb shell am force-stop $P; sleep 3; adb shell am start -W -n $P/.MainActivity; sleep 14; S a0
T 720 338 4; adb shell input text citytest1; sleep 2; S a1
adb shell input keyevent 61; adb shell input text abc12345; adb shell input keyevent 61; adb shell input text abc12345; sleep 1; adb shell input keyevent 61; adb shell input keyevent 61; sleep 1; adb shell input text east; sleep 2; S a2
adb shell input keyevent 4; sleep 3; S a3
adb logcat -d | grep -iE "chromium.*CONSOLE|FATAL" | grep -v "texture\|NonIndexed" | tail -20 > out/log.txt
python3 -c "import sqlite3;c=sqlite3.connect('srv/data/game.db');print(c.execute('select name from users').fetchall(),c.execute('select txt from msg').fetchall())" | tee out/users.txt; echo ok > out/hello.txt
