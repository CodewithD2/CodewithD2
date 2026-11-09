import "@fontsource/cairo/700.css";
import "@fontsource/cairo/900.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from "remotion";
import { clamp, CodeEditor, DrawPath, ease, Letters, MotionBg, SceneOut, Slam, Tok, useSpring } from "./motion";
import { theme } from "./theme";

// 15s Short (1080x1920, 450 frames): what FastAPI is, why, and a 7-line endpoint.
// Text stays between y≈250 and y≈1490 (Shorts UI safe zone).

const AR: React.CSSProperties = { fontFamily: theme.font, direction: "rtl", textAlign: "center" };
const BOLT = "M 58 4 L 18 70 L 48 70 L 38 124 L 82 50 L 52 50 L 64 4 Z";

const SCENES = { hook: [0, 60], title: [60, 52], why: [112, 120], code: [232, 160], outro: [392, 58] } as const;

// ---------- 1. Hook ----------
const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const flash = interpolate(frame, [34, 37, 46], [0, 0.85, 0], clamp);
  const strike = useSpring(32, { damping: 8, stiffness: 220, mass: 0.5 });
  return (
    <SceneOut dur={SCENES.hook[1]}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", gap: 10, paddingBottom: 200 }}>
        <Slam delay={2} from="down" style={{ ...AR, fontSize: 96, fontWeight: 900, color: "#fff" }}>
          عايز تعمل
        </Slam>
        <Slam
          delay={12}
          style={{
            fontFamily: theme.font,
            fontSize: 300,
            fontWeight: 900,
            lineHeight: 1,
            background: `linear-gradient(90deg, ${theme.accent}, ${theme.primary})`,
            WebkitBackgroundClip: "text",
            color: "transparent",
          }}
        >
          API
        </Slam>
        <Slam delay={24} from="up" style={{ ...AR, fontSize: 96, fontWeight: 900, color: theme.warm }}>
          بسرعة البرق؟
        </Slam>
      </AbsoluteFill>
      {/* Lightning strike */}
      <svg
        width={260}
        height={400}
        viewBox="0 0 100 130"
        style={{
          position: "absolute",
          right: 70,
          top: 330,
          opacity: frame >= 32 ? 1 : 0,
          transform: `translateY(${(1 - strike) * -500}px) rotate(12deg)`,
        }}
      >
        <path d={BOLT} fill={theme.warm} stroke="#141020" strokeWidth={4} strokeLinejoin="round" />
      </svg>
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </SceneOut>
  );
};

// ---------- 2. Title ----------
const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const ring = ease(frame, 0, 16);
  const sub = useSpring(26);
  const glow = 0.5 + 0.5 * Math.sin(frame / 4);
  return (
    <SceneOut dur={SCENES.title[1]}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 220 }}>
        <svg width={300} height={300} viewBox="-10 -10 140 140" style={{ filter: `drop-shadow(0 0 ${20 + glow * 30}px ${theme.accent}88)` }}>
          <circle
            cx={60}
            cy={64}
            r={62}
            fill="none"
            stroke={theme.accent}
            strokeWidth={6}
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - ring}
            transform="rotate(-90 60 64)"
          />
          <DrawPath d={BOLT} start={6} dur={16} stroke={theme.accent} fill={theme.accent} width={5} />
        </svg>
        <Letters
          text="FastAPI"
          delay={12}
          stagger={2}
          colorFrom={4}
          color2={theme.accent}
          style={{ fontFamily: theme.font, fontWeight: 900, fontSize: 170, color: "#fff", marginTop: 30 }}
        />
        <div
          style={{
            ...AR,
            fontSize: 50,
            fontWeight: 700,
            color: theme.muted,
            opacity: sub,
            transform: `translateY(${(1 - sub) * 40}px)`,
          }}
        >
          <span style={{ color: "#fff" }}>Python framework</span> لبناء الـ APIs
        </div>
      </AbsoluteFill>
    </SceneOut>
  );
};

