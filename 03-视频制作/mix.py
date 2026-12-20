from pathlib import Path
import math,subprocess,sys,wave
import numpy as np

D=Path(__file__).resolve().parent
W=D.parent/'01-工程源码'
OUT=D.parent
def find_encoder():
    import shutil
    executable = shutil.which('ffmpeg')
    if executable:
        return executable
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()
FF = find_encoder()
N=48000
SECONDS=38
rng=np.random.default_rng(212)
t=np.arange(SECONDS*N)/N
music=np.zeros((len(t),2),dtype=np.float32)
effects=np.zeros_like(music)

def place(dest,a,sec,volume=1,pan=0):
 i=round(sec*N)
 end=min(len(dest),i+len(a))
 if end<=i:return
 angle=(pan+1)*math.pi/4
 dest[i:end]+=volume*a[:end-i,None]*[math.cos(angle),math.sin(angle)]

def ease(x):return np.sin(np.clip(x,0,1)*np.pi/2)**2
def smooth(t,start,end,att=.13,dec=.2):
 return ease((t-start)/att)*ease((end-t)/dec)

def note(midi,sec,v,duration=3.3,pan=0):
 # Stiff, lightly detuned strings with damping and velocity-dependent overtones.
 f=440*2**((midi-69)/12)
 q=np.arange(round(duration*N))/N
 a=np.zeros_like(q)
 for d in [-.00091,0,.00119]:
  for h in range(1,11):
   freq=f*(1+d)*h*(1+.00026*h*h)
   if freq>N/2:continue
   life=(1.62 if h==1 else .91)/h**.65
   a+=np.sin(2*np.pi*q*freq+rng.uniform(0,2*np.pi))*np.exp(-q/life)*(.6**(h-1))
 a*=ease(q/.008)*ease((duration-q)/.42)*.068*v
 place(music,a,sec,pan=pan)
# A quiet original piano arrangement with a waltz pulse.
# Voicings and the melody share a small range so it sits behind room sound.
bars=[
 ((43,55,59,62),(71,None,74)),
 ((40,55,59,62),(76,74,71)),
 ((48,55,60,64),(72,None,76)),
 ((50,57,60,66),(74,None,69)),
 ((43,55,59,62),(71,69,67)),
 ((47,54,57,62),(66,None,69)),
 ((40,55,59,64),(71,76,74)),
 ((48,55,60,64),(72,None,None)),
 ((45,52,57,60),(69,72,76)),
 ((50,57,60,66),(74,69,66)),
 ((43,55,59,62),(67,None,74)),
 ((47,54,57,62),(71,74,78)),
 ((40,55,59,64),(76,None,71)),
 ((48,55,60,64),(72,76,79)),
 ((50,57,60,66),(81,74,78)),
 ((43,55,59,62),(79,None,None))
]
b=.763
for i,(voicing,melody) in enumerate(bars):
 start=.25+i*b*3
 root,a,c,d=voicing
 note(root,start,.52,pan=-.25)
 for beat,pit in [(0.6,a),(1.06,c),(1.73,d),(2.29,a)]:
  note(pit,start+b*beat+rng.uniform(-.016,.016),.39,pan=(pit-58)*.014)
 for j,v in enumerate(melody):
  if v:note(v,start+j*b+.044+rng.uniform(-.019,.019),.47+(j==0)*.11,3.5,pan=(v-68)*.024)
wet=music.copy()
for m,g in [(17,.077),(34,.095),(53,.066),(89,.034),(133,.022)]:
 i=round(m*N/1000);music[i:]+=g*wet[:-i,::-1]
del wet

ASSETS=W/'assets'/'foley'
def sample(k):
 f=ASSETS/(k+'.wav')
 raw=subprocess.check_output([str(FF),'-v','error','-i',str(f),'-f','f32le','-ac','1','-ar',str(N),'-'])
 return np.frombuffer(raw,'<f4').copy()
fire=sample('fire')
# Overlapped fireplace recordings for quiet continuity across the room cuts.
for i,sec in enumerate([0,4.8,9.6,14.4,19.2,24]):
 q=np.arange(len(fire))/N
 a=fire*(ease(q/.8)*ease((len(q)/N-q)/.9))
 if i%2:a=a[::-1].copy()
 a*=ease((25.88-sec-q)/1.94)
 place(effects,a,sec,.26 if i%2 else .29, .36)

cues=[
 # name, cue time, gain, pan, maximum length
 ('train',3.4,2.12,-.15,None),
 ('paper',8.03,1.29,-.13,None),
 ('cloth',9.69,1.14,.17,None),
 ('soft',11.44,.69,.15,None),
 ('lid',12.06,.57,-.12,.50),
 ('cloth',12.83,.74,-.21,None),
 ('soft',13.10,.66,-.07,None),
 ('soft',13.40,.58,.07,None),
 ('bell',13.78,.87,.11,None),
 ('rail',15.60,1.06,.46,None),
 ('sleigh',16.18,1.69,.29,None),
 ('page',23.23,1.55,-.09,None),
]
for k,s,v,p,length in cues:
 a=sample(k)
 if length:
  a=a[:int(length*N)]
  a*=ease((len(a)/N-np.arange(len(a))/N)/.13)
 place(effects,a,s,v,p)
musicGain=(.9-.57*smooth(t,3.28,5.48,.14,.25)-.30*smooth(t,7.9,14.9,.32,.65)
 -.43*smooth(t,15.5,23.3,.35,.65)-.33*smooth(t,23.19,24.41,.12,.45))
musicGain*=ease(t/.5)*ease((SECONDS-t)/1.45)
mix=music*musicGain[:,None]+effects
mix=np.tanh(mix*2.2)*.90
with wave.open(str(D/'mix.wav'),'wb') as f:
 f.setparams((2,2,N,0,'NONE','none'))
 f.writeframes(np.round(mix*32767).astype('<i2').tobytes())
master=OUT/'演示视频.mp4'
subprocess.run([str(FF),'-hide_banner','-loglevel','error','-y','-i',str(D/'picture.mp4'),'-i',str(D/'mix.wav'),
 '-vf','fade=t=in:st=0:d=0.3,fade=t=out:st=37.33:d=0.67','-c:v','libx264','-preset','fast','-threads','8',
 '-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',
 '-metadata','title=壁炉边的平安夜','-metadata','comment=互动圣诞小屋演示',str(master)],check=True)
print('Finished',master,master.stat().st_size,flush=True)

