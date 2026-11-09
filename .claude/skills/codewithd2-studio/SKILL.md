---
name: codewithd2-studio
description: Make CodewithD2 YouTube videos as code with the Remotion + React Three Fiber studio in studio/. Use when the user wants a video, short, scene, character, camera move, storyboard, explainer animation or channel visual for CodewithD2, or asks to continue planning scenes, characters or episodes.
---

# CodewithD2 Studio

The channel's videos are made **as code**. Scenes, characters, camera moves and captions are React components. Remotion renders them to MP4. Everything lives in `studio/`.

The user writes in Egyptian Arabic. Reply in Egyptian Arabic. All on-screen text is Arabic (RTL) unless it is a technical term.

## Channel direction (agreed with the user)

- **Content:** programming and computer-science explainers for an Arabic audience.
- **Style goal:** spirit of OverSimplified / Simple History (simple expressive characters, humor, story), but in **3D with cel shading, ink outlines and cinematic camera moves**.
- **Originality:** never copy another channel's characters, art or look. Design our own and take only the general spirit.
- **Content ideas discussed:**
  1. Abstract concepts as characters and stories: CPU as a factory worker, RAM as his desk, Disk as the far-away warehouse, API as a waiter, Bug as a villain, Recursion as a character sending copies of itself.
  2. Tech history in a story/comedy style: the browser wars, how Python started, Apple vs Microsoft, famous expensive bugs.
  3. A recurring mascot as the channel's face. There are two candidates so far: the robot **D2** (`Mascot.tsx`) and the cartoon **programmer** in the purple hoodie (`Character.tsx`).
- **Production levels:**
  - Level 1: explainer plus a mascot cameo (weekly).
  - Level 2: concepts as characters plus diagrams.
  - Level 3: full story episode (monthly).
- **Still open:** final mascot, channel logo, target audience level, long-form vs Shorts focus, voice (own voice vs TTS). Ask the user about these instead of deciding them.

## Second channel: Egyptian history (planned)

The same studio serves a second channel about the history of Egypt. Proposed structure: `shared/` (engine), `code/` and `history/`. The same `Character` gets era costumes through the `Look` type.

- **Eras:** Ancient Egypt, Ptolemaic/Roman, medieval (Fatimid Cairo, Saladin, Shajar al-Durr, Ain Jalut), Ottoman/French campaign, modern (Muhammad Ali, Suez Canal, 1919).
- **Start** with ancient and medieval history. Post-1952 history is politically sensitive, so leave it for later.
- **Rules:**
  - Verify every fact against real sources and list the sources in the description.
  - Never depict prophets or companions. Tell those parts through the narrator or symbols.
  - Laugh at situations, never at the civilization or its people.
- **Proposed first episode:** "مين بنى الأهرامات؟" (myth-busting the slaves/aliens claims).
- **Key reusable asset to build:** a 3D map of Egypt (Nile, Delta) with camera fly-overs.
- **Still open:** channel name (ideas: "حكاية مصر", "مصر ببساطة", "تاريخنا بالبلدي"), tone (comedy vs serious), Egyptian dialect vs simple Fusha, narrator (own voice or a mascot such as a witty ancient scribe).

## Stack

| Piece | Role |
|---|---|
| Remotion 4 (`remotion`, `@remotion/cli`) | timeline, composition, render to MP4 |
| `@remotion/three` + `@react-three/fiber` + `three` | 3D scenes inside `<ThreeCanvas>` |
| SVG / HTML in Remotion | 2D diagrams, captions, speech bubbles |
| `@fontsource/cairo` | Arabic font (import the CSS weights in the scene file) |

Manim was considered and set aside. Use it only if heavy math animation is ever needed.

## Files