// ---------- 3. Why: three feature cards with animated icons ----------
const Speedo: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  const needle = interpolate(frame, [start + 6, start + 22, start + 30], [-80, 70, 55], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <svg width={130} height={130} viewBox="0 0 100 100">
      <DrawPath d="M 15 70 A 38 38 0 1 1 85 70" start={start} dur={14} stroke={theme.warm} width={8} />
      <g transform={`rotate(${needle} 50 62)`}>
        <line x1={50} y1={62} x2={50} y2={28} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
      </g>
      <circle cx={50} cy={62} r={7} fill="#fff" />
    </svg>
  );
};
const Shield: React.FC<{ start: number }> = ({ start }) => (
  <svg width={130} height={130} viewBox="0 0 100 100">
    <DrawPath d="M 50 8 L 86 22 L 82 58 Q 76 82 50 94 Q 24 82 18 58 L 14 22 Z" start={start} dur={16} stroke={theme.accent} width={7} />
    <DrawPath d="M 34 52 L 46 64 L 68 38" start={start + 14} dur={10} stroke="#28c840" width={9} />
  </svg>
);
const Docs: React.FC<{ start: number }> = ({ start }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={130} height={130} viewBox="0 0 100 100">
      <DrawPath d="M 22 8 L 64 8 L 82 26 L 82 92 L 22 92 Z" start={start} dur={14} stroke={theme.primary} width={7} />
      {[36, 52, 68].map((y, i) => {
        const t = ease(frame, start + 12 + i * 4, start + 20 + i * 4);
        return <rect key={y} x={34} y={y} width={36 * t} height={7} rx={3.5} fill="#fff" />;
      })}
    </svg>
  );
};

const FEATURES = [
  { icon: Speedo, title: "سريع جداً", sub: "من أسرع الـ Python frameworks", color: theme.warm, at: 14 },
  { icon: Shield, title: "Type hints", sub: "بيعمل Validation للداتا لوحده", color: theme.accent, at: 40 },
  { icon: Docs, title: "Docs أوتوماتيك", sub: "صفحة /docs جاهزة من غير ما تكتب حاجة", color: theme.primary, at: 66 },
];

const Card: React.FC<{ i: number }> = ({ i }) => {
  const f = FEATURES[i];
  const s = useSpring(f.at, { damping: 14, stiffness: 140, mass: 0.7 });
  const frame = useCurrentFrame();
  if (frame < f.at) return <div style={{ height: 210 }} />;
  const side = i % 2 === 0 ? 1 : -1;
  const Icon = f.icon;
  return (
    <div
      style={{
        height: 210,
        width: 920,
        display: "flex",
        alignItems: "center",
        gap: 34,
        padding: "0 40px",
        borderRadius: 36,
        background: "#1b1838ee",
        border: `3px solid ${f.color}`,
        boxShadow: `0 20px 50px rgba(0,0,0,0.35), inset 0 0 40px ${f.color}22`,
        transform: `translateX(${(1 - s) * side * 1100}px) rotate(${(1 - s) * side * 4}deg)`,
        direction: "rtl",
      }}
    >
      <div style={{ flexShrink: 0 }}>
        <Icon start={f.at + 4} />
      </div>
      <div style={{ fontFamily: theme.font }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: f.color, lineHeight: 1.2 }}>{f.title}</div>
        <div style={{ fontSize: 38, fontWeight: 700, color: theme.muted }}>{f.sub}</div>
      </div>
    </div>
  );
};

const Why: React.FC = () => (
  <SceneOut dur={SCENES.why[1]}>
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 300, gap: 40 }}>
      <Slam delay={0} from="down" style={{ ...AR, fontSize: 110, fontWeight: 900, color: "#fff", marginBottom: 10 }}>
        ليه <span style={{ color: theme.accent }}>FastAPI</span>؟
      </Slam>
      {[0, 1, 2].map((i) => (
        <Card key={i} i={i} />
      ))}
    </AbsoluteFill>
  </SceneOut>
);

