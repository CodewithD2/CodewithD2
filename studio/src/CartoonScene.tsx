import "@fontsource/cairo/700.css";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import * as THREE from "three";
import { Character, Pose } from "./Character";
import { Part, BlobShadow, useToonRamp } from "./toon";
import { theme } from "./theme";

// 10s cartoon demo (300 frames): greet -> confused -> error whip-pan -> shock -> shrug.

const FOV = 35;
type V3 = [number, number, number];

// Keyframe helper: interpolate a number through (frame, value) pairs with easing.
const kf = (frame: number, keys: [number, number][], easing = Easing.inOut(Easing.cubic)) =>
  interpolate(
    frame,
    keys.map((k) => k[0]),
    keys.map((k) => k[1]),
    { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing },
  );

const kf3 = (frame: number, keys: [number, V3][], easing?: (t: number) => number): V3 =>
  [0, 1, 2].map((i) => kf(frame, keys.map(([f, v]) => [f, v[i]]), easing)) as V3;

// Camera path. Whip pans are short keys (180->188, 214->222).
const camera = (frame: number) => {
  const pos = kf3(frame, [
    [0, [5.2, 2.4, 7.2]],
    [85, [2.6, 2.0, 5.6]],
    [170, [0.9, 1.95, 3.0]],
    [180, [0.9, 1.95, 3.0]],
    [188, [2.9, 1.7, 2.6]],
    [214, [2.7, 1.65, 2.3]],
    [222, [0.7, 1.9, 3.2]],
    [244, [0.7, 1.9, 3.4]],
    [300, [-3.6, 2.6, 6.4]],
  ]);
  const target = kf3(frame, [
    [0, [0.7, 1.1, 0]],
    [85, [0.4, 1.3, 0]],
    [170, [0.1, 1.65, 0]],
    [180, [0.1, 1.65, 0]],
    [188, [1.75, 1.25, -0.45]],
    [214, [1.75, 1.25, -0.45]],
    [222, [0.05, 1.75, 0]],
    [244, [0.05, 1.7, 0]],
    [300, [0.6, 1.2, 0]],
  ]);
  // Impact shake right after the whip back.
  const shake = frame >= 222 && frame < 236 ? (236 - frame) / 14 : 0;
  pos[0] += Math.sin(frame * 2.3) * 0.05 * shake;
  pos[1] += Math.cos(frame * 3.1) * 0.05 * shake;
  return { pos, target };
};