- `src/theme.ts`: channel colors and font. Change identity here only.
- `src/Root.tsx`: registers every composition. Each video is a `<Composition id=... durationInFrames fps={30} 1920x1080>`.
- `src/Mascot.tsx`: robot D2 built from primitives (wave, blink, antenna pulse).
- `src/Demo.tsx`: 5s intro. D2 plus orbit camera plus title card.
- `src/VirtualMemory.tsx`: 10s 2D explainer. The `MAPPINGS` table drives the arrows and RAM frames. MMU, swap to disk, captions.
- `src/toon.tsx`: `useToonRamp()` (3-step cel ramp), `<Part>` (toon mesh plus inverted-hull black outline) and `<BlobShadow>`.
- `src/Character.tsx`: cartoon programmer driven by a `Pose` object. Fields: rotY, jump, headTilt, headTurn, armL/armR/armRSwing, browL/browR/browLY/browRY, eyeScale, blink, mouth (smile | flat | o | grin), breathe.
- `Character` takes `look={...}` (type `Look`: skin, body, pants, hair, shoe, optional kilt/headband/pocket). `PROGRAMMER` is the default look. `armFwd` in `Pose` reaches both arms forward for pulling or pushing.
- `src/EgyptShort.tsx`: 10s 9:16 Short (1080x1920), "مين بنى الأهرامات؟".
  - Aerial dive over Giza into the hook text.
  - The worker in a kilt says "فضائيين؟! لا يا حبيبي".
  - He hauls a block on a sled with a side tracking shot and a fact card.
  - Crane-up reveal of the pyramid plus a CTA.
- `src/motion.tsx`: the 2D motion-graphics kit.
  - `SceneOut`: exit blur/zoom transition.
  - `Slam`: kinetic word with spring.
  - `Letters`: per-letter pop.
  - `DrawPath`: SVG self-drawing icon strokes plus fill.
  - `MotionBg`: drifting dots and color blobs.
  - `CodeEditor`: typed code with syntax colors, cursor and line highlight.
- `src/FastApiShort.tsx`: 15s 9:16 motion Short.
  - Hook (API + lightning flash), then the FastAPI title.
  - 3 feature cards with animated icons (speedometer, shield check, docs).
  - 7-line endpoint typing, then a GET request travels to the server and a 200 OK JSON card appears.
  - Kinetic outro plus CTA.
  - Each scene is a `<Sequence>` with timings in `SCENES`.
- `src/icons.tsx`: flat SVG icons: ATM (tap ripple, bills), Phone, DB (cylinder with label), Lock (open anim), Hourglass, Check (ok/fail), Atom, ServiceBox.
- `src/RaceConditionShort.tsx`: about 2 min 9:16 Short from the user's Race Condition script, with 9 scenes.
  - Scenes: hook ATM+phone balance to -1000, if-enough, traffic and title, step-by-step lanes, the gap, FOR UPDATE lock queue, atomic UPDATE + rows affected, impossible + Optimistic teaser, microservices question + like/subscribe.
  - Timed to an estimated voice-over pace. When the user sends the real recording, re-time it by editing the `SCENES` start/length table.
  - The user wants the on-screen channel name written "Code With D" in CTAs.
- `src/CartoonScene.tsx`: 10s story (greet, confused, whip-pan to error, shock jump, shrug).
  - `camera(frame)` keyframes position and target, plus an impact shake.
  - `pose(frame)` keyframes the acting.
  - `Bubbles` projects the head's 3D position to the screen so speech bubbles follow the character.

## How to build a new scene

1. **Storyboard first.** List the beats with frame ranges (30fps) and show the user before coding when the request is open-ended.
2. **Keyframe everything with pure functions of `frame`.** Use `kf(frame, [[f, v], ...])` / `kf3` (interpolate plus clamp plus easing). Camera and pose must be deterministic, because Remotion renders frames in parallel. No `useFrame`, no `Math.random()` without a seed.
3. **Characters:** reuse `Character` with a new `pose()` timeline. Add new expressions by adding Pose fields or mouth shapes, not new characters per scene. For new characters, compose `Part` primitives (sphere, capsule, box) with the toon ramp and outline.
4. **2D explainers:** an SVG layer in an `AbsoluteFill`. Drive the content from a data table (like `MAPPINGS`) so the story is editable without touching the layout.
5. **Captions and bubbles:** HTML overlay with `direction: "rtl"`, Cairo font. Keep mixed Arabic and Latin lines readable. Put `direction: "rtl"` on the Arabic text element, not on a flex container, because that flips the alignment.
6. Register the composition in `Root.tsx`, run `npx tsc`, then check stills before the full render.