// ---------- 4. Code + request/response ----------
const CODE: Tok[][] = [
  [["kw", "from"], ["p", " "], ["var", "fastapi"], ["p", " "], ["kw", "import"], ["p", " "], ["cls", "FastAPI"]],
  [],
  [["var", "app"], ["p", " = "], ["cls", "FastAPI"], ["p", "()"]],
  [],
  [["dec", "@app.get"], ["p", "("], ["str", '"/hello/{name}"'], ["p", ")"]],
  [["kw", "def"], ["p", " "], ["fn", "hello"], ["p", "("], ["var", "name"], ["p", ": "], ["cls", "str"], ["p", "):"]],
  [["p", "    "], ["kw", "return"], ["p", " {"], ["str", '"msg"'], ["p", ": "], ["str", 'f"Hello {name}"'], ["p", "}"]],
];

const Browser: React.FC = () => (
  <svg width={170} height={140} viewBox="0 0 120 100">
    <rect x={4} y={4} width={112} height={92} rx={12} fill="#1b1838" stroke={theme.muted} strokeWidth={5} />
    <line x1={4} y1={26} x2={116} y2={26} stroke={theme.muted} strokeWidth={5} />
    {[18, 32, 46].map((x) => (
      <circle key={x} cx={x} cy={15} r={4} fill={theme.muted} />
    ))}
    <rect x={20} y={44} width={80} height={8} rx={4} fill={theme.accent} />
    <rect x={20} y={62} width={56} height={8} rx={4} fill="#4d4878" />
  </svg>
);
const Server: React.FC<{ pulse: number }> = ({ pulse }) => (
  <svg width={150} height={160} viewBox="0 0 100 110">
    {[6, 40, 74].map((y) => (
      <g key={y}>
        <rect x={6} y={y} width={88} height={28} rx={8} fill="#1b1838" stroke={theme.accent} strokeWidth={5} />
        <circle cx={76} cy={y + 14} r={5} fill="#28c840" opacity={0.4 + pulse * 0.6} />
        <rect x={18} y={y + 11} width={34} height={6} rx={3} fill="#4d4878" />
      </g>
    ))}
  </svg>
);

