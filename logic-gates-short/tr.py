from faster_whisper import WhisperModel
import numpy as np, wave, json
w=wave.open("g/a16.wav"); a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)/32768
m=WhisperModel("small",device="cpu",compute_type="int8",cpu_threads=4)
s,i=m.transcribe(a,language="ar",beam_size=3,word_timestamps=True,condition_on_previous_text=False)
W=[]
for x in s:
    print(f"{x.start:.2f}-{x.end:.2f} {x.text}",flush=True); W+=[[round(q.start,3),round(q.end,3),q.word.strip()] for q in x.words]
json.dump(W,open("g/wh.json","w"),ensure_ascii=False); print(len(W))
