mkdir -p out; P=com.zhangzhong.city; (nohup python3 zz-android/test/srv.py > out/srv.log 2>&1 &); sleep 1
sudo iptables -t nat -A OUTPUT -d 121.196.233.2 -p tcp --dport 8088 -j DNAT --to-destination 127.0.0.1:8088
adb shell settings put secure immersive_mode_confirmations confirmed; adb shell settings put global hide_error_dialogs 1; adb logcat -c
S(){ adb exec-out screencap -p > out/$1.png; }
GO(){ adb shell am force-stop $P; adb shell am start -W -n $P/.MainActivity >/dev/null; echo "$1 $(date +%s.%N)" >> out/r.txt; }
TAP(){ for k in 1 2 3 4 5; do adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; B=$(adb shell cat /sdcard/u.xml | grep -oE "text=\"$1\"[^>]*bounds=\"[^\"]*\"" | head -1 | grep -oE '[0-9]+' | tail -4 | tr '\n' ' '); [ -n "$B" ] && break; sleep 1; done; echo "点 $1 : $B" >> out/r.txt; set -- $B; [ -n "$4" ] && adb shell input tap $((($1+$3)/2)) $((($2+$4)/2)); }
adb install zz-android/t5.apk | tail -1
echo "ok 4" > /tmp/mode; GO 热身; sleep 25; adb shell pm clear $P
echo "slow 4" > /tmp/mode; adb logcat -c; GO A慢; for k in 1 2 3 4 5 6 7; do sleep 2; S a$k; done; sleep 15; S a8; adb logcat -d -v time | grep -iE "ANR|zhangzhong|lowmemory|lmkd|am_|WIN DEATH|chromium|libc  |DEBUG" | grep -v OomAdj > out/la.txt; adb shell dumpsys activity exit-info $P > out/ex.txt; GO A再开; sleep 8; S a9; adb shell pm clear $P; sleep 4; echo "slow 4" > /tmp/mode; GO A又一次; for k in 1 2 3 4 5 6; do sleep 3; S aa$k; done
adb shell pm clear $P; sleep 4; echo "cut 4" > /tmp/mode; GO B断一次; sleep 14; S b1
adb shell pm clear $P; sleep 4; echo "hang 4" > /tmp/mode; GO D不回话; sleep 6; S d1; sleep 22; S d2
adb shell pm clear $P; sleep 4; adb shell svc wifi disable; adb shell svc data disable; sleep 4; GO E没网; sleep 20; S e1
adb logcat -d | grep -iE "FATAL|AndroidRuntime|ANR in|Reason:|am_kill|Killing|died|has died|WIN DEATH|am_crash" | tail -20 >> out/r.txt; echo 完 >> out/r.txt