const pose = (f: number): Pose => {
  const wave = f > 22 && f < 78 ? Math.sin((f - 22) / 3.2) * 0.35 : 0;
  const jump = f >= 222 && f < 240 ? Math.sin(((f - 222) / 18) * Math.PI) * 0.35 : 0;
  const blink = [12, 70, 150, 270].some((b) => f >= b && f < b + 4) ? 0 : 1;
  return {
    rotY: kf(f, [[0, 0.25], [88, 0.25], [105, 0.75], [170, 0.75], [222, 0.3], [250, 0.15]]),
    headTurn: kf(f, [[88, 0], [110, 0.25], [160, 0.15], [175, -0.35], [222, -0.1]]),
    headTilt: kf(f, [[0, 0], [30, 0.12], [80, 0], [120, -0.15], [170, -0.15], [222, 0], [250, 0.22]]),
    jump,
    armL: kf(f, [[0, 0], [222, 0], [228, 2.2], [242, 2.2], [254, 0.95], [300, 0.95]]),
    armR: kf(f, [[0, 0], [16, 2.5], [78, 2.5], [90, 0.1], [222, 0.1], [228, 2.2], [242, 2.2], [254, 0.95], [300, 0.95]]),
    armRSwing: wave,
    browL: kf(f, [[0, 0], [20, -0.1], [90, -0.1], [105, -0.25], [170, -0.25], [222, 0.25], [244, 0.25], [254, 0.35]]),
    browR: kf(f, [[0, 0], [20, -0.1], [90, -0.1], [105, 0.25], [170, 0.25], [222, 0.25], [244, 0.25], [254, 0.35]]),
    browLY: kf(f, [[0, 0], [20, 0.06], [90, 0.06], [105, -0.03], [170, -0.03], [222, 0.12], [244, 0.12], [254, 0.03]]),
    browRY: kf(f, [[0, 0], [20, 0.06], [90, 0.06], [105, 0.1], [170, 0.1], [222, 0.12], [244, 0.12], [254, 0.03]]),
    eyeScale: kf(f, [[218, 1], [224, 1.45], [242, 1.45], [252, 1]]),
    blink,
    mouth: f < 92 ? "grin" : f < 218 ? "flat" : f < 248 ? "o" : "smile",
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

const Monitor: React.FC<{ ramp: THREE.Texture }> = ({ ramp }) => {
  const frame = useCurrentFrame();
  const error = frame >= 184;
  const flash = error ? 0.75 + 0.25 * Math.sin(frame / 2) : 1;
  const lines = [0.5, 0.75, 0.35, 0.6, 0.45, 0.7];
  return (
    <group position={[1.75, 0, -0.45]} rotation={[0, -0.6, 0]}>
      <BlobShadow position={[0, 0.005, 0]} size={0.9} opacity={0.22} />
      {/* Desk */}
      <Part ramp={ramp} color="#b5835a" position={[0, 0.78, 0]} geo={() => <boxGeometry args={[1.5, 0.08, 0.75]} />} outline={1.03} />
      {[-0.65, 0.65].map((x) => (
        <Part key={x} ramp={ramp} color="#8a5f3c" position={[x, 0.38, 0]} geo={() => <boxGeometry args={[0.08, 0.76, 0.6]} />} outline={1.04} />
      ))}
      {/* Monitor */}
      <Part ramp={ramp} color="#2a2740" position={[0, 0.95, -0.1]} geo={() => <boxGeometry args={[0.1, 0.25, 0.1]} />} />
      <Part ramp={ramp} color="#2a2740" position={[0, 1.38, -0.1]} geo={() => <boxGeometry args={[1.0, 0.65, 0.07]} />} outline={1.03} />
      <mesh position={[0, 1.38, -0.06]}>
        <planeGeometry args={[0.9, 0.55]} />
        <meshBasicMaterial color={error ? new THREE.Color("#ff3355").multiplyScalar(flash) : "#0d0d1f"} />
      </mesh>
      {!error &&
        lines.map((w, i) => (
          <mesh key={i} position={[-0.4 + w * 0.4 + (i % 3 === 1 ? 0.06 : 0), 1.58 - i * 0.075, -0.055]}>
            <planeGeometry args={[w * 0.8, 0.03]} />
            <meshBasicMaterial color={[theme.accent, theme.warm, theme.primary][i % 3]} />
          </mesh>
        ))}
      {error &&
        [0.7, -0.7].map((r) => (
          <mesh key={r} position={[0, 1.38, -0.05]} rotation={[0, 0, r]}>
            <planeGeometry args={[0.07, 0.42]} />
            <meshBasicMaterial color="#fff" />
          </mesh>
        ))}
      {/* Keyboard + mug */}
      <Part ramp={ramp} color="#e9e6ff" position={[0, 0.84, 0.18]} geo={() => <boxGeometry args={[0.6, 0.03, 0.2]} />} outline={1.05} />
      <Part ramp={ramp} color={theme.warm} position={[0.55, 0.9, 0.12]} geo={() => <cylinderGeometry args={[0.07, 0.07, 0.15, 16]} />} />
    </group>
  );
};

const Plant: React.FC<{ ramp: THREE.Texture }> = ({ ramp }) => (
  <group position={[-1.5, 0, -0.9]}>
    <BlobShadow position={[0, 0.005, 0]} size={0.35} opacity={0.22} />
    <Part ramp={ramp} color="#c8643c" position={[0, 0.2, 0]} geo={() => <cylinderGeometry args={[0.2, 0.15, 0.4, 20]} />} />
    {(
      [
        [0, 0.6, 0, 0.25],
        [0.15, 0.78, 0.05, 0.18],
        [-0.15, 0.75, -0.05, 0.2],
        [0.02, 0.95, 0, 0.15],
      ] as const
    ).map(([x, y, z, r], i) => (
      <Part key={i} ramp={ramp} color="#4caf6a" position={[x, y, z]} geo={() => <sphereGeometry args={[r, 18, 14]} />} />
    ))}
  </group>
);

// Project a 3D point to screen pixels with the same camera the scene uses.
const project = (frame: number, point: V3, w: number, h: number) => {
  const { pos, target } = camera(frame);
  const c = new THREE.PerspectiveCamera(FOV, w / h, 0.1, 100);
  c.position.set(...pos);
  c.lookAt(...target);
  c.updateMatrixWorld();
  const v = new THREE.Vector3(...point).project(c);
  return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h };
};

const BUBBLES: { from: number; to: number; text: string; color?: string; size?: number }[] = [
  { from: 28, to: 86, text: "أهلاً يا جماعة!" },
  { from: 108, to: 176, text: "استنى... الكود ده مش شغال ليه؟" },
  { from: 224, to: 246, text: "!!!", color: "#ff3355", size: 90 },
  { from: 254, to: 300, text: "عادي... هنصلّحه" },
];

const Bubbles: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const b = BUBBLES.find((x) => frame >= x.from && frame < x.to);
  if (!b) return null;
  const pop = interpolate(frame, [b.from, b.from + 8], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(2.2)),
  });
  const out = b.to >= 300 ? 1 : interpolate(frame, [b.to - 5, b.to], [1, 0], { extrapolateLeft: "clamp" });
  const head = project(frame, [0, 2.45, 0], width, height);
  const isShout = !!b.color;
  const x = isShout ? Math.min(head.x + 330, width - 200) : Math.min(Math.max(head.x + 60, 40), width - 820);
  const y = isShout ? Math.max(head.y + 120, 30) : Math.max(head.y - 170, 30);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `scale(${pop * out})`,
        transformOrigin: "0% 100%",
        fontFamily: theme.font,
        fontWeight: 700,
        fontSize: b.size ?? 52,
        direction: "rtl",
        color: b.color ?? "#141020",
        background: isShout ? "transparent" : "#fff",
        border: isShout ? "none" : "5px solid #141020",
        borderRadius: 40,
        padding: isShout ? 0 : "14px 36px",
        whiteSpace: "nowrap",
        textShadow: isShout ? "0 6px 0 #141020" : undefined,
        boxShadow: isShout ? undefined : "0 8px 0 rgba(0,0,0,0.25)",
      }}
    >
      {b.text}
      {!isShout && (
        <div
          style={{
            position: "absolute",
            left: 30,
            bottom: -26,
            width: 0,
            height: 0,
            borderLeft: "16px solid transparent",
            borderRight: "16px solid transparent",
            borderTop: "26px solid #141020",
          }}
        />
      )}
    </div>
  );
};

