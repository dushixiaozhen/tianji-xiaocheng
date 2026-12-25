mkdir -p out; P=com.zhangzhong.city
adb install zz/app/zhangzhong.apk | tee out/install.txt
adb logcat -c
adb shell am start -W -n $P/.MainActivity | tee out/start.txt
for i in 3 10 25 45 80; do sleep $((i==3?3:i==10?7:i==25?15:i==45?20:35)); adb exec-out screencap -p > out/s$i.png; done
adb shell dumpsys meminfo $P | grep -i "TOTAL" | head -3 | tee out/mem.txt
adb shell input tap 300 990; sleep 6; adb exec-out screencap -p > out/tap.png
adb shell input keyevent 4; sleep 3; adb exec-out screencap -p > out/back.png
adb shell pidof $P | tee out/pid.txt
adb logcat -d | grep -iE "chromium|AndroidRuntime|zhangzhong" | tail -120 > out/log.txt
adb shell dumpsys package com.google.android.webview | grep versionName | head -1 | tee out/wv.txt
true
