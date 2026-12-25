curl -s -m 2 -o /dev/null localhost:8791/ || bash mk.sh >/dev/null; sleep 1; timeout 290 python3 $1 | grep "^C" | cut -c1-900; python3 -c "
import cv2
r=[cv2.resize(cv2.imread(f'/tmp/tr{i}.png'),(900,416)) for i in range(6)]
cv2.imwrite('/tmp/o.png',cv2.vconcat([cv2.hconcat(r[i:i+2]) for i in(0,2,4)]))"
