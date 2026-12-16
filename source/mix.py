import numpy as np,soundfile as sf,json
sr=44100;c=json.load(open('web/cues.json'));D=c[-1]['end']+.4;N=int(D*sr);mix=np.zeros(N);rng=np.random.default_rng(1)
def put(x,t,g=1):
    i=int(t*sr);n=min(len(x),N-i)
    if n>0: mix[i:i+n]+=x[:n]*g
T=lambda d:np.arange(int(d*sr))/sr
def tone(f,d,dec=6): t=T(d);return np.sin(2*np.pi*f*t)*np.exp(-t*dec)*np.minimum(1,t*200)
def noise(d,cut):
    x=rng.standard_normal(int(d*sr));k=max(1,int(sr/cut));return np.convolve(x,np.ones(k)/k,'same')*np.sqrt(k)
def whoosh(d=.5): t=T(d);return noise(d,2500)*np.sin(np.pi*t/d)**3*.5
def horn(d,fs): t=T(d);return sum(np.sign(np.sin(2*np.pi*f*t))*.25+np.sin(2*np.pi*f*t) for f in fs)/len(fs)*np.minimum(1,np.minimum(t*30,(d-t)*30))
def crash(): t=T(1.4);return (noise(1.4,4000)*np.exp(-t*5)+noise(1.4,200)*np.exp(-t*3)*1.5+sum(tone(f,1.4,7) for f in (523,1187,2210))*.2)
def engine(d,f0,f1): t=T(d);ph=2*np.pi*np.cumsum(np.linspace(f0,f1,len(t)))/sr;return (np.sin(ph)+.5*np.sin(2*ph)+.3*np.sin(3*ph)+noise(d,300)*.3)*np.minimum(1,np.minimum(t*5,(d-t)*5))
# music: light plucks and kick at 112 bpm
b=60/112;chords=[(220,261.6,329.6),(174.6,220,261.6),(130.8,164.8,196),(196,246.9,293.7)];i=0;t=0
while t<D:
    ch=chords[(i//8)%4];put(tone(ch[[0,1,2,1][i%4]]*2,.4,9),t,.07);
    if i%2==0: k=T(.18);put(np.sin(2*np.pi*(90*k-180*k*k))*np.exp(-k*22),t,.16);put(tone(ch[0]/2,.5,4),t,.09)
    else: put(noise(.05,12000)*np.exp(-T(.05)*90),t,.025)
    i+=1;t+=b/2
for q in c[1:]: put(whoosh(),q['start']-.25,.35)
s=[q['start'] for q in c]
put(tone(880,.5),0,.18);put(tone(1320,.7),.12,.15);put(engine(2.2,70,110),.2,.07)
put(engine(2.7,80,95),s[1],.09);put(horn(.35,(392,494)),s[1]+1.1,.14);put(horn(.5,(330,415)),s[1]+1.9,.1)
put(engine(4,90,85),s[2],.08)
for k in range(10): put(tone(1500,.06,50),s[2]+.3+k*.35,.07)
put(horn(.6,(349,440)),s[3]+.5,.17);put(crash(),s[3]+1.7,.4);put(horn(1.2,(392,)),s[3]+2.1,.1)
put(horn(1.2,(277,330,415)),s[4]+.3,.2)
for k in range(12): put(noise(.09,900)*np.exp(-T(.09)*40),s[4]+k*.25,.18)
put(tone(1046,.8,4),s[5]+.1,.2);put(engine(2.8,60,420),s[5]+.3,.09)
put(engine(2.8,260,120),s[6],.1);put(crash(),s[6]+2.55,.2)
for k,(a,z) in enumerate([(120,90),(170,120),(200,110)]): put(engine(1.1,a,z),s[7]+k*1.0,.09);put(tone(200,.08,40),s[7]+k*1.0,.3)
put(tone(660,.6),s[8],.18);put(tone(990,.8),s[8]+.15,.18);put(noise(2,6000)*np.linspace(0,1,2*sr),s[8]+.6,.05)
a,vr=sf.read('voice.wav');v=np.interp(np.arange(int(len(a)/vr*sr))/sr,np.arange(len(a))/vr,a);v*=.8/np.abs(v).max();vv=np.zeros(N);vv[:min(N,len(v))]=v[:N]
env=np.convolve(np.abs(vv),np.ones(4000)/4000,'same');mix*=1-.4*np.clip(env*12,0,1)
m=mix+vv;m=np.tanh(m*1.1);sf.write('audio.wav',m*.95/max(1,np.abs(m).max()),sr)
