import numpy as np,wave,json,re,subprocess
sr=48000
def rd(f):w=wave.open(f);return np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768
a=rd('v0.wav')
o=subprocess.run(['ffmpeg','-hide_banner','-i','v0.wav','-af','silencedetect=noise=-38dB:d=0.3','-f','null','-'],capture_output=True,text=True).stderr
ss=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',o)];se=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',o)]
if len(se)<len(ss):se.append(len(a)/sr)
K={14.03:.6,15.27:1.05,17.03:.75,50.56:.42,106.28:.5,107.71:.55,108.97:.95,110.21:1.0,111.58:.95,112.77:.95,114.33:.95,122.66:.7,128.62:.6,129.30:.4,134.90:.6,148.50:.55,156.35:.7,157.48:.42,161.61:.75}
Q=[];p=0;out=np.zeros(0);n=int(.012*sr);segs=[]
def add(s,e):
    global out
    x=a[int(s*sr):int(e*sr)].copy();x[:n]*=np.linspace(0,1,n);x[-n:]*=np.linspace(1,0,n);segs.append((s,e,len(out)/sr));out=np.concatenate([out,x])
for s,e in zip(ss,se):
    d=e-s
    if s<.01:p=e-.12;continue
    if e>len(a)/sr-.1:add(p,s+.25);p=None;break
    k=next((v for q,v in K.items() if abs(q-e)<.02),.55 if d>.9 else min(d,.42))
    if abs(k-d)<.03:continue
    h=min(k,d)/2;add(p,s+h)
    if k>d:out=np.concatenate([out,np.zeros(int((k-d)*sr))])
    p=e-h
if p is not None:add(p,len(a)/sr)
out=np.concatenate([out,np.zeros(int(.45*sr))])
w=wave.open('v1.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((np.clip(out,-1,1)*32767).astype(np.int16).tobytes())
json.dump(segs,open('segs.json','w'));print(len(out)/sr,len(segs))
