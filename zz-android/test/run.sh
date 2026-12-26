mkdir -p out; P=com.zhangzhong.city; echo "ok 0" > /tmp/mode
(nohup python3 zz-android/test/srv.py > out/srv.log 2>&1 &); sleep 1
sudo iptables -t nat -A OUTPUT -d 121.196.233.2 -p tcp --dport 8088 -j DNAT --to-destination 127.0.0.1:8088
adb shell settings put secure immersive_mode_confirmations confirmed
S(){ adb exec-out screencap -p > out/$1.png; }
O(){ adb shell am force-stop $P; sleep 2; adb logcat -c; echo "$2 $3" > /tmp/mode; echo "== $1 ($2 v$3)" | tee -a out/r.txt; adb shell am start -W -n $P/.MainActivity >/dev/null; }
L(){ sleep $1; adb logcat -d | grep -E "ZT |FATAL|AndroidRuntime" | sed 's/.*ZT /ZT /; s/", source.*//' | sort -u | tee -a out/r.txt; }
# 从老安装包盖着装
adb install zz/app/zhangzhong.apk | tail -1 | tee -a out/r.txt; O "老安装包先打开一次" ok 0; sleep 25
adb install -r zz-android/t.apk | tail -1 | tee -a out/r.txt
O "没有新版" ok 0; sleep 2; S s0; sleep 75; S s1
O "有新版：打开就换，带素材包1" ok 1; L 12; S s2
O "再更新：只下素材包2" ok 2; L 12; S s3
O "服务器不理人：几秒后照样进" hang 2; L 9; S s4
O "坏版本第一次" ok 3; L 10; O "坏版本第二次" ok 3; L 10; O "坏版本第三次：该退回去" ok 3; sleep 20; adb shell run-as $P ls files 2>/dev/null; S s5
O "网慢：有进度" slow 4; sleep 5; S s6; L 25; S s7
O "再开一次" ok 4; L 10
adb shell pm clear $P >/dev/null; O "下到一半卡住：先进旧版" stall 4; sleep 8; S s8; sleep 40; S s9
adb logcat -d | grep -iE "FATAL|AndroidRuntime" | tail -5 >> out/r.txt; echo 完 >> out/r.txt
