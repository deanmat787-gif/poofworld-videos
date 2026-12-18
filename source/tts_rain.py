from kokoro_onnx import Kokoro
import soundfile as sf,numpy as np,json
k=Kokoro('assets/kokoro.onnx','assets/voices.bin')
lines=["What if it never stopped raining?",
"Within days, streets turn into rivers.",
"Within weeks, rivers burst and low-lying towns go under.",
"Crops rot in waterlogged soil, and food runs short.",
"Thick clouds block the sun, so plants and solar panels struggle.",
"Mould creeps through every home.",
"After months, whole river valleys stay underwater.",
"Your best move? Live high, and stay dry.",
"Next: what if the Sun doubled in size?"]
out=[];t=0;cues=[]
for l in lines:
    a,sr=k.create(l,voice='am_michael',speed=1.12,lang='en-us')
    nz=np.where(np.abs(a)>.01)[0];a=a[nz[0]:nz[-1]+1]
    d=len(a)/sr;cues.append(dict(start=t,end=t+d+.28,speech=d,text=l));out+=[a,np.zeros(int(.28*sr))];t+=d+.28
sf.write('voice_rain.wav',np.concatenate(out),sr)
json.dump(cues,open('webr/cues.json','w'));print(t)
