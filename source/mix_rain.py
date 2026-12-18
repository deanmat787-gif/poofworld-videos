import numpy as np,soundfile as sf,json
sr=44100;c=json.load(open('webr/cues.json'));D=c[-1]['end']+.4;N=int(D*sr);mix=np.zeros(N);rng=np.random.default_rng(1)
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
for q in c[1:]: put(whoosh(),q['start']-.25,.3)
s=[q['start'] for q in c]
put(noise(D,5000)*.5,0,.05)  # constant rain bed
def thunder(d=2.5): t=T(d);return noise(d,150)*np.exp(-t*1.4)*np.minimum(1,t*20)*2
put(tone(880,.5),0,.15);put(thunder(),.2,.18)
put(tone(523,.6),s[1],.12);put(noise(1.5,900)*np.linspace(.2,1,int(1.5*sr)),s[1]+.3,.14)
put(thunder(),s[2]+.5,.2);put(noise(2,500)*np.linspace(.2,1,2*sr),s[2]+.2,.12)
for k in range(8): put(tone(200+k*20,.15,30),s[3]+.3+k*.3,.08)
put(horn(.8,(196,233)),s[4]+.2,.12)
for k in range(10): put(tone(900+rng.integers(0,500),.05,60),s[5]+.2+k*.2,.07)
put(thunder(),s[6]+.3,.2);put(tone(262,1.2,2),s[6]+.2,.1)
put(tone(660,.6),s[7]+.1,.16);put(tone(990,.8),s[7]+.3,.16)
put(tone(660,.6),s[8],.16);put(tone(990,.8),s[8]+.15,.16)
a,vr=sf.read('voice_rain.wav');v=np.interp(np.arange(int(len(a)/vr*sr))/sr,np.arange(len(a))/vr,a);v*=.8/np.abs(v).max();vv=np.zeros(N);vv[:min(N,len(v))]=v[:N]
env=np.convolve(np.abs(vv),np.ones(4000)/4000,'same');mix*=1-.4*np.clip(env*12,0,1)
m=mix+vv;m=np.tanh(m*1.1);sf.write('audio_rain.wav',m*.95/max(1,np.abs(m).max()),sr)
