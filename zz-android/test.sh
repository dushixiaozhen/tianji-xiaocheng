mkdir -p out srv; P=com.zhangzhong.city; A=$1
# 在这台机器上开一个真的服务器，把 App 里写的地址转到这里
(cd srv && unzip -q ../zz/update.zip && mkdir -p web/app && cp ../zz/app/zhangzhong.apk web/app/ && python3 server.py admin && (nohup python3 server.py 8088 > ../out/srv.log 2>&1 &)); sleep 2
sudo iptables -t nat -A OUTPUT -d 121.196.233.2 -p tcp --dport 8088 -j DNAT --to-destination 127.0.0.1:8088
curl -s http://121.196.233.2:8088/api/hello | head -c 120 | tee out/hello.txt
adb shell settings put secure immersive_mode_confirmations confirmed
adb install zz/app/zhangzhong.apk | tee out/install.txt
adb logcat -c; adb shell am start -W -n $P/.MainActivity | tee out/start.txt
S(){ adb exec-out screencap -p > out/$1.png; }; T(){ adb shell input tap $1 $2; sleep ${3:-3}; }
[ "$A" = 26 ] && { sleep 20; S old; exit 0; }
sleep 75; S a0; T 1842 127 6; S a1
T 720 338 4; S a2; adb shell input text citytest1; sleep 2; T 1550 338 3; adb shell input text abc12345; sleep 2; S a3
adb shell input keyevent 61; adb shell input text abc12345; sleep 2; adb shell input keyevent 61; adb shell input keyevent 61; sleep 1; adb shell input text east; sleep 2; S a4
adb shell input keyevent 4; sleep 3; S a5; T 361 933 3; S a6; adb shell input swipe 1100 900 1100 300 300; sleep 3; S a7; T 780 960 10; S a8; T 780 900 8; S a9
sqlite3 srv/data/game.db "select name,ip from users" 2>/dev/null | tee out/users.txt || python3 -c "import sqlite3;print(sqlite3.connect('srv/data/game.db').execute('select name,ip from users').fetchall())" | tee out/users.txt
adb logcat -d | grep -iE "chromium.*CONSOLE|AndroidRuntime.*Exc|FATAL" | grep -v KHR_texture | tail -40 > out/log.txt
adb logcat -d > out/full.txt; adb shell dumpsys activity exit-info $P > out/exit.txt; adb shell cat /proc/meminfo | head -3 > out/mi.txt; adb shell pidof $P > out/pid.txt
true
# 1798213624
