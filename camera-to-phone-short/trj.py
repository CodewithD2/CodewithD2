import sys,json,wave,numpy as np
from faster_whisper import WhisperModel
w=wave.open("a16.wav");a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768;D=len(a)/16000
P=open('script.txt').read()
m=WhisperModel("small",device="cpu",compute_type="int8",cpu_threads=1);k=int(sys.argv[1]);S=[D*j/4 for j in range(5)]
import os
s,e=max(0,S[k]-.5),min(D,S[k+1]+.5)
g,_=m.transcribe(a[int(s*16000):int(e*16000)],language="ar",beam_size=4,word_timestamps=True,condition_on_previous_text=False,initial_prompt=P)
json.dump([[q.start+s,q.end+s,q.word.strip()] for x in g for q in x.words],open(f'w{k}.json','w'),ensure_ascii=False)
