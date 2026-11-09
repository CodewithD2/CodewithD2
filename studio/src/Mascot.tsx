import { useCurrentFrame, interpolate, Easing } from "remotion";
import { theme } from "./theme";

// "D2" — a low-poly robot mascot built from primitives, split into parts so
// each part (head, arms, eyes, antenna) can be animated independently.
export const Mascot: React.FC = () => {
  const frame = useCurrentFrame();

  // Pop in (scale) during the first 12 frames.
  const pop = interpolate(frame, [0, 12], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(2)),
  });

  // Idle float.
  const bob = Math.sin(frame / 8) * 0.05;

  // Wave: right arm rises then swings, frames 15-80.
  const armUp = interpolate(frame, [15, 25], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const armDown = interpolate(frame, [80, 92], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lift = armUp * (1 - armDown);
  const swing = frame > 25 && frame < 80 ? Math.sin((frame - 25) / 3) * 0.45 : 0;
  const rightArmZ = lift * (2.5 + swing);

  // Head tilt toward the camera while waving.
  const headTilt = lift * 0.15;

  // Blink at frame 45 and 110.
  const blink = [45, 110].some((f) => frame >= f && frame < f + 4) ? 0.1 : 1;

  // Antenna light pulse.
  const pulse = 1.5 + Math.sin(frame / 4) * 1.2;

  return (
    <group scale={pop} position={[0, bob, 0]}>
      {/* Body */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.4, 1.3, 0.9]} />
        <meshToonMaterial color={theme.primary} />
      </mesh>
      {/* Chest screen with "</>" glyph bars */}
      <mesh position={[0, 0.05, 0.46]}>
        <planeGeometry args={[0.9, 0.55]} />
        <meshBasicMaterial color="#0d0d1f" />
      </mesh>
      <mesh position={[-0.2, 0.05, 0.47]} rotation={[0, 0, 0.6]}>
        <planeGeometry args={[0.06, 0.32]} />
        <meshBasicMaterial color={theme.accent} />
      </mesh>
      <mesh position={[0, 0.05, 0.47]} rotation={[0, 0, -0.35]}>
        <planeGeometry args={[0.06, 0.4]} />
        <meshBasicMaterial color={theme.warm} />
      </mesh>
      <mesh position={[0.2, 0.05, 0.47]} rotation={[0, 0, -0.6]}>
        <planeGeometry args={[0.06, 0.32]} />
        <meshBasicMaterial color={theme.accent} />
      </mesh>

      {/* Head group (tilts) */}
      <group position={[0, 1.15, 0]} rotation={[0, 0, -headTilt]}>
        <mesh>
          <boxGeometry args={[1.2, 0.95, 0.95]} />
          <meshToonMaterial color="#e9e6ff" />
        </mesh>
        {/* Face screen */}
        <mesh position={[0, 0, 0.48]}>
          <planeGeometry args={[0.95, 0.65]} />
          <meshBasicMaterial color="#0d0d1f" />
        </mesh>
        {/* Eyes */}
        {[-0.22, 0.22].map((x) => (
          <mesh key={x} position={[x, 0.06, 0.49]} scale={[1, blink, 1]}>
            <circleGeometry args={[0.1, 24]} />
            <meshBasicMaterial color={theme.accent} />
          </mesh>
        ))}
        {/* Smile */}
        <mesh position={[0, -0.14, 0.49]} rotation={[0, 0, Math.PI]}>
          <ringGeometry args={[0.1, 0.14, 24, 1, 0, Math.PI]} />
          <meshBasicMaterial color={theme.accent} />
        </mesh>
        {/* Antenna */}
        <mesh position={[0, 0.65, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.35]} />
          <meshToonMaterial color="#e9e6ff" />
        </mesh>
        <mesh position={[0, 0.88, 0]}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial
            color={theme.warm}
            emissive={theme.warm}
            emissiveIntensity={pulse}
          />
        </mesh>
      </group>

      {/* Left arm (idle) — pivot at shoulder */}
      <group position={[-0.8, 0.45, 0]} rotation={[0, 0, -0.15]}>
        <mesh position={[0, -0.45, 0]}>
          <boxGeometry args={[0.25, 0.9, 0.25]} />
          <meshToonMaterial color={theme.primary} />
        </mesh>
        <mesh position={[0, -0.95, 0]}>
          <sphereGeometry args={[0.17, 16, 16]} />
          <meshToonMaterial color="#e9e6ff" />
        </mesh>
      </group>

      {/* Right arm (waves) — pivot at shoulder */}
      <group position={[0.8, 0.45, 0]} rotation={[0, 0, 0.15 + rightArmZ]}>
        <mesh position={[0, -0.45, 0]}>
          <boxGeometry args={[0.25, 0.9, 0.25]} />
          <meshToonMaterial color={theme.primary} />
        </mesh>
        <mesh position={[0, -0.95, 0]}>
          <sphereGeometry args={[0.17, 16, 16]} />
          <meshToonMaterial color="#e9e6ff" />
        </mesh>
      </group>

      {/* Legs */}
      {[-0.35, 0.35].map((x) => (
        <mesh key={x} position={[x, -0.95, 0]}>
          <boxGeometry args={[0.3, 0.6, 0.3]} />
          <meshToonMaterial color="#5a42cc" />
        </mesh>
      ))}
    </group>
  );
};
