# إنترنت في البيت، نسخة المدينة — the Internet episode, directed like the CPU-cooler Short

Same recording and script as [`internet-short`](../internet-short), rebuilt with the directing of [`cpu-ice-short`](../cpu-ice-short): everything happens in the motherboard city. Two machine towers instead of phones, tiny workers hauling a copper cable, 4,950 cables over the city, a switch station lowered by the crane, a film that blocks the only track, a blade that cuts the meme, router towers throwing crates between two cities, and the sea floor on the way to America. The billboard keeps showing where the meme is (SENDING, NO NETWORK, 42 / 42, DELIVERED). 1080×1920, 30 fps, 2775 frames.

What the numbers mean:

- 100 machines, a cable for each pair: 100 × 99 ÷ 2 = 4,950. The scene really draws all 4,950.
- A 3 MB picture in 1,460-byte pieces is about 2,055 packets, said and shown as 2,000. The picture on screen is cut into 42 so the pieces stay readable.
- Light in glass travels at about 200,000 km/s, two thirds of its speed in vacuum.
- The fibre's core is about 9 µm; the hair is drawn at 70 µm (hair varies, roughly 50–100 µm). The glass around the core is 125 µm.
- `192.168.1.x` are ordinary private addresses, used while everybody is on one network. Once the friend moves, the crates carry `203.0.113.7`, from the range reserved for documentation, because a private address is not routed between networks.
- «مش قمر صناعي» is about the usual path: undersea cables carry nearly all traffic between continents.
- Simplified: a home switch really forwards by MAC address (learned with ARP), and TCP confirms bytes received, not each piece one by one.

Not in the repo: the voice recording, the video, and the fonts. Put `29LT-Bukra-Bold.ttf` (licensed) and `Montserrat-Variable.ttf` in this folder, then `npm i`. The steps (voice, captions, sound, frames, encode) are the ones in `internet-short/README.md`; `vo.json` is already here.

In `scene.js`, the episode starts at `A NETWORK FROM ONE CABLE, IN THE BOARD CITY`: `K3` holds the camera keys, `billAt` the billboard, `wk` draws a worker, `state2` the events, `hud2` the labels.
