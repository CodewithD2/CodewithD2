import "@fontsource/cairo/700.css";
import "@fontsource/cairo/400.css";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { Mascot } from "./Mascot";
import { theme } from "./theme";

// Cinematic camera: starts wide and low on the left, dollies in and orbits
// to face the mascot, then pulls back + slides right to make room for the title.
const CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const camera = useThree((s) => s.camera);

  const t = interpolate(frame, [0, 90], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const out = interpolate(frame, [95, 125], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const angle = interpolate(t, [0, 1], [-0.7, 0.1]);
  const radius = interpolate(t, [0, 1], [9, 5.2]) + out * 2.2;
  const height = interpolate(t, [0, 1], [-0.2, 0.9]);
  const lookX = out * 2.6; // shift subject to the left third

  useEffect(() => {
    camera.position.set(Math.sin(angle) * radius + lookX, height, Math.cos(angle) * radius);
    camera.lookAt(lookX, 0.4, 0);
  }, [camera, angle, radius, height, lookX]);

  return null;
};

// Floating "code" particles around the scene.
const Floaters: React.FC = () => {
  const frame = useCurrentFrame();
  const items = [
    [-3, 2, -2, theme.accent],
    [3.2, 1.2, -3, theme.warm],
    [-2.4, -0.6, -1.5, theme.primary],
    [2.5, 2.6, -1, theme.accent],
    [-4, 0.8, -4, theme.warm],
    [5.5, -1.4, -3.5, theme.primary],
  ] as const;
  return (
    <>
      {items.map(([x, y, z, c], i) => (
        <mesh
          key={i}
          position={[x, y + Math.sin(frame / 15 + i) * 0.2, z]}
          rotation={[frame / 40 + i, frame / 30 + i, 0]}
        >
          <octahedronGeometry args={[0.22]} />
          <meshToonMaterial color={c} />
        </mesh>
      ))}
    </>
  );
};

const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const appear = (start: number) =>
    interpolate(frame, [start, start + 15], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    });
  const a = appear(105);
  const b = appear(115);
  const bar = appear(100);

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "flex-end",
        paddingRight: 170,
        fontFamily: theme.font,
      }}
    >
      <div style={{ textAlign: "right" }}>
        <div
          style={{
            height: 10,
            width: 260 * bar,
            background: theme.accent,
            borderRadius: 5,
            marginBottom: 20,
            marginLeft: "auto",
          }}
        />
        <div
          style={{
            direction: "ltr",
            fontSize: 120,
            fontWeight: 700,
            color: theme.text,
            opacity: a,
            transform: `translateX(${(1 - a) * 80}px)`,
            lineHeight: 1.1,
          }}
        >
          Codewith<span style={{ color: theme.accent }}>D2</span>
        </div>
        <div
          style={{
            direction: "rtl",
            fontSize: 54,
            fontWeight: 400,
            color: theme.muted,
            opacity: b,
            transform: `translateX(${(1 - b) * 80}px)`,
          }}
        >
          اتعلم برمجة بشكل مختلف
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Demo: React.FC = () => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse at 50% 30%, ${theme.bgTop} 0%, ${theme.bg} 70%)`,
      }}
    >
      <ThreeCanvas width={width} height={height} camera={{ fov: 40 }}>
        <CameraRig />
        <ambientLight intensity={0.8} />
        <directionalLight position={[3, 5, 4]} intensity={2.2} />
        <directionalLight position={[-4, 2, -2]} intensity={0.8} color={theme.accent} />
        {/* Ground disc */}
        <mesh position={[0, -1.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[2.2, 48]} />
          <meshToonMaterial color="#231d4a" />
        </mesh>
        <Floaters />
        <Mascot />
      </ThreeCanvas>
      <Title />
    </AbsoluteFill>
  );
};
