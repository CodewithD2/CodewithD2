import asyncio, edge_tts, json, os, subprocess, numpy as np, wave
import edge_tts.network as N; N.SSL_CTX.load_verify_locations("/root/.ccr/ca-bundle.crt")
L=["لو حطيت مكعب تلج على البروسيسور","وشغلت أتقل رندر عندك","كده تبقى بردته ببلاش!","بس المشكلة إن التلجة تسيح في نص دقيقة","والمية تنزل على البوردة","وتعمل ماس","والجهاز يموت!","طيب"]
async def one(i,t):
    if os.path.exists(f"l{i}.json"): return
    for k in range(6):
        W=[];a=b""
        try:
          async with asyncio.timeout(40):
            async for x in edge_tts.Communicate(t,"ar-EG-ShakirNeural",boundary="WordBoundary").stream():
                if x["type"]=="audio": a+=x["data"]
                elif x["type"]=="WordBoundary": W.append([x["offset"]/1e7,x["duration"]/1e7,x["text"]])
          open(f"l{i}.mp3","wb").write(a); json.dump(W,open(f"l{i}.json","w"),ensure_ascii=False); return
        except (Exception,asyncio.TimeoutError) as e: print(i,k,type(e).__name__); await asyncio.sleep(1)
async def m():
    q=asyncio.Semaphore(2)
    async def g(i,t):
        async with q: await one(i,t); print("done",i,os.path.exists(f"l{i}.json"),flush=True)
    await asyncio.gather(*[g(i,t) for i,t in enumerate(L)])
asyncio.run(m())
GAP=[.06,.1,.2,.04,.06,.1,.45,0]; sr=48000; out=[];pos=0.05;W=[];S=[];out=np.zeros(sr*20)
for i in range(len(L)):
    subprocess.run(["ffmpeg","-v","error","-y","-i",f"l{i}.mp3","-af","atempo=1.2","-ar",str(sr),"-ac","1",f"l{i}.wav"],check=True)
    w=wave.open(f"l{i}.wav"); a=np.frombuffer(w.readframes(w.getnframes()),np.int16)/32768
    e=np.where(np.abs(a)>.012)[0]; s0=max(0,e[0]-600); a=a[s0:e[-1]+2400]
    p=int(pos*sr); out[p:p+len(a)]+=a
    for o,d,t in json.load(open(f"l{i}.json")): W.append([round(pos+o/1.2-s0/sr,3),round(d/1.2,3),t])
    S.append([round(pos,2),round(pos+len(a)/sr,2)]); pos+=len(a)/sr+GAP[i]
out=out[:int((pos+.1)*sr)]
w=wave.open("vo.wav","wb"); w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((out/np.abs(out).max()*.95*32767).astype(np.int16).tobytes())
json.dump(W,open("vo.json","w"),ensure_ascii=False); print(S,pos); [print(*x) for x in W]
