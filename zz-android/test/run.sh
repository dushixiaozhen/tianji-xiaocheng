mkdir -p out; P=com.zhangzhong.city; echo "ok 0" > /tmp/mode
(nohup python3 zz-android/test/srv.py > out/srv.log 2>&1 &); sleep 1
sudo iptables -t nat -A OUTPUT -d 121.196.233.2 -p tcp --dport 8088 -j DNAT --to-destination 127.0.0.1:8088
adb shell settings put secure immersive_mode_confirmations confirmed
W(){ adb shell am force-stop $P; sleep 2; adb logcat -c; echo "== $1" | tee -a out/r.txt; adb shell am start -W -n $P/.MainActivity >/dev/null; for i in 1 2 3 4 5 6 7 8 9 10 11 12; do sleep 10; echo "$((i*10))s pid=$(adb shell pidof $P) 前台=$(adb shell dumpsys activity activities | grep -m1 -E 'topResumedActivity|mResumedActivity' | grep -o 'com[^ ]*') 空闲=$(adb shell cat /proc/meminfo | grep MemAvailable | tr -s ' ')" >> out/r.txt; done; adb exec-out screencap -p > out/$2.png; adb logcat -d | grep -iE "FATAL|AndroidRuntime|lowmemorykiller|am_kill|Killing|ActivityManager.*(died|kill|zhangzhong)|ANR|render.*(gone|crash)|chromium.*ERROR|DEBUG  *:" | grep -iE "zhangzhong|webview|render|FATAL|lowmem|ANR|Runtime" | tail -25 >> out/r.txt; }
adb install zz/app/zhangzhong.apk | tail -1; W "老安装包 第一次" o1; W "老安装包 第二次" o2
adb install -r zz-android/t.apk | tail -1; W "新安装包 第一次" n1; W "新安装包 第二次" n2; echo 完 >> out/r.txt
