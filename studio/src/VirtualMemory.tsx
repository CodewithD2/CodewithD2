import "@fontsource/cairo/700.css";
import "@fontsource/cairo/400.css";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Mascot } from "./Mascot";
import { theme } from "./theme";

// 10s explainer: Virtual Memory (300 frames @ 30fps).
// Timeline:
//   0-45    title + mascot wave
//   45-105  two programs appear, each with its own address space starting at 0
//   105-210 MMU / page table maps virtual pages -> scattered RAM frames
//   210-300 RAM full -> B2 swapped to disk, A3 takes its frame

const ease = (frame: number, a: number, b: number) =>
  interpolate(frame, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

const COLORS = { A: theme.accent, B: theme.warm };

// Layout
const PAGE_W = 120;
const PAGE_H = 86;
const ROW_X = 150;
const ROW_STEP = 140;
const ROW_Y = { A: 330, B: 620 };
const RAM_X = 1330;
const RAM_W = 220;
const RAM_Y0 = 215;
const RAM_STEP = 84;
const RAM_H = 70;
const FRAMES = 8;
const DISK = { x: 1640, y: 640, w: 230, h: 170 };
const MMU = { x: 880, y: 440, w: 200, h: 120 };

type Prog = "A" | "B";
type Mapping = { prog: Prog; page: number; frame: number; at: number };

// Where each virtual page lands in physical RAM, and when its arrow draws.
const MAPPINGS: Mapping[] = [
  { prog: "A", page: 0, frame: 5, at: 110 },
  { prog: "B", page: 0, frame: 2, at: 122 },
  { prog: "A", page: 1, frame: 1, at: 134 },
  { prog: "B", page: 1, frame: 7, at: 146 },
  { prog: "A", page: 2, frame: 6, at: 158 },
  { prog: "B", page: 2, frame: 0, at: 170 },
  { prog: "B", page: 3, frame: 4, at: 182 },
  { prog: "A", page: 3, frame: 3, at: 194 }, // fills the last free frame -> RAM full
];
// Swap phase: a 9th page (A4) is needed; B2 (frame 0) is evicted to disk.
const SWAP = { evict: { prog: "B" as Prog, page: 2, frame: 0 }, incoming: { prog: "A" as Prog, page: 4 } };
const T_FULL = 212;
const T_EVICT = 232;
const T_LOAD = 262;

const pagePos = (prog: Prog, page: number) => ({
  x: ROW_X + page * ROW_STEP,
  y: ROW_Y[prog],
});
const framePos = (f: number) => ({ x: RAM_X, y: RAM_Y0 + f * RAM_STEP });

const curve = (x1: number, y1: number, x2: number, y2: number) =>
  `M ${x1} ${y1} C ${x1 + 380} ${y1}, ${x2 - 300} ${y2}, ${x2} ${y2}`;

const Arrow: React.FC<{ d: string; color: string; t: number; dashed?: boolean; opacity?: number }> = ({
  d,
  color,
  t,
  dashed,
  opacity = 0.85,
}) => (
  <path
    d={d}
    fill="none"
    stroke={color}
    strokeWidth={4}
    strokeLinecap="round"
    pathLength={1}
    strokeDasharray={dashed ? "0.02 0.02" : "1 1"}
    strokeDashoffset={dashed ? 0 : 1 - t}
    opacity={(dashed ? t : 1) * opacity}
  />
);

const Box: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  color: string;
  filled?: number;
  scale?: number;
  opacity?: number;
  fontSize?: number;
}> = ({ x, y, w, h, label, color, filled = 1, scale = 1, opacity = 1, fontSize = 34 }) => (
  <g
    transform={`translate(${x + w / 2} ${y + h / 2}) scale(${scale}) translate(${-w / 2} ${-h / 2})`}
    opacity={opacity}
  >
    <rect width={w} height={h} rx={14} fill="#0d0d1f" stroke={color} strokeWidth={3} />
    <rect width={w} height={h} rx={14} fill={color} opacity={0.9 * filled} />
    <text
      x={w / 2}
      y={h / 2 + fontSize * 0.36}
      textAnchor="middle"
      fontFamily={theme.font}
      fontWeight={700}
      fontSize={fontSize}
      fill={filled > 0.5 ? "#0d0d1f" : color}
    >
      {label}
    </text>
  </g>
);

