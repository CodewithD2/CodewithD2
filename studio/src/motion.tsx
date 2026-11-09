import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { createContext, useContext } from "react";
import { theme } from "./theme";

// Time scale for a scene: content is authored in "design" frames and played
// back faster/slower to fit a real voice-over. 1 = no change.
export const TimeScale = createContext(1);
export const useF = () => useCurrentFrame() * useContext(TimeScale);

// Reusable 2D motion-graphics building blocks (kinetic type, icons, code editor).
// Every helper is a pure function of the (Sequence-local) frame.

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const useSpring = (delay: number, config = { damping: 12, stiffness: 160, mass: 0.6 }) => {
  const frame = useF();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config });
};

export const ease = (frame: number, a: number, b: number, e = Easing.inOut(Easing.cubic)) =>
  interpolate(frame, [a, b], [0, 1], { ...clamp, easing: e });

// Scene wrapper: fades + scales out during the last `out` frames.
export const SceneOut: React.FC<{ dur: number; out?: number; children: React.ReactNode }> = ({ dur, out = 8, children }) => {
  const frame = useF();
  const t = ease(frame, dur - out, dur, Easing.in(Easing.cubic));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - t, transform: `scale(${1 + t * 0.15})`, filter: `blur(${t * 8}px)` }}>
      {children}
    </div>
  );
};

// Kinetic word: slams in with a spring (scale + rise + slight rotation).
export const Slam: React.FC<{
  delay: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
  from?: "up" | "down" | "zoom";
}> = ({ delay, children, style, from = "zoom" }) => {
  const s = useSpring(delay);
  const frame = useF();
  if (frame < delay) return null;
  const tr =
    from === "zoom"
      ? `scale(${interpolate(s, [0, 1], [2.4, 1])}) rotate(${interpolate(s, [0, 1], [-6, 0])}deg)`
      : `translateY(${interpolate(s, [0, 1], [from === "up" ? 120 : -120, 0])}px)`;
  return (
    <div style={{ opacity: Math.min(1, s * 2), transform: tr, ...style }}>{children}</div>
  );
};

// Letters pop in one by one (LTR words like "FastAPI").
export const Letters: React.FC<{ text: string; delay: number; stagger?: number; style?: React.CSSProperties; colorFrom?: number; color2?: string }> = ({
  text,
  delay,
  stagger = 3,
  style,
  colorFrom,
  color2,
}) => {
  const frame = useF();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", direction: "ltr", ...style }}>
      {text.split("").map((ch, i) => {
        const s = spring({ frame: frame - delay - i * stagger, fps, config: { damping: 10, stiffness: 180, mass: 0.5 } });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: Math.min(1, s * 2),
              transform: `translateY(${(1 - s) * 80}px) scale(${0.4 + s * 0.6})`,
              color: colorFrom !== undefined && i >= colorFrom ? color2 : undefined,
            }}
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
        );
      })}
    </div>
  );
};

// SVG path that draws itself (stroke) then optionally fills.
export const DrawPath: React.FC<{
  d: string;
  start: number;
  dur?: number;
  stroke?: string;
  fill?: string;
  width?: number;
}> = ({ d, start, dur = 18, stroke = theme.accent, fill, width = 8 }) => {
  const frame = useF();
  const t = ease(frame, start, start + dur);
  const f = fill ? ease(frame, start + dur * 0.7, start + dur + 6) : 0;
  return (
    <path
      d={d}
      pathLength={1}
      strokeDasharray="1 1"
      strokeDashoffset={1 - t}
      stroke={stroke}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill={fill ?? "none"}
      fillOpacity={f}
    />
  );
};

