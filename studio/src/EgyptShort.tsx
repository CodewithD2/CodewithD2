import "@fontsource/cairo/700.css";
import "@fontsource/cairo/900.css";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import * as THREE from "three";
import { Character, Look, Pose } from "./Character";
import { Part, BlobShadow, useToonRamp } from "./toon";
import { theme } from "./theme";

// 10s YouTube Short (1080x1920): "Who built the pyramids?"
//   0-75    hook: aerial dive toward Giza + big question
//   75-140  worker, annoyed: "aliens?! no way"
//   140-225 worker hauls a block on a sled, side tracking shot + fact card
//   225-300 crane up revealing the pyramid, proud worker + CTA

const FOV = 55;
type V3 = [number, number, number];

const kf = (frame: number, keys: [number, number][], easing = Easing.inOut(Easing.cubic)) =>
  interpolate(
    frame,
    keys.map((k) => k[0]),
    keys.map((k) => k[1]),
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing },
  );
const kf3 = (frame: number, keys: [number, V3][]): V3 =>
  [0, 1, 2].map((i) => kf(frame, keys.map(([f, v]) => [f, v[i]]))) as V3;

const WORKER: Look = {
  skin: "#c98a5a",
  body: "#c98a5a",
  pants: "#c98a5a",
  hair: "#1a1210",
  shoe: "#8a5a32",
  kilt: "#f4efe2",
  headband: "#f4efe2",
};

// The worker walks left while hauling.
const workerX = (f: number) => kf(f, [[140, 0], [225, -2.6]], Easing.linear);

const camera = (f: number) => {
  const wx = workerX(f);
  const pos = kf3(f, [
    [0, [2, 16, 24]],
    [70, [1.4, 2.0, 4.6]],
    [138, [1.2, 1.9, 4.2]],
    [150, [4.4, 1.7, 4.6]],
    [300, [4.4, 1.7, 4.6]],
  ]);
  const target = kf3(f, [
    [0, [0, 3, -14]],
    [70, [0, 1.5, 0]],
    [138, [0, 1.55, 0]],
    [150, [-0.7, 1.35, 0]],
    [300, [-0.7, 1.35, 0]],
  ]);
  // Track the worker during the haul.
  const track = kf(f, [[140, 0], [150, 1]]);
  pos[0] += wx * track;
  target[0] += wx * track;
  // Final crane: rise and pull back to reveal the pyramid behind him.
  const crane = kf(f, [[228, 0], [290, 1]]);
  const craneFrom = { pos: [...pos] as V3, target: [...target] as V3 };
  const craneTo = { pos: [wx + 1.5, 4.2, 9.5] as V3, target: [wx * 0.5, 3.2, -10] as V3 };
  for (let i = 0; i < 3; i++) {
    pos[i] = craneFrom.pos[i] + (craneTo.pos[i] - craneFrom.pos[i]) * crane;
    target[i] = craneFrom.target[i] + (craneTo.target[i] - craneFrom.target[i]) * crane;
  }
  return { pos, target };
};

const pose = (f: number): Pose => {
  const hauling = f >= 140 && f < 228;
  const step = hauling ? Math.sin(f / 3) : 0;
  const blink = [40, 120, 200, 262].some((b) => f >= b && f < b + 4) ? 0 : 1;
  return {
    rotY: kf(f, [[0, 0.1], [138, 0.1], [148, -1.05], [226, -1.05], [240, 0.2]]),
    jump: hauling ? Math.abs(step) * 0.05 : f >= 236 && f < 252 ? Math.sin(((f - 236) / 16) * Math.PI) * 0.25 : 0,
    headTilt: kf(f, [[75, 0], [90, -0.18], [135, -0.18], [145, 0.1], [226, 0.1], [240, 0.15]]),
    headTurn: kf(f, [[140, 0], [150, 0.7], [224, 0.7], [236, 0]]),
    armL: kf(f, [[228, 0], [238, 2.3], [300, 2.3]]),
    armR: kf(f, [[75, 0], [86, 1.0], [132, 1.0], [140, 0], [228, 0], [238, 2.3], [300, 2.3]]),
    armRSwing: f >= 86 && f < 132 ? Math.sin((f - 86) / 2.5) * 0.15 : 0,
    armFwd: kf(f, [[140, 0], [148, 1.3], [224, 1.3], [232, 0]]),
    browL: kf(f, [[0, 0], [75, 0], [86, -0.35], [135, -0.35], [145, -0.15], [226, -0.15], [236, -0.1]]),
    browR: kf(f, [[0, 0], [75, 0], [86, -0.35], [135, -0.35], [145, -0.15], [226, -0.15], [236, -0.1]]),
    browLY: kf(f, [[75, 0], [86, -0.04], [135, -0.04], [236, 0.05]]),
    browRY: kf(f, [[75, 0], [86, -0.04], [135, -0.04], [236, 0.05]]),
    eyeScale: 1,
    blink,
    mouth: f < 75 ? "smile" : f < 140 ? "o" : f < 228 ? "flat" : "grin",
    breathe: f / 60,
  };
};

