import numpy as np,wave,json,re,subprocess
sr=48000
def rd(f):w=wave.open(f);return np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768
a=rd('v0.wav')
o=subprocess.run(['ffmpeg','-hide_banner','-i','v0.wav','-af','silencedetect=noise=-38dB:d=0.35','-f','null','-'],capture_output=True,text=True).stderr
ss=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',o)];se=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',o)]
if len(se)<len(ss):se.append(len(a)/sr)
cuts=[]
for s,e in zip(ss,se):
    d=e-s
    if s<.01:cuts.append((0,e-.12));continue
    if e>len(a)/sr-.1 or s>125:cuts.append((s+.42,len(a)/sr));continue
    k=next((v for a,v in ((27.87,1.35),(52.25,1.75),(103.04,1.29),(100.88,.92),(44.31,.75),(120.15,.8)) if abs(a-s)<.05),.56 if d>1.1 else .46)
    if d>k+.03:m=(s+e)/2+.03;h=(d-k)/2;cuts.append((m-h,m+h))
keep=[];p=0
for s,e in cuts:
    if s>p:keep.append((p,s))
    p=e
if p<len(a)/sr:keep.append((p,len(a)/sr))
out=np.zeros(0);n=int(.012*sr)
for s,e in keep:
    x=a[int(s*sr):int(e*sr)].copy()
    if len(out):f=np.linspace(0,1,n);out[-n:]=out[-n:]*(1-f)+x[:n]*f;x=x[n:]
    else:x[:n]*=np.linspace(0,1,n)
    out=np.concatenate([out,x])
out[-n:]*=np.linspace(1,0,n)
def wr(f,x,r):w=wave.open(f,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(r);w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes())
wr('v1.wav',out,sr);print(len(out)/sr,cuts)
