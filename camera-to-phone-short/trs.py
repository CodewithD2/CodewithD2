import sys,wave,numpy as np
from faster_whisper import WhisperModel
w=wave.open("a16.wav");a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
m=WhisperModel(__import__("os").environ.get("M","small"),device="cpu",compute_type="int8",cpu_threads=2)
for p in sys.argv[1:]:
    s,e=map(float,p.split('-'));g,_=m.transcribe(a[int(s*16000):int(e*16000)],language="ar",beam_size=3,word_timestamps=True,condition_on_previous_text=False)
    print(p,*[f"{q.start+s:.2f}{q.word.strip()}" for x in g for q in x.words])