const Code: React.FC = () => {
  const frame = useCurrentFrame();
  const head = useSpring(0);
  const editor = useSpring(4);
  const net = useSpring(84);
  const go = ease(frame, 92, 112, Easing.inOut(Easing.quad));
  const back = ease(frame, 114, 128, Easing.inOut(Easing.quad));
  const res = useSpring(126, { damping: 10, stiffness: 170, mass: 0.6 });
  const pulse = frame >= 110 && frame < 124 ? 0.5 + 0.5 * Math.sin(frame) : 0.3;
  const reqX = interpolate(go, [0, 1], [190, 690]);
  const resX = interpolate(back, [0, 1], [690, 190]);
  return (
    <SceneOut dur={SCENES.code[1]}>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 270 }}>
        <div style={{ ...AR, fontSize: 70, fontWeight: 900, color: "#fff", opacity: head, transform: `translateY(${(1 - head) * -40}px)` }}>
          Endpoint في <span style={{ color: theme.warm }}>7 سطور</span>
        </div>
        <div style={{ marginTop: 40, transform: `translateY(${(1 - editor) * 200}px) scale(${0.9 + editor * 0.1})`, opacity: editor }}>
          <CodeEditor lines={CODE} start={10} cps={2.2} title="main.py" width={980} fontSize={36} highlightLine={{ line: 5, from: 70, to: 92 }} />
        </div>
        {/* Type-hint callout while line 6 is highlighted */}
        <div
          style={{
            position: "absolute",
            top: 1000,
            right: 70,
            ...AR,
            fontSize: 36,
            fontWeight: 700,
            color: "#141020",
            background: theme.accent,
            padding: "8px 26px",
            borderRadius: 999,
            opacity: ease(frame, 72, 78) * (1 - ease(frame, 88, 94)),
          }}
        >
          <bdi style={{ fontFamily: "JetBrains Mono" }}>name: str</bdi> يعني Validation لوحده
        </div>
      </AbsoluteFill>

      {/* Request / response lane */}
      <div style={{ position: "absolute", top: 1090, left: 0, right: 0, height: 420, opacity: net, transform: `translateY(${(1 - net) * 80}px)` }}>
        <div style={{ position: "absolute", left: 60, top: 0 }}>
          <Browser />
        </div>
        <div style={{ position: "absolute", right: 70, top: -10 }}>
          <Server pulse={pulse} />
        </div>
        <svg width={1080} height={160} style={{ position: "absolute", top: 0 }}>
          <line x1={250} y1={70} x2={850} y2={70} stroke="#3a3466" strokeWidth={4} strokeDasharray="14 12" strokeDashoffset={-frame * 2} />
        </svg>
        {/* GET request pill */}
        {frame >= 90 && frame < 114 && (
          <div
            style={{
              position: "absolute",
              left: reqX,
              top: 40,
              fontFamily: "JetBrains Mono",
              fontWeight: 700,
              fontSize: 30,
              background: theme.warm,
              color: "#141020",
              padding: "8px 20px",
              borderRadius: 999,
              whiteSpace: "nowrap",
            }}
          >
            GET /hello/D2
          </div>
        )}
        {/* Response dot traveling back */}
        {frame >= 114 && frame < 130 && (
          <div style={{ position: "absolute", left: resX + 100, top: 52, width: 36, height: 36, borderRadius: 18, background: "#28c840", boxShadow: "0 0 30px #28c840" }} />
        )}
        {/* JSON response card */}
        <div
          style={{
            position: "absolute",
            top: 190,
            left: 90,
            right: 90,
            display: frame >= 126 ? "flex" : "none",
            alignItems: "center",
            gap: 24,
            direction: "ltr",
            background: "#0d0d1f",
            border: "3px solid #28c840",
            borderRadius: 28,
            padding: "24px 30px",
            transform: `scale(${res})`,
            fontFamily: "JetBrains Mono",
            fontWeight: 700,
            fontSize: 34,
            boxShadow: "0 0 50px #28c84044",
          }}
        >
          <span style={{ background: "#28c840", color: "#0d0d1f", padding: "6px 16px", borderRadius: 12, fontSize: 28 }}>200 OK</span>
          <span style={{ color: "#e9e6ff" }}>
            {"{"}
            <span style={{ color: "#ffd27a" }}>"msg"</span>: <span style={{ color: "#ffd27a" }}>"Hello D2"</span>
            {"}"}
          </span>
        </div>
      </div>
    </SceneOut>
  );
};

// ---------- 5. Outro ----------
const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const cta = useSpring(26);
  const words = [
    { t: "سريع.", c: theme.warm, d: 0 },
    { t: "سهل.", c: theme.accent, d: 7 },
    { t: "موثّق.", c: theme.primary, d: 14 },
  ];
  return (
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 200, gap: 6 }}>
      {words.map((w) => (
        <Slam key={w.t} delay={w.d} style={{ ...AR, fontSize: 170, fontWeight: 900, color: w.c, lineHeight: 1.15 }}>
          {w.t}
        </Slam>
      ))}
      <div
        style={{
          marginTop: 50,
          ...AR,
          fontSize: 54,
          fontWeight: 900,
          color: "#fff",
          background: "#e0322f",
          padding: "18px 50px",
          borderRadius: 999,
          boxShadow: "0 10px 0 #141020",
          transform: `scale(${cta}) rotate(${Math.sin(frame / 5) * 1.5}deg)`,
        }}
      >
        تابع علشان الحلقة الجاية
      </div>
    </AbsoluteFill>
  );
};

export const FastApiShort: React.FC = () => (
  <AbsoluteFill>
    <MotionBg />
    <Sequence from={SCENES.hook[0]} durationInFrames={SCENES.hook[1]}>
      <Hook />
    </Sequence>
    <Sequence from={SCENES.title[0]} durationInFrames={SCENES.title[1]}>
      <Title />
    </Sequence>
    <Sequence from={SCENES.why[0]} durationInFrames={SCENES.why[1]}>
      <Why />
    </Sequence>
    <Sequence from={SCENES.code[0]} durationInFrames={SCENES.code[1]}>
      <Code />
    </Sequence>
    <Sequence from={SCENES.outro[0]} durationInFrames={SCENES.outro[1]}>
      <Outro />
    </Sequence>
  </AbsoluteFill>
);