const Stage: React.FC = () => {
  const frame = useCurrentFrame();
  const ramp = useToonRamp();
  return (
    <>
      <CameraRig />
      <hemisphereLight args={["#d8d4ff", "#3a2e5c", 1.2]} />
      <directionalLight position={[4, 6, 5]} intensity={2.4} />
      <directionalLight position={[-5, 3, -4]} intensity={0.5} color={theme.accent} />
      {/* Diorama floor + back walls */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[9, 72]} />
        <meshToonMaterial color="#3b3270" gradientMap={ramp} />
      </mesh>
      <mesh position={[0, -0.17, 0]}>
        <cylinderGeometry args={[9, 9, 0.3, 72]} />
        <meshToonMaterial color="#251f4d" gradientMap={ramp} />
      </mesh>
      <mesh position={[0, 2.5, -2.6]}>
        <boxGeometry args={[16, 5, 0.12]} />
        <meshToonMaterial color="#4a3f8a" gradientMap={ramp} />
      </mesh>
      {/* Window on the wall */}
      <mesh position={[-0.6, 2.1, -2.52]}>
        <planeGeometry args={[1.3, 0.9]} />
        <meshBasicMaterial color="#7fd8ff" />
      </mesh>
      <mesh position={[-0.6, 2.1, -2.51]}>
        <planeGeometry args={[0.05, 0.9]} />
        <meshBasicMaterial color="#4a3f8a" />
      </mesh>
      <Monitor ramp={ramp} />
      <Plant ramp={ramp} />
      <Character pose={pose(frame)} ramp={ramp} />
    </>
  );
};

export const CartoonScene: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 35%, ${theme.bgTop} 0%, ${theme.bg} 75%)` }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: FOV, near: 0.1, far: 100 }}>
        <Stage />
      </ThreeCanvas>
      <Bubbles />
    </AbsoluteFill>
  );
};
