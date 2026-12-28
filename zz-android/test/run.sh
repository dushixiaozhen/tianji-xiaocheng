mkdir -p out; P=com.zhangzhong.city; echo "ok 5" > /tmp/mode
cp zz-android/t5.apk zz-android/test/v5/zhangzhong.apk; (nohup python3 zz-android/test/srv.py > out/srv.log 2>&1 &); sleep 1
sudo iptables -t nat -A OUTPUT -d 121.196.233.2 -p tcp --dport 8088 -j DNAT --to-destination 127.0.0.1:8088
adb shell settings put secure immersive_mode_confirmations confirmed; adb logcat -c
S(){ adb exec-out screencap -p > out/$1.png; }
TAP(){ adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; B=$(adb shell cat /sdcard/u.xml | grep -oiE "text=\"$1\"[^>]*bounds=\"[^\"]*\"" | head -1 | grep -oE '[0-9]+' | tail -4 | tr '\n' ' '); echo "点 $1 : $B" >> out/r.txt; set -- $B; [ -n "$4" ] && adb shell input tap $((($1+$3)/2)) $((($2+$4)/2)); }
V(){ echo "$1 版本 $(adb shell dumpsys package $P | grep -m1 versionCode)" >> out/r.txt; }
adb install zz/app/zhangzhong.apk | tail -1; V 旧; adb install -r zz-android/t.apk | tail -1; V 盖着装新
adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 25; S a1; TAP "现在更新"; sleep 6; S a2; sleep 25; S a3
TAP "Settings"; sleep 5; S a4; adb shell appops set $P REQUEST_INSTALL_PACKAGES allow; adb shell input keyevent 4; sleep 4; S a5; TAP "(Update|Install)"; sleep 25; S a6; V 自己更新后
adb shell am start -W -n $P/.MainActivity >/dev/null; sleep 40; S a7; echo "前台 $(adb shell dumpsys activity activities | grep -m1 -E 'topResumedActivity' | grep -o 'com[^ ]*')" >> out/r.txt
adb logcat -d | grep -iE "FATAL|AndroidRuntime" | tail -20 >> out/r.txt; echo 完 >> out/r.txt
