import * as THREE from "three";
import { Part, BlobShadow } from "./toon";
import { theme } from "./theme";

// Original cartoon programmer: big round head, dot eyes, chunky expressive
// eyebrows, pill body. Every part is posed from plain numbers so a scene can
// keyframe it.
export type Pose = {
  rotY: number; // body turn
  jump: number; // vertical hop
  headTilt: number; // head roll (z)
  headTurn: number; // head yaw relative to body
  armL: number; // left arm raise (outward)
  armR: number; // right arm raise (outward)
  armRSwing: number; // extra wave swing on the right arm
  browL: number; // brow angle (+ = inner end up / worried)
  browR: number;
  browLY: number; // brow height offset
  browRY: number;
  eyeScale: number;
  blink: number; // 1 open, 0 closed
  mouth: "smile" | "flat" | "o" | "grin";
  breathe: number; // 0..1 idle phase
  armFwd?: number; // both arms reach forward (pulling, pushing)
};

// Costume: swap colors and accessories to reuse one character across eras.
export type Look = {
  skin: string;
  body: string;
  pants: string;
  hair: string;
  shoe: string;
  kilt?: string; // ancient Egyptian shendyt color
  headband?: string;
  pocket?: boolean;
};

export const PROGRAMMER: Look = {
  skin: "#f6c79c",
  body: theme.primary,
  pants: "#2d2a4a",
  hair: "#2b1d16",
  shoe: "#f2f2f2",
  pocket: true,
};


