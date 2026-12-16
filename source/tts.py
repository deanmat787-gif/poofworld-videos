from kokoro_onnx import Kokoro
import soundfile as sf,numpy as np,json
k=Kokoro('assets/kokoro.onnx','assets/voices.bin')
lines=["What if every brake on Earth stopped working?",
"Right now, every moving car just keeps rolling.",
"At sixty kilometres an hour, you could coast for hundreds of metres.",
"Red lights mean nothing. Every crossroad becomes a gamble.",
"A heavy freight train could roll for many kilometres.",
"Lifts can't hold still, so an empty one shoots upwards.",
"And landing planes would run right off the runway.",
"Your best chance? Shift down, and let the engine slow you.",
"Next: what if it never stopped raining?"]
out=[];t=0;cues=[]
for l in lines:
    a,sr=k.create(l,voice='am_michael',speed=1.12,lang='en-us')
    nz=np.where(np.abs(a)>.01)[0];a=a[nz[0]:nz[-1]+1]
    d=len(a)/sr;cues.append(dict(start=t,end=t+d+.28,speech=d,text=l));out+= [a,np.zeros(int(.28*sr))];t+=len(a)/sr+int(.28*sr)/sr
sf.write('voice.wav',np.concatenate(out),sr)
json.dump(cues,open('web/cues.json','w'));print(t,[round(c['start'],2) for c in cues])