const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const cam = useThree((s) => s.camera);
  const { pos, target } = camera(frame);
  useEffect(() => {
    cam.position.set(...pos);
    cam.lookAt(...target);
  }, [cam, pos, target]);
  return null;
};

// Square pyramid: a 4-sided cone rotated so a face points at the viewer.
const Pyramid: React.FC<{ ramp: THREE.Texture; at: V3; r: number }> = ({ ramp, at, r }) => {
  const h = r * Math.SQRT2 * 0.64;
  return (
    <Part
      ramp={ramp}
      color="#d9a356"
      position={[at[0], h / 2, at[2]]}
      rotation={[0, Math.PI / 4, 0]}
      outline={1.01}
      geo={() => <coneGeometry args={[r, h, 4, 1]} />}
    />
  );
};

const Block: React.FC<{ ramp: THREE.Texture; x: number }> = ({ ramp, x }) => (
  <group position={[x - 1.7, 0, 0]}>
    <BlobShadow position={[0, 0.005, 0]} size={0.8} opacity={0.25} />
    {/* Sled runners */}
    {[-0.3, 0.3].map((z) => (
      <Part key={z} ramp={ramp} color="#8a5a32" position={[0, 0.06, z]} geo={() => <boxGeometry args={[1.5, 0.1, 0.1]} />} outline={1.04} />
    ))}
    <Part ramp={ramp} color="#d9c9a3" position={[0, 0.55, 0]} geo={() => <boxGeometry args={[1.2, 0.85, 0.85]} />} outline={1.03} />
  </group>
);

const Rope: React.FC<{ x: number }> = ({ x }) => {
  // From the sled front to the worker's hands.
  const a = new THREE.Vector3(x - 1.05, 0.25, 0);
  const b = new THREE.Vector3(x - 0.25, 1.0, 0.0);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const len = a.distanceTo(b);
  const dir = b.clone().sub(a).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  return (
    <mesh position={mid} quaternion={q}>
      <cylinderGeometry args={[0.025, 0.025, len, 8]} />
      <meshBasicMaterial color="#5a3a1e" />
    </mesh>
  );
};

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const ramp = useToonRamp();
  const wx = workerX(frame);
  const hauling = frame >= 140;
  return (
    <>
      <CameraRig />
      <hemisphereLight args={["#fff1d6", "#8a5a30", 0.7]} />
      <directionalLight position={[-6, 8, 4]} intensity={3.0} color="#fff4e0" />
      <directionalLight position={[5, 3, -5]} intensity={0.4} color="#ffb070" />
      {/* Desert */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[80, 64]} />
        <meshToonMaterial color="#e8c483" gradientMap={ramp} />
      </mesh>
      {/* Dunes */}
      {(
        [
          [-22, -40, 10],
          [18, -45, 12],
          [-35, -10, 8],
          [30, -15, 9],
        ] as const
      ).map(([x, z, r], i) => (
        <mesh key={i} position={[x, -r * 0.7, z]} scale={[1.6, 1, 1]}>
          <sphereGeometry args={[r, 24, 16]} />
          <meshToonMaterial color="#d9ae68" gradientMap={ramp} />
        </mesh>
      ))}
      {/* Sun */}
      <mesh position={[-10, 22, -60]}>
        <sphereGeometry args={[3, 24, 16]} />
        <meshBasicMaterial color="#ffe14d" />
      </mesh>
      {/* Giza */}
      <Pyramid ramp={ramp} at={[0, 0, -14]} r={7} />
      <Pyramid ramp={ramp} at={[-10, 0, -22]} r={5.5} />
      <Pyramid ramp={ramp} at={[9, 0, -24]} r={3.8} />
      {/* Rocks */}
      {(
        [
          [2.2, -1.5, 0.3],
          [-3.5, 1.2, 0.25],
          [-5.5, -2, 0.4],
        ] as const
      ).map(([x, z, r], i) => (
        <Part key={i} ramp={ramp} color="#c9a46a" position={[x, r * 0.5, z]} scale={[1.3, 0.8, 1]} geo={() => <dodecahedronGeometry args={[r]} />} outline={1.05} />
      ))}
      {hauling && <Block ramp={ramp} x={wx} />}
      {hauling && frame < 228 && <Rope x={wx} />}
      <Character pose={pose(frame)} ramp={ramp} look={WORKER} position={[wx, 0, 0]} />
    </>
  );
};

