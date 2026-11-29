import "@fontsource/cairo/900.css";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { Character, Pose } from "./Character";
import { useToonRamp } from "./toon";

// "Viral" style thumbnail (1280x720): shocked 3D cartoon face, huge stroked
// number, sunburst background, red circle + arrow on the AI bot.

const SHOCKED: Pose = {
  rotY: 0.35,
  jump: 0,
  headTilt: -0.08,
  headTurn: 0.15,
  armL: 2.3,
  armR: 2.3,
  armRSwing: 0,
  browL: 0.3,
  browR: 0.3,
  browLY: 0.12,
  browRY: 0.12,
  eyeScale: 1.55,
  blink: 1,
  mouth: "o",
  breathe: 0,
};

const Cam: React.FC = () => {
  const cam = useThree((s) => s.camera);
  useEffect(() => {
    cam.position.set(0.25, 1.55, 3.9);
    cam.lookAt(0.25, 1.4, 0);
  }, [cam]);
  return null;
};

const Stage: React.FC = () => {
  const ramp = useToonRamp();
  return (
    <>
      <Cam />
      <hemisphereLight args={["#fff4e0", "#7a4a20", 1.1]} />
      <directionalLight position={[3, 5, 5]} intensity={2.6} />
      <directionalLight position={[-4, 2, -2]} intensity={0.5} color="#ffd84a" />
      <Character pose={SHOCKED} ramp={ramp} />
    </>
  );
};

const stroke = (w: number, c: string) =>
  Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return `${(Math.cos(a) * w).toFixed(1)}px ${(Math.sin(a) * w).toFixed(1)}px 0 ${c}`;
  }).join(", ");

const Bot: React.FC = () => (
  <svg width={200} height={184} viewBox="0 0 125 115">
    <path d="M 12 8 L 112 8 Q 120 8 120 16 L 120 78 Q 120 86 112 86 L 40 86 L 22 104 L 24 86 L 12 86 Q 4 86 4 78 L 4 16 Q 4 8 12 8 Z" fill="#25d366" stroke="#141020" strokeWidth={5} />
    <rect x={30} y={22} width={64} height={48} rx={10} fill="#d8d4ff" stroke="#141020" strokeWidth={4} />
    <rect x={37} y={30} width={50} height={26} rx={5} fill="#141020" />
    <path d="M 42 38 L 56 42 L 42 44 Z M 82 38 L 68 42 L 82 44 Z" fill="#ff3d5a" />
    <path d="M 50 50 Q 62 56 74 50" fill="none" stroke="#5cf27a" strokeWidth={3} strokeLinecap="round" />
    <line x1={62} y1={22} x2={62} y2={13} stroke="#141020" strokeWidth={4} />
    <circle cx={62} cy={11} r={5} fill="#ff3d5a" stroke="#141020" strokeWidth={3} />
  </svg>
);

export const InstinctThumb: React.FC = () => (
  <AbsoluteFill
    style={{
      background: "repeating-conic-gradient(from 0deg at 30% 55%, #ffb800 0deg 9deg, #ff8a00 9deg 18deg)",
      overflow: "hidden",
    }}
  >
    {/* vignette to push focus to the center */}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 35% 55%, transparent 45%, rgba(120,20,0,0.55) 100%)" }} />
    {/* 3D shocked character */}
    <div style={{ position: "absolute", left: -20, top: 0, width: 760, height: 760 }}>
      <ThreeCanvas width={760} height={760} camera={{ fov: 36, near: 0.1, far: 50 }}>
        <Stage />
      </ThreeCanvas>
    </div>
    {/* Huge number */}
    <div
      style={{
        position: "absolute",
        right: 50,
        top: 40,
        fontFamily: "Cairo",
        fontWeight: 900,
        fontSize: 250,
        lineHeight: 1,
        color: "#ffe14d",
        transform: "rotate(-5deg)",
        textShadow: `${stroke(12, "#141020")}, 14px 18px 0 #d4141f`,
        letterSpacing: -6,
      }}
    >
      $10B
    </div>
    {/* Red banner */}
    <div
      style={{
        position: "absolute",
        right: 70,
        top: 330,
        transform: "rotate(-5deg)",
        background: "#e01b24",
        border: "8px solid #141020",
        borderRadius: 18,
        padding: "0 34px",
        fontFamily: "Cairo",
        fontWeight: 900,
        fontSize: 92,
        color: "#fff",
        direction: "rtl",
        boxShadow: "10px 12px 0 #141020",
      }}
    >
      في 33 يوم!
    </div>
    {/* AI bot with red circle + arrow */}
    <div style={{ position: "absolute", right: 120, bottom: 22 }}>
      <Bot />
    </div>
    <svg width={1280} height={720} style={{ position: "absolute", left: 0, top: 0 }}>
      <ellipse cx={1062} cy={612} rx={150} ry={100} fill="none" stroke="#e01b24" strokeWidth={14} transform="rotate(-8 1062 612)" strokeDasharray="1100 60" />
      <path d="M 690 560 Q 780 650 880 625" fill="none" stroke="#141020" strokeWidth={26} strokeLinecap="round" />
      <path d="M 690 560 Q 780 650 880 625" fill="none" stroke="#e01b24" strokeWidth={14} strokeLinecap="round" />
      <path d="M 860 592 L 908 622 L 864 656 Z" fill="#e01b24" stroke="#141020" strokeWidth={6} strokeLinejoin="round" />
    </svg>
  </AbsoluteFill>
);
