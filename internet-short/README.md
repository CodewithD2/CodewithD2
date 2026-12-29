# إنترنت في البيت — building the Internet from one cable, 92 s Short

You want to send a friend one meme and there is no network anywhere, so you build it. Each naive idea breaks and the next one fixes it: one cable between two phones, a cable for every pair (100 friends need 4,950), one box in the middle (switch), an address for each device (IP), small numbered pieces so nobody blocks the wire (packets), boxes at the crossroads between networks (routers), a reply for every piece and a resend for the lost one (TCP), and glass on the sea floor for the friend who moved to America. The word «الإنترنت» only appears near the end. Cel-shaded Three.js scene rendered frame by frame (1080×1920, 30 fps, 2775 frames). The cat meme and all the characters are original drawings.

What the numbers mean:

- 100 devices, a cable for each pair: 100 × 99 ÷ 2 = 4,950. The scene really draws all 4,950.
- A 3 MB picture in 1,460-byte pieces is about 2,055 packets, said and shown as 2,000. The picture on screen is cut into 42 so the pieces stay readable.
- Light in glass travels at about 200,000 km/s, two thirds of its speed in vacuum.
- The fibre's core is about 9 µm; the hair is drawn at 70 µm (hair varies, roughly 50–100 µm). The glass around the core is 125 µm, which is why it looks wider than the hair.
- `192.168.1.x` are ordinary private addresses; `203.0.113.7` is from the range reserved for documentation.
- «مش قمر صناعي» is about the usual path: undersea cables carry nearly all traffic between continents, satellites a small share.
- Simplified: a home switch really forwards by MAC address (learned with ARP), and the reply in TCP confirms bytes received, not each piece one by one.

Not in the repo: the voice recording, the video, and the fonts. Put `29LT-Bukra-Bold.ttf` (licensed) and `Montserrat-Variable.ttf` in this folder, then `npm i`.

1. Voice: save `v0.wav` (48 kHz mono) and `a16.wav` (16 kHz mono); `vc.wav` is `v0.wav` through `acompressor=threshold=-22dB:ratio=3:attack=6:release=120,alimiter=limit=0.95`.
2. `python3 tr.py` writes `wh.json`; `python3 align.py` writes the caption timings (`vo.json`, already here, with eleven onsets corrected by hand).
3. `python3 snd.py` makes `mix.wav`; then `ffmpeg -i mix.wav -af "loudnorm=I=-14:TP=-3:LRA=7,alimiter=limit=0.7:level=false" -ar 48000 final.wav`.
4. `python3 -m http.server 8127`, then `node rng.cjs fr 0 1 0-2774` for all frames (`fr k n a-b` splits them over n processes; existing frames are skipped), or `node render.cjs t st 1.6 58` for stills at given seconds.
5. `ffmpeg -framerate 30 -i fr/%04d.jpg -i final.wav -c:v libx264 -crf 23 -pix_fmt yuv420p -c:a aac -b:a 320k -t 92.5 out.mp4`

In `scene.js`, the episode starts at `A NETWORK FROM ONE CABLE`: `K3` holds the camera keys, `phone` / `hub` / `router` / `pkt` build the characters, `memeT` draws the meme, `state2` the events, `hud2` the labels.