const project = (frame: number, point: V3, w: number, h: number) => {
  const { pos, target } = camera(frame);
  const c = new THREE.PerspectiveCamera(FOV, w / h, 0.1, 200);
  c.position.set(...pos);
  c.lookAt(...target);
  c.updateMatrixWorld();
  const v = new THREE.Vector3(...point).project(c);
  return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h };
};

const popIn = (frame: number, from: number, to: number) => {
  const a = interpolate(frame, [from, from + 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(2.2)),
  });
  const b = to >= 300 ? 1 : interpolate(frame, [to - 6, to], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return a * b;
};

const BUBBLES = [
  { from: 80, to: 140, text: "فضائيين؟! لا يا حبيبي" },
  { from: 240, to: 300, text: "إحنا اللي بنيناه!" },
];

const Overlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const bubble = BUBBLES.find((b) => frame >= b.from && frame < b.to);
  const head = project(frame, [workerX(frame), 2.45, 0], width, height);

  const hook = popIn(frame, 4, 78);
  const fact1 = popIn(frame, 152, 228);
  const fact2 = popIn(frame, 176, 228);
  const cta = popIn(frame, 252, 300);

  const outlineText = "0 0 0 #000, 4px 4px 0 #141020, -4px -4px 0 #141020, 4px -4px 0 #141020, -4px 4px 0 #141020, 0 10px 0 #141020";

  return (
    <AbsoluteFill style={{ fontFamily: theme.font, direction: "rtl" }}>
      {/* Hook */}
      <div
        style={{
          position: "absolute",
          top: 300,
          width: "100%",
          textAlign: "center",
          fontSize: 120,
          fontWeight: 900,
          lineHeight: 1.15,
          color: "#ffd84a",
          textShadow: outlineText,
          transform: `scale(${hook})`,
        }}
      >
        مين بنى
        <br />
        <span style={{ color: "#fff" }}>الأهرامات؟</span>
      </div>

      {/* Fact card */}
      <div style={{ position: "absolute", top: 260, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
        <div
          style={{
            transform: `scale(${fact1})`,
            background: "#141020",
            color: "#fff",
            padding: "18px 44px",
            borderRadius: 28,
            fontSize: 64,
            fontWeight: 900,
            border: "6px solid #ffd84a",
          }}
        >
          حوالي <span style={{ color: "#ffd84a" }}>20 ألف</span> عامل مصري
        </div>
        <div
          style={{
            transform: `scale(${fact2})`,
            background: "#fff",
            color: "#141020",
            padding: "14px 36px",
            borderRadius: 24,
            fontSize: 50,
            fontWeight: 700,
            border: "5px solid #141020",
          }}
        >
          مش عبيد.. عمال بياخدوا أجر وأكل
        </div>
      </div>

      {/* Speech bubble that follows the worker's head */}
      {bubble && (
        <div
          style={{
            position: "absolute",
            left: Math.min(Math.max(head.x - 120, 40), width - 700),
            top: Math.max(head.y - 190, 180),
            transform: `scale(${popIn(frame, bubble.from, bubble.to)})`,
            transformOrigin: "30% 100%",
            background: "#fff",
            color: "#141020",
            border: "6px solid #141020",
            borderRadius: 44,
            padding: "16px 40px",
            fontSize: 62,
            fontWeight: 900,
            whiteSpace: "nowrap",
            boxShadow: "0 10px 0 rgba(0,0,0,0.25)",
          }}
        >
          {bubble.text}
        </div>
      )}

      {/* CTA, kept above the Shorts UI safe zone */}
      <div
        style={{
          position: "absolute",
          top: 300,
          width: "100%",
          display: "flex",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            transform: `scale(${cta})`,
            background: "#e0322f",
            color: "#fff",
            padding: "18px 48px",
            borderRadius: 999,
            fontSize: 56,
            fontWeight: 900,
            boxShadow: "0 10px 0 #141020",
          }}
        >
          تابعنا علشان الجزء الجاي
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const EgyptShort: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #3f9be0 0%, #8fd0f2 38%, #ffe2ae 58%)" }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: FOV, near: 0.1, far: 200 }}>
        <Stage />
      </ThreeCanvas>
      <Overlay />
    </AbsoluteFill>
  );
};
