mkdir -p out; P=com.zhangzhong.city; echo "ok 5" > /tmp/mode
cp zz-android/t5.apk zz-android/test/v5/zhangzhong.apk; (nohup python3 zz-android/test/srv.py > out/srv.log 2>&1 &); sleep 1
sudo iptables -t nat -A OUTPUT -d 121.196.233.2 -p tcp --dport 8088 -j DNAT --to-destination 127.0.0.1:8088
adb shell settings put secure immersive_mode_confirmations confirmed; adb shell settings put global hide_error_dialogs 1; adb logcat -c
S(){ adb exec-out screencap -p > out/$1.png; }
TAP(){ adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; B=$(adb shell cat /sdcard/u.xml | grep -oiE "text=\"$1\"[^>]*bounds=\"[^\"]*\"" | head -1 | grep -oE '[0-9]+' | tail -4 | tr '\n' ' '); echo "点 $1 : $B" >> out/r.txt; set -- $B; [ -n "$4" ] && adb shell input tap $((($1+$3)/2)) $((($2+$4)/2)); }
V(){ echo "$1 版本 $(adb shell dumpsys package $P | grep -m1 versionCode)" >> out/r.txt; }
adb install zz-android/t4.apk | tail -1; V 装好
PT(){ python3 -c "
import struct,sys
b=open('out/$1.png','rb').read(24);w,h=struct.unpack('>II',b[16:24]);print(int(w*$2),int(h*$3))"; }
adb shell appops set $P REQUEST_INSTALL_PACKAGES allow
adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 30; S a1; adb shell input tap $(PT a1 .742 .632); sleep 2; S a2; for i in 1 2 3 4 5 6; do sleep 8; T=$(adb shell dumpsys activity activities | grep -m1 -E 'topResumedActivity|mResumedActivity' | grep -o 'com[^ ]*'); echo "前台 $T" >> out/r.txt; case "$T" in *nstaller*) break;; esac; done; sleep 3; S a3
TAP "(Update|Install)"; sleep 3; S a4; sleep 22; S a5; V 自己更新后; TAP "Open"; sleep 5; adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 30; S a6; V 最后
adb logcat -d | grep -iE "FATAL|AndroidRuntime" | tail -20 >> out/r.txt; echo 完 >> out/r.txt