## Rendering (cloud container, no GPU)

Use the pre-installed headless shell and SwiftShader GL:

```bash
cd studio
B=$(ls /opt/pw-browsers/chromium_headless_shell-*/*/chrome-headless-shell | head -1)
npx remotion still src/index.ts <Id> /path/still.png --frame=120 --browser-executable=$B --gl=swangle --scale=0.5
npx remotion render src/index.ts <Id> out/<name>.mp4 --browser-executable=$B --gl=swangle --concurrency=4
```

- **Always check stills first.** Render 4-6 key frames at `--scale=0.5`, tile them with ffmpeg `xstack`/`tile`, and look at them before the full render.
- **Timing:** 2D/light 3D takes about 1-2 min per 5-10s. The full cel-shaded set with outlines took about 25 min for 10s on 4 CPU cores. Run long renders in the background, with `--concurrency=4`.
- **Delivery:** send the finished MP4 to the user with SendUserFile (`display: render`). `out/` is git-ignored.

## Shorts (9:16)

- Use a composition at 1080x1920 with FOV around 55.
- Put a hook in big outlined text in the first second.
- Keep all text between about y=250 and y=1490. The bottom ~430px and the right edge sit under the YouTube UI.
- An outdoor scene needs a blue sky gradient plus a stronger key light and a lower hemisphere light. Otherwise the sand, pyramids and sky blend together.

## Motion graphics (2D)

- Pure 2D needs no `--gl` flag and renders fast: the 15s Short took about 30s on 4 cores. Prefer it for explainers.
- Arabic mixed with code: wrap code or English fragments in `<bdi>` inside RTL text, or the bidi order scrambles.
- For phone readability, code in a 980px-wide editor should be at least 36px.
- Draw icons as small inline SVGs with `DrawPath`. Don't reuse real product logos (for example the FastAPI logo); draw our own.

## Working with user scripts

- The user writes voice-over scripts and wants to discuss and approve every scene before you build.
- Propose a scene list mapped to script paragraphs, and ask about voice, length, style and captions.
- On-screen text is keywords only; full captions come after recording.
- Turn ligatures off in code (`fontVariantLigatures: "none"`) so `>=` stays readable for beginners.
- In `Letters`, a space must be a non-breaking space or flex collapses it.
- In an SVG `foreignObject` flex box, wrap multi-line labels in one `<div>`.

## Lessons learned

- **Z-fighting:** two surfaces at the same height flicker (the floor disc vs the cylinder top). Offset one by about 0.01.
- **Diorama size:** make the floor and back wall much bigger than the camera path needs, so wide or orbit shots never show the edge.
- **Rim light:** a coloured rim light tints skin. Keep it at 0.5 or below.
- **Shout text** ("!!!") must be offset to the side of the head, not above it, in close-ups.
- **Arabic fonts:** the system has no good Arabic font. Always import `@fontsource/cairo`.
- **Pacing:** 10s with no voice-over feels rushed. Real episodes will be voice-led (60-90s per concept), with animation timed to the audio.

## Ideas not built yet

- Lip sync from a voice track.
- A second character for dialogue.
- A walk cycle.
- A Page Fault scene for the virtual memory episode.
- Scripted YouTube upload: YouTube Data API v3 plus OAuth refresh token plus GitHub Actions, discussed earlier. Note that unverified API projects upload private-only until Google's audit.
