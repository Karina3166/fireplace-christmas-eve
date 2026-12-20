from pathlib import Path
from playwright.sync_api import sync_playwright
from dev.gesture_test import browser_path
import cv2,numpy as np
w=Path(__file__).parent.resolve()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=browser_path(),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 v=b.new_page(viewport={'width':1200,'height':675})
 v.context.set_offline(True)
 errors=[]
 v.on('pageerror',lambda e:errors.append(str(e)))
 v.goto((w/'index.html').as_uri())
 def snap(x,y):
  v.mouse.move(x,y)
  v.wait_for_timeout(950)
  return cv2.imdecode(np.frombuffer(v.screenshot(),np.uint8),0)
 def compare(a,b,boxes):
  for x,y in boxes:
   ref=a[y:y+70,x:x+91]
   score,pt=cv2.minMaxLoc(cv2.matchTemplate(b[y-32:y+102,x-32:x+123],ref,cv2.TM_CCOEFF_NORMED))[1::2]
   print(x,y,pt,round(score,3))
   assert pt==(32,32) and score>.95
 v.wait_for_timeout(1800)
 points=[(97,505),(1004,440),(57,127)]
 a=snap(18,100)
 compare(a,snap(1190,652),points)
 v.mouse.move(600,337);v.mouse.wheel(0,-115)
 v.wait_for_timeout(1650)
 z=snap(1190,100)
 assert np.mean(cv2.absdiff(z,a))>10
 compare(z,snap(12,652),[(58,525),(1037,460),(39,102)])
 v.keyboard.press('Escape');v.wait_for_timeout(1700)
 compare(a,snap(610,659),points)
 assert not errors,errors
 b.close()
