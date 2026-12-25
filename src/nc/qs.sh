python3 -c "
import cv2,sys
I=[cv2.imread(f'$1{i}.png') for i in range(4)]
cv2.imwrite('/tmp/o.png',cv2.resize(cv2.vconcat([cv2.hconcat(I[:2]),cv2.hconcat(I[2:])]),None,fx=.6,fy=.6,interpolation=3))"