const Caption: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const frame = useCurrentFrame();
  const inT = ease(frame, from, from + 12);
  const outT = to >= 300 ? 0 : ease(frame, to - 10, to);
  const o = inT * (1 - outT);
  return (
    <div
      style={{
        position: "absolute",
        bottom: 60,
        left: 0,
        right: 0,
        textAlign: "center",
        direction: "rtl",
        fontFamily: theme.font,
        fontSize: 46,
        fontWeight: 700,
        color: theme.text,
        opacity: o,
        transform: `translateY(${(1 - inT) * 20}px)`,
      }}
    >
      {children}
    </div>
  );
};

const Hl: React.FC<{ c: string; children: React.ReactNode }> = ({ c, children }) => (
  <span style={{ color: c }}>{children}</span>
);

export const VirtualMemory: React.FC = () => {
  const frame = useCurrentFrame();

  // Title: big & centered, then shrinks to the top bar.
  const titleIn = ease(frame, 0, 15);
  const titleUp = ease(frame, 35, 55);

  const rowsIn = (prog: Prog, page: number) => ease(frame, 48 + page * 6 + (prog === "B" ? 14 : 0), 62 + page * 6 + (prog === "B" ? 14 : 0));
  const ramIn = ease(frame, 90, 108);
  const mmuIn = ease(frame, 100, 115);
  const fullFlash = frame >= T_FULL && frame < T_EVICT ? 0.5 + 0.5 * Math.sin((frame - T_FULL) / 2) : 0;

  // Swap animation
  const evictT = ease(frame, T_EVICT, T_EVICT + 22);
  const loadT = ease(frame, T_LOAD, T_LOAD + 22);
  const evictFrom = framePos(SWAP.evict.frame);
  const diskSlot = { x: DISK.x + (DISK.w - PAGE_W) / 2, y: DISK.y + 58 };
  const evX = interpolate(evictT, [0, 1], [evictFrom.x + (RAM_W - PAGE_W) / 2, diskSlot.x]);
  const evY = interpolate(evictT, [0, 1], [evictFrom.y + (RAM_H - PAGE_H) / 2, diskSlot.y]);
  const incomingIn = ease(frame, T_FULL - 6, T_FULL + 8);

  return (
    <AbsoluteFill
      style={{ background: `radial-gradient(ellipse at 50% 30%, ${theme.bgTop} 0%, ${theme.bg} 70%)` }}
    >
      {/* Title */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: interpolate(titleUp, [0, 1], [400, 40]),
          textAlign: "center",
          fontFamily: theme.font,
          opacity: titleIn,
          transform: `scale(${interpolate(titleUp, [0, 1], [1.6, 1])})`,
        }}
      >
        <div style={{ fontSize: 64, fontWeight: 700, color: theme.text, direction: "rtl" }}>
          الذاكرة الافتراضية <span style={{ color: theme.primary }}>Virtual Memory</span>
        </div>
      </div>

      <svg width={1920} height={1080} style={{ position: "absolute" }}>
        {/* Row headers */}
        {(["A", "B"] as Prog[]).map((p) => (
          <g key={p} opacity={rowsIn(p, 0)}>
            <text x={ROW_X} y={ROW_Y[p] - 52} fontFamily={theme.font} fontWeight={700} fontSize={36} fill={COLORS[p]}>
              Program {p}
            </text>
            <text x={ROW_X} y={ROW_Y[p] - 14} fontFamily="DejaVu Sans Mono, monospace" fontSize={22} fill={theme.muted}>
              0x0000 → virtual addresses
            </text>
          </g>
        ))}

        {/* RAM + disk frames */}
        <g opacity={ramIn}>
          <text x={RAM_X} y={RAM_Y0 - 22} fontFamily={theme.font} fontWeight={700} fontSize={36} fill={theme.text}>
            RAM <tspan fill={theme.muted} fontSize={24} fontWeight={400}>(physical)</tspan>
          </text>
          <rect
            x={RAM_X - 14}
            y={RAM_Y0 - 14}
            width={RAM_W + 28}
            height={FRAMES * RAM_STEP + 14}
            rx={18}
            fill="none"
            stroke="#ff5c7a"
            strokeWidth={5}
            opacity={fullFlash}
          />
          {Array.from({ length: FRAMES }).map((_, f) => {
            const { x, y } = framePos(f);
            return (
              <g key={f}>
                <rect x={x} y={y} width={RAM_W} height={RAM_H} rx={12} fill="#1b1838" stroke="#3a3466" strokeWidth={2} />
                <text x={x - 16} y={y + 44} textAnchor="end" fontFamily="DejaVu Sans Mono, monospace" fontSize={20} fill={theme.muted}>
                  F{f}
                </text>
              </g>
            );
          })}
        </g>
        <g opacity={ramIn}>
          <rect x={DISK.x} y={DISK.y} width={DISK.w} height={DISK.h} rx={18} fill="#1b1838" stroke={theme.muted} strokeWidth={3} strokeDasharray="10 8" />
          <text x={DISK.x + DISK.w / 2} y={DISK.y - 18} textAnchor="middle" fontFamily={theme.font} fontWeight={700} fontSize={32} fill={theme.muted}>
            Disk (swap)
          </text>
        </g>

        {/* Mapping arrows (behind pages) */}
        {MAPPINGS.map((m) => {
          const p = pagePos(m.prog, m.page);
          const f = framePos(m.frame);
          const isEvicted = m.prog === SWAP.evict.prog && m.page === SWAP.evict.page;
          const t = ease(frame, m.at, m.at + 18);
          const fade = isEvicted ? 1 - evictT : 1;
          return (
            <Arrow
              key={`${m.prog}${m.page}`}
              d={curve(p.x + PAGE_W / 2, p.y + PAGE_H / 2, f.x, f.y + RAM_H / 2)}
              color={COLORS[m.prog]}
              t={t}
              opacity={0.85 * fade}
            />
          );
        })}
        {/* Evicted page now lives on disk */}
        {(() => {
          const p = pagePos(SWAP.evict.prog, SWAP.evict.page);
          return (
            <Arrow
              d={curve(p.x + PAGE_W / 2, p.y + PAGE_H / 2, DISK.x, DISK.y + DISK.h / 2)}
              color={COLORS.B}
              t={ease(frame, T_EVICT + 18, T_EVICT + 30)}
              dashed
              opacity={0.6}
            />
          );
        })()}
        {/* Incoming page takes the freed frame */}
        {(() => {
          const p = pagePos(SWAP.incoming.prog, SWAP.incoming.page);
          const f = framePos(SWAP.evict.frame);
          return (
            <Arrow
              d={curve(p.x + PAGE_W / 2, p.y + PAGE_H / 2, f.x, f.y + RAM_H / 2)}
              color={COLORS.A}
              t={loadT}
            />
          );
        })()}

        {/* Filled RAM frames */}
        {MAPPINGS.map((m) => {
          const f = framePos(m.frame);
          const isEvicted = m.prog === SWAP.evict.prog && m.page === SWAP.evict.page;
          const fillT = ease(frame, m.at + 14, m.at + 22);
          if (fillT === 0 || (isEvicted && evictT > 0)) return null;
          return (
            <Box
              key={`f${m.frame}`}
              x={f.x}
              y={f.y}
              w={RAM_W}
              h={RAM_H}
              label={`${m.prog}${m.page}`}
              color={COLORS[m.prog]}
              scale={interpolate(fillT, [0, 1], [0.6, 1])}
              opacity={fillT}
              fontSize={30}
            />
          );
        })}
        {/* Evicted page traveling to disk */}
        {evictT > 0 && (
          <Box x={evX} y={evY} w={PAGE_W} h={PAGE_H} label="B2" color={COLORS.B} />
        )}
        {/* Incoming page landing in F0 */}
        {loadT > 0.8 && (
          <Box
            x={framePos(0).x}
            y={framePos(0).y}
            w={RAM_W}
            h={RAM_H}
            label="A4"
            color={COLORS.A}
            opacity={ease(frame, T_LOAD + 16, T_LOAD + 22)}
            fontSize={30}
          />
        )}

        {/* Virtual pages (on top of arrows) */}
        {(["A", "B"] as Prog[]).map((prog) =>
          [0, 1, 2, 3, 4].map((page) => {
            const isIncoming = prog === SWAP.incoming.prog && page === SWAP.incoming.page;
            if (prog === "B" && page === 4) return null;
            const { x, y } = pagePos(prog, page);
            const t = isIncoming ? incomingIn : rowsIn(prog, page);
            return (
              <Box
                key={`${prog}${page}`}
                x={x}
                y={y}
                w={PAGE_W}
                h={PAGE_H}
                label={`${prog}${page}`}
                color={COLORS[prog]}
                filled={0}
                scale={interpolate(t, [0, 1], [0.5, 1])}
                opacity={t}
              />
            );
          }),
        )}

        {/* MMU chip (on top, arrows pass "through" it) */}
        <g opacity={mmuIn} transform={`translate(${MMU.x + MMU.w / 2} ${MMU.y + MMU.h / 2}) scale(${interpolate(mmuIn, [0, 1], [0.7, 1])})`}>
          <rect x={-MMU.w / 2} y={-MMU.h / 2} width={MMU.w} height={MMU.h} rx={18} fill={theme.primary} />
          {[-60, -20, 20, 60].map((dx) => (
            <g key={dx}>
              <rect x={dx - 6} y={-MMU.h / 2 - 16} width={12} height={16} fill={theme.primary} />
              <rect x={dx - 6} y={MMU.h / 2} width={12} height={16} fill={theme.primary} />
            </g>
          ))}
          <text y={-6} textAnchor="middle" fontFamily={theme.font} fontWeight={700} fontSize={40} fill="#fff">
            MMU
          </text>
          <text y={32} textAnchor="middle" fontFamily={theme.font} fontSize={22} fill="#e9e6ff">
            Page Table
          </text>
        </g>

        {/* "RAM full" badge */}
        <g opacity={fullFlash > 0 ? 1 : 0}>
          <rect x={RAM_X + RAM_W + 30} y={RAM_Y0 + 10} width={190} height={48} rx={24} fill="#ff5c7a" />
          <text x={RAM_X + RAM_W + 125} y={RAM_Y0 + 44} textAnchor="middle" fontFamily={theme.font} fontWeight={700} fontSize={26} fill="#fff" direction="rtl">
            الرام اتملت!
          </text>
        </g>
      </svg>

      {/* Captions */}
      <Caption from={50} to={108}>
        كل برنامج <Hl c={theme.accent}>فاكر</Hl> إن الذاكرة كلها بتاعته وبتبدأ من صفر
      </Caption>
      <Caption from={108} to={212}>
        الـ <Hl c={theme.primary}>MMU</Hl> بيترجم كل صفحة لمكان حقيقي في الرام
      </Caption>
      <Caption from={212} to={300}>
        ولو الرام اتملت، صفحة بتتنقل للـ <Hl c={theme.warm}>Disk</Hl> علشان تفضى مكان
      </Caption>

      {/* Mascot in the corner */}
      <div style={{ position: "absolute", left: 40, top: 810, width: 300, height: 250, opacity: ease(frame, 0, 10) }}>
        <ThreeCanvas width={300} height={250} camera={{ fov: 40, position: [0.6, 0.6, 7] }}>
          <ambientLight intensity={0.8} />
          <directionalLight position={[3, 5, 4]} intensity={2.2} />
          <directionalLight position={[-4, 2, -2]} intensity={0.8} color={theme.accent} />
          <Mascot />
        </ThreeCanvas>
      </div>
    </AbsoluteFill>
  );
};