// Animated background: dark gradient, drifting dot grid, two soft color blobs.
export const MotionBg: React.FC = () => {
  const frame = useF();
  const { width, height } = useVideoConfig();
  const drift = (frame * 0.6) % 60;
  return (
    <div style={{ position: "absolute", inset: 0, background: theme.bg, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          left: -250 + Math.sin(frame / 40) * 80,
          top: 150 + Math.cos(frame / 50) * 60,
          background: `radial-gradient(circle, ${theme.primary}55 0%, transparent 65%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 900,
          height: 900,
          borderRadius: "50%",
          right: -300 + Math.cos(frame / 45) * 80,
          bottom: 100 + Math.sin(frame / 35) * 60,
          background: `radial-gradient(circle, ${theme.accent}40 0%, transparent 65%)`,
        }}
      />
      <svg width={width} height={height} style={{ position: "absolute", opacity: 0.18 }}>
        <defs>
          <pattern id="dots" width={60} height={60} patternUnits="userSpaceOnUse" patternTransform={`translate(0 ${drift})`}>
            <circle cx={30} cy={30} r={2.5} fill="#fff" />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="url(#dots)" />
      </svg>
    </div>
  );
};

// ---------- Code editor with typing + syntax colors ----------

export const SYN = {
  kw: "#ff7ab2",
  cls: "#5eead4",
  fn: "#82aaff",
  str: "#ffd27a",
  dec: "#c792ea",
  var: "#e9e6ff",
  p: "#b8b5d6",
};
export type Tok = [keyof typeof SYN, string];

export const CodeEditor: React.FC<{
  lines: Tok[][];
  start: number;
  cps: number; // characters per frame
  title: string;
  width: number;
  fontSize?: number;
  highlightLine?: { line: number; from: number; to: number };
}> = ({ lines, start, cps, title, width, fontSize = 30, highlightLine }) => {
  const frame = useF();
  const typed = Math.max(0, (frame - start) * cps);
  let budget = typed;
  let cursorPlaced = false;
  const lh = fontSize * 1.65;
  const hl = highlightLine ? ease(frame, highlightLine.from, highlightLine.from + 8) * (1 - ease(frame, highlightLine.to - 8, highlightLine.to)) : 0;

  return (
    <div
      style={{
        width,
        background: "#0d0d1f",
        borderRadius: 28,
        border: "2px solid #3a3466",
        boxShadow: `0 30px 80px rgba(0,0,0,0.5), 0 0 0 1px #000`,
        overflow: "hidden",
        direction: "ltr",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "20px 26px", background: "#16142c" }}>
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <div key={c} style={{ width: 20, height: 20, borderRadius: 10, background: c }} />
        ))}
        <div style={{ marginLeft: 18, color: theme.muted, fontFamily: "JetBrains Mono", fontSize: 24 }}>{title}</div>
      </div>
      <div style={{ padding: "22px 26px 28px", fontFamily: "JetBrains Mono", fontSize, fontWeight: 500, position: "relative", fontVariantLigatures: "none" }}>
        {highlightLine && (
          <div
            style={{
              position: "absolute",
              left: 10,
              right: 10,
              top: 22 + highlightLine.line * lh - 4,
              height: lh,
              borderRadius: 10,
              background: `${theme.accent}22`,
              border: `2px solid ${theme.accent}`,
              opacity: hl,
            }}
          />
        )}
        {lines.map((toks, li) => (
          <div key={li} style={{ height: lh, display: "flex", alignItems: "center", whiteSpace: "pre", position: "relative" }}>
            <span style={{ color: "#4d4878", width: 44, display: "inline-block" }}>{li + 1}</span>
            {toks.map(([k, t], ti) => {
              const n = Math.max(0, Math.min(t.length, Math.floor(budget)));
              budget -= t.length;
              return (
                <span key={ti} style={{ color: SYN[k] }}>
                  {t.slice(0, n)}
                </span>
              );
            })}
            {(() => {
              // Cursor sits at the end of the line currently being typed.
              const lineLen = toks.reduce((a, [, t]) => a + t.length, 0);
              budget -= 1; // count the newline
              if (!cursorPlaced && budget < 0) {
                cursorPlaced = true;
                const on = Math.floor(frame / 8) % 2 === 0 || budget + lineLen + 1 < lineLen;
                return <span style={{ width: 3, height: fontSize * 1.1, background: theme.accent, opacity: on ? 1 : 0, marginLeft: 2 }} />;
              }
              return null;
            })()}
          </div>
        ))}
      </div>
    </div>
  );
};