export const Character: React.FC<{
  pose: Pose;
  ramp: THREE.Texture;
  position?: [number, number, number];
  look?: Look;
}> = ({ pose, ramp, position = [0, 0, 0], look = PROGRAMMER }) => {
  const p = pose;
  const { skin: SKIN, hair: HAIR, pants: PANTS, shoe: SHOE } = look;
  const fwd = p.armFwd ?? 0;
  const breathe = Math.sin(p.breathe * Math.PI * 2) * 0.02;

  return (
    <group position={position}>
      <BlobShadow position={[0, 0.005, 0]} size={0.55 - p.jump * 0.25} opacity={0.3 - p.jump * 0.15} />
      <group position={[0, p.jump, 0]} rotation={[0, p.rotY, 0]}>
        {/* Legs + shoes */}
        {[-0.17, 0.17].map((x) => (
          <group key={x}>
            <Part ramp={ramp} color={PANTS} position={[x, 0.32, 0]} geo={() => <capsuleGeometry args={[0.11, 0.3, 6, 16]} />} />
            <Part
              ramp={ramp}
              color={SHOE}
              position={[x, 0.09, 0.06]}
              scale={[1, 0.6, 1.4]}
              geo={() => <sphereGeometry args={[0.13, 20, 16]} />}
            />
          </group>
        ))}

        {/* Body (hoodie) */}
        <Part
          ramp={ramp}
          color={look.body}
          position={[0, 0.85 + breathe, 0]}
          scale={[1, 1 + breathe, 0.85]}
          geo={() => <capsuleGeometry args={[0.36, 0.32, 8, 24]} />}
        />
        {/* Hoodie pocket stripe */}
        {look.pocket && (
          <mesh position={[0, 0.72, 0.31]}>
            <boxGeometry args={[0.36, 0.05, 0.02]} />
            <meshBasicMaterial color="#5a42cc" />
          </mesh>
        )}
        {/* Shendyt kilt */}
        {look.kilt && (
          <Part ramp={ramp} color={look.kilt} position={[0, 0.58, 0]} scale={[1, 1, 0.85]} geo={() => <cylinderGeometry args={[0.37, 0.45, 0.34, 24]} />} />
        )}

        {/* Arms: pivot at shoulders */}
        {(
          [
            [-1, p.armL, 0],
            [1, p.armR, p.armRSwing],
          ] as const
        ).map(([side, raise, swing]) => (
          <group key={side} position={[side * 0.4, 1.12 + breathe, 0]} rotation={[-fwd, 0, side * (0.18 + raise + swing) * (1 - fwd * 0.7)]}>
            <Part ramp={ramp} color={look.body} position={[0, -0.24, 0]} geo={() => <capsuleGeometry args={[0.095, 0.3, 6, 12]} />} />
            <Part ramp={ramp} color={SKIN} position={[0, -0.5, 0]} geo={() => <sphereGeometry args={[0.11, 16, 12]} />} />
          </group>
        ))}

        {/* Head */}
        <group position={[0, 1.72 + breathe * 1.5, 0]} rotation={[0, p.headTurn, -p.headTilt]}>
          <Part ramp={ramp} color={SKIN} scale={[1.05, 0.95, 1]} geo={() => <sphereGeometry args={[0.6, 40, 32]} />} outline={1.04} />
          {/* Hair cap */}
          <Part
            ramp={ramp}
            color={HAIR}
            position={[0, 0.06, -0.04]}
            rotation={[-0.35, 0, 0]}
            scale={[1.08, 0.98, 1.06]}
            outline={1.03}
            geo={() => <sphereGeometry args={[0.6, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.42]} />}
          />
          {look.headband && (
            <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2 - 0.25, 0, 0]} scale={[1.05, 1, 1]}>
              <torusGeometry args={[0.57, 0.05, 10, 40]} />
              <meshToonMaterial color={look.headband} gradientMap={ramp} />
            </mesh>
          )}
          {/* Ears */}
          {[-1, 1].map((s) => (
            <Part key={s} ramp={ramp} color={SKIN} position={[s * 0.62, -0.02, 0]} scale={[0.5, 1, 0.8]} geo={() => <sphereGeometry args={[0.12, 16, 12]} />} />
          ))}

          {/* Eyes */}
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.2, 0.04, 0.55]} scale={[p.eyeScale, p.eyeScale * Math.max(p.blink, 0.08), p.eyeScale]}>
              <mesh>
                <sphereGeometry args={[0.075, 20, 16]} />
                <meshBasicMaterial color="#141020" />
              </mesh>
              <mesh position={[0.025, 0.025, 0.06]}>
                <sphereGeometry args={[0.02, 10, 8]} />
                <meshBasicMaterial color="#fff" />
              </mesh>
            </group>
          ))}

          {/* Eyebrows: chunky rounded bars, the main acting tool */}
          {(
            [
              [-1, p.browL, p.browLY],
              [1, p.browR, p.browRY],
            ] as const
          ).map(([s, ang, dy]) => (
            <mesh key={s} position={[s * 0.21, 0.24 + dy, 0.53]} rotation={[0, s * 0.25, Math.PI / 2 - s * ang]}>
              <capsuleGeometry args={[0.035, 0.16, 4, 10]} />
              <meshBasicMaterial color={HAIR} />
            </mesh>
          ))}

          {/* Mouth */}
          <group position={[0, -0.2, 0.56]}>
            {p.mouth === "smile" && (
              <mesh rotation={[0, 0, Math.PI]}>
                <torusGeometry args={[0.11, 0.025, 8, 24, Math.PI]} />
                <meshBasicMaterial color="#141020" />
              </mesh>
            )}
            {p.mouth === "grin" && (
              <mesh rotation={[0, 0, Math.PI]} scale={[1.3, 1.1, 1]}>
                <circleGeometry args={[0.11, 24, 0, Math.PI]} />
                <meshBasicMaterial color="#141020" side={THREE.DoubleSide} />
              </mesh>
            )}
            {p.mouth === "flat" && (
              <mesh rotation={[0, 0, Math.PI / 2 + 0.15]}>
                <capsuleGeometry args={[0.022, 0.13, 4, 8]} />
                <meshBasicMaterial color="#141020" />
              </mesh>
            )}
            {p.mouth === "o" && (
              <mesh scale={[0.8, 1.1, 1]}>
                <circleGeometry args={[0.07, 24]} />
                <meshBasicMaterial color="#141020" />
              </mesh>
            )}
          </group>
        </group>
      </group>
    </group>
  );
};
