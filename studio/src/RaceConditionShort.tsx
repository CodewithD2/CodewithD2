import "@fontsource/cairo/700.css";
import "@fontsource/cairo/900.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/700.css";
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, spring, staticFile, useVideoConfig } from "remotion";
import { clamp, CodeEditor, ease, Letters, MotionBg, SceneOut, Slam, TimeScale, Tok, useF } from "./motion";
import { ATM, Atom, Check, DB, Hourglass, Lock, Phone, ServiceBox } from "./icons";
import { theme } from "./theme";

// ~2 min Short (1080x1920) explaining Race Conditions with a bank balance.
// Timed to an estimated voice-over pace. To re-time to a real recording,
// change the start/length pairs in SCENES (frames @30fps); beats inside each
// scene are local frames.

// Design length of each scene (frames the animations were authored for).
export const SCENES = {
  hook: [0, 390],
  ifEnough: [390, 240],
  traffic: [630, 330],
  steps: [960, 570],
  gap: [1530, 210],
  pessimistic: [1740, 510],
  atomic: [2250, 600],
  impossible: [2850, 270],
  challenge: [3120, 450],
} as const;

// Where each scene starts in the real voice-over (seconds). Found from pauses
// in the recording + script length; edit these to fine-tune the sync.
const VO_FILE = "race-vo.mp3";
const VO_CUES: [keyof typeof SCENES, number][] = [
  ["hook", 0],
  ["ifEnough", 11.0],
  ["traffic", 18.0],
  ["steps", 28.95],
  ["gap", 43.5],
  ["pessimistic", 52.55],
  ["atomic", 68.2],
  ["impossible", 85.2],
  ["challenge", 94.3],
];
const VO_END = 107.75;
const FPS = 30;
const TIMELINE = VO_CUES.map(([k, t], i) => {
  const from = Math.round(t * FPS);
  const to = Math.round((VO_CUES[i + 1]?.[1] ?? VO_END) * FPS);
  return { k, from, len: to - from, scale: SCENES[k][1] / (to - from) };
});
export const RACE_TOTAL = Math.round(VO_END * FPS);

const RED = "#ff3355";
const GREEN = "#28c840";
const INK = "#141020";
const AR: React.CSSProperties = { fontFamily: theme.font, direction: "rtl", textAlign: "center" };
const MONO: React.CSSProperties = { fontFamily: "JetBrains Mono", fontWeight: 700, direction: "ltr", fontVariantLigatures: "none" };

const useSp = (delay: number, damping = 12) => {
  const frame = useF();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, stiffness: 160, mass: 0.6 } });
};

const money = (n: number) => `${Math.round(n).toLocaleString("en-US")} ج`;

// Positioned helper
const At: React.FC<{ x?: number; y: number; w?: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x = 0,
  y,
  w,
  center,
  style,
  children,
}) => (
  <div
    style={{
      position: "absolute",
      left: center ? 0 : x,
      right: center ? 0 : undefined,
      top: y,
      width: center ? undefined : w,
      display: "flex",
      flexDirection: "column",
      alignItems: center ? "center" : "flex-start",
      ...style,
    }}
  >
    {children}
  </div>
);

const Kicker: React.FC<{ delay?: number; color?: string; size?: number; children: React.ReactNode }> = ({ delay = 0, color = "#fff", size = 66, children }) => (
  <Slam delay={delay} from="down" style={{ ...AR, fontSize: size, fontWeight: 900, color, lineHeight: 1.25, padding: "0 50px" }}>
    {children}
  </Slam>
);

const Pill: React.FC<{ color: string; children: React.ReactNode; size?: number; mono?: boolean; style?: React.CSSProperties }> = ({
  color,
  children,
  size = 34,
  mono,
  style,
}) => (
  <div
    style={{
      ...(mono ? MONO : { fontFamily: theme.font, fontWeight: 900, direction: "rtl" }),
      fontSize: size,
      background: color,
      color: INK,
      padding: "8px 26px",
      borderRadius: 999,
      border: `4px solid ${INK}`,
      whiteSpace: "nowrap",
      boxShadow: "0 8px 0 rgba(0,0,0,0.3)",
      ...style,
    }}
  >
    {children}
  </div>
);

// A pill that travels between two x positions on a lane.
const Traveler: React.FC<{ from: number; to: number; y: number; start: number; dur: number; color: string; children: React.ReactNode; mono?: boolean; size?: number }> = ({
  from,
  to,
  y,
  start,
  dur,
  color,
  children,
  mono,
  size = 28,
}) => {
  const frame = useF();
  if (frame < start || frame > start + dur + 4) return null;
  const t = ease(frame, start, start + dur, Easing.inOut(Easing.quad));
  const x = from + (to - from) * t;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: "translateX(-50%)", opacity: interpolate(frame, [start + dur, start + dur + 4], [1, 0], clamp) }}>
      <Pill color={color} mono={mono} size={size}>
        {children}
      </Pill>
    </div>
  );
};

// ================= 1. Hook =================
const Hook: React.FC = () => {
  const frame = useF();
  const atmIn = useSp(28, 14);
  const phoneIn = useSp(40, 14);
  const card = useSp(0);
  const tap = frame >= 105 && frame < 125 ? ease(frame, 105, 125) : 0;
  const bills = ease(frame, 150, 185, Easing.out(Easing.cubic));
  const bal = interpolate(frame, [228, 250, 262, 290], [1000, 0, 0, -1000], clamp);
  const neg = bal < 0;
  const shake = neg ? Math.sin(frame * 2.2) * 10 * (1 - ease(frame, 290, 330)) : 0;
  const alarm = frame > 262 ? 0.25 + 0.2 * Math.sin(frame / 3) : 0;
  const stampOut = 1 - ease(frame, 286, 294);
  const done = frame >= 145;

  return (
    <SceneOut dur={SCENES.hook[1]}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, transparent 40%, ${RED})`, opacity: alarm }} />
      {/* Balance card */}
      <At center y={270}>
        <div
          style={{
            transform: `scale(${card}) translateX(${shake}px)`,
            background: "#1b1838",
            border: `5px solid ${neg ? RED : GREEN}`,
            borderRadius: 36,
            padding: "18px 60px",
            boxShadow: `0 0 60px ${neg ? RED : GREEN}55`,
          }}
        >
          <div style={{ ...AR, fontSize: 44, fontWeight: 700, color: theme.muted }}>رصيدك</div>
          <div style={{ ...MONO, fontSize: 120, color: neg ? RED : GREEN, textAlign: "center", lineHeight: 1.1 }}>{money(bal)}</div>
        </div>
      </At>
      {/* ATM + phone */}
      <div style={{ position: "absolute", left: 60, top: 640, transform: `translateX(${(1 - atmIn) * -600}px)` }}>
        <ATM size={380} tap={tap} bills={bills} screen={done ? "خد فلوسك" : "سحب 1000"} />
      </div>
      <div style={{ position: "absolute", left: 700, top: 660, transform: `translateX(${(1 - phoneIn) * 600}px)` }}>
        <Phone
          size={260}
          tap={tap}
          screen={
            done ? (
              <>
                <Check size={44} ok />
                <div>تم التحويل</div>
                <div style={{ fontFamily: "JetBrains Mono", fontSize: 14 }}>1000 ج</div>
              </>
            ) : (
              <>
                <div>تحويل</div>
                <div style={{ fontFamily: "JetBrains Mono", fontSize: 16 }}>1000 ج</div>
                <div style={{ background: GREEN, color: INK, borderRadius: 8, padding: "2px 12px", marginTop: 14 }}>تأكيد</div>
              </>
            )
          }
        />
      </div>
      {/* Same instant stamp */}
      <At center y={1300} style={{ opacity: stampOut }}>
        <Slam delay={110} style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Pill color={theme.warm} size={50}>
            نفس اللحظة!
          </Pill>
          <Pill color="#fff" mono size={34}>
            12:00:00.000
          </Pill>
        </Slam>
      </At>
      <At center y={1300}>
        <Kicker delay={300} color={RED} size={96}>
          إزاي ده حصل؟!
        </Kicker>
      </At>
    </SceneOut>
  );
};

// ================= 2. Is the if enough? =================
const IF_LINE: Tok[][] = [[["kw", "if"], ["p", " "], ["var", "balance"], ["p", " >= "], ["var", "amount"], ["p", ":"]]];

const IfEnough: React.FC = () => {
  const frame = useF();
  const ed = useSp(6);
  const bal = frame >= 112 ? 0 : 1000;
  const r2 = ease(frame, 140, 168);
  const bounce = frame >= 168 ? ease(frame, 168, 188, Easing.out(Easing.cubic)) : 0;
  return (
    <SceneOut dur={SCENES.ifEnough[1]}>
      <At center y={270}>
        <Kicker>أغلب المبرمجين بيفكروا إن ده كفاية:</Kicker>
      </At>
      <At center y={480} style={{ transform: `scale(${ed})` }}>
        <CodeEditor lines={IF_LINE} start={14} cps={1.4} title="withdraw.py" width={900} fontSize={46} />
      </At>
      <At center y={730}>
        <Slam delay={46} style={{ ...AR, fontSize: 110, fontWeight: 900, color: theme.warm }}>
          كفاية؟
        </Slam>
      </At>
      {/* Sequential demo */}
      <div style={{ position: "absolute", left: 430, top: 960, opacity: ease(frame, 70, 80) }}>
        <DB size={220} label={<>balance<br />{bal}</>} glow={frame >= 108 && frame < 120 ? 1 : 0} />
      </div>
      <Traveler from={90} to={400} y={1060} start={80} dur={28} color={theme.accent}>
        طلب 1: سحب 1000
      </Traveler>
      {frame >= 110 && frame < 200 && (
        <div style={{ position: "absolute", left: 220, top: 1180 }}>
          <Check ok size={90} />
        </div>
      )}
      {frame >= 140 && (
        <div
          style={{
            position: "absolute",
            left: interpolate(r2, [0, 1], [-200, 300]) - bounce * 260,
            top: 1060,
            opacity: 1 - ease(frame, 200, 210),
          }}
        >
          <Pill color={theme.warm} size={28}>
            طلب 2: سحب 1000
          </Pill>
        </div>
      )}
      {frame >= 168 && frame < 210 && (
        <div style={{ position: "absolute", left: 760, top: 1180 }}>
          <Check ok={false} size={90} />
        </div>
      )}
      <At center y={1350}>
        <Kicker delay={190} color={GREEN} size={60}>
          صح.. لو الطلبات جاية ورا بعض
        </Kicker>
      </At>
    </SceneOut>
  );
};

// ================= 3. Traffic + Race Condition =================
const RAIN = Array.from({ length: 16 }, (_, i) => ({
  x: 80 + ((i * 397) % 900),
  delay: (i * 7) % 60,
  c: [theme.accent, theme.warm, theme.primary][i % 3],
}));

const Traffic: React.FC = () => {
  const frame = useF();
  const part2 = ease(frame, 172, 186);
  const twin = useSp(122);
  const runT = ease(frame, 200, 320, Easing.inOut(Easing.sin));
  return (
    <SceneOut dur={SCENES.traffic[1]}>
      {/* Part 1: traffic spike */}
      <div style={{ position: "absolute", inset: 0, opacity: 1 - part2 }}>
        <At center y={270}>
          <Kicker color={RED} size={76}>
            لكن لما الترافيك يعلى..
          </Kicker>
        </At>
        <svg width={1080} height={320} style={{ position: "absolute", top: 420 }}>
          <path
            d="M 60 300 L 220 270 L 380 285 L 540 200 L 700 160 L 860 70 L 1020 20"
            fill="none"
            stroke={RED}
            strokeWidth={10}
            strokeLinejoin="round"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - ease(frame, 6, 50)}
          />
        </svg>
        {frame < 125 &&
          RAIN.map((r, i) => {
            const t = ((frame + r.delay) % 60) / 60;
            return (
              <div key={i} style={{ position: "absolute", left: r.x, top: 780 + t * 420, opacity: Math.sin(t * Math.PI) * ease(frame, 20, 34) }}>
                <div style={{ width: 90, height: 34, borderRadius: 17, background: r.c, border: `3px solid ${INK}` }} />
              </div>
            );
          })}
        {frame >= 118 && (
          <At center y={820} style={{ gap: 30, transform: `scale(${twin})` }}>
            {[
              ["ATM", theme.accent],
              ["موبايل", theme.warm],
            ].map(([n, c]) => (
              <div key={n} style={{ display: "flex", gap: 20, alignItems: "center" }}>
                <Pill color={c} size={44}>
                  {n}
                </Pill>
                <Pill color="#fff" mono size={40}>
                  12:00:00.000
                </Pill>
              </div>
            ))}
            <div style={{ ...AR, fontSize: 52, fontWeight: 900, color: "#fff", marginTop: 20 }}>في نفس الملّي ثانية!</div>
          </At>
        )}
      </div>
      {/* Part 2: title + race */}
      <div style={{ position: "absolute", inset: 0, opacity: part2 }}>
        <At center y={420}>
          <Letters text="Race" delay={178} stagger={3} style={{ fontFamily: theme.font, fontWeight: 900, fontSize: 170, color: RED, lineHeight: 1 }} />
          <Letters text="Condition" delay={190} stagger={2} style={{ fontFamily: theme.font, fontWeight: 900, fontSize: 140, color: "#fff", lineHeight: 1.1 }} />
        </At>
        <At center y={790}>
          <Slam delay={212} from="up" style={{ ...AR, fontSize: 52, fontWeight: 700, color: theme.muted }}>
            &quot;سباق&quot; بين عمليتين على نفس الداتا
          </Slam>
        </At>
        {/* Race track */}
        <svg width={1080} height={420} style={{ position: "absolute", top: 930 }}>
          {[90, 250].map((y) => (
            <line key={y} x1={40} y1={y + 70} x2={800} y2={y + 70} stroke="#3a3466" strokeWidth={4} strokeDasharray="20 16" strokeDashoffset={-frame * 6} />
          ))}
          <line x1={810} y1={40} x2={810} y2={380} stroke="#fff" strokeWidth={8} strokeDasharray="18 18" />
        </svg>
        <div style={{ position: "absolute", left: 840, top: 1010 }}>
          <DB size={180} label="1000" />
        </div>
        {[
          ["ATM", theme.accent, 960, 0],
          ["موبايل", theme.warm, 1120, 1.7],
        ].map(([n, c, y, ph]) => (
          <div
            key={n as string}
            style={{
              position: "absolute",
              top: y as number,
              left: 60 + runT * 560 + Math.sin(frame / 5 + (ph as number)) * 18,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            {[0, 1, 2].map((k) => (
              <div key={k} style={{ width: 40 - k * 10, height: 6, borderRadius: 3, background: c as string, opacity: 0.6 - k * 0.15 }} />
            ))}
            <Pill color={c as string} size={40}>
              {n}
            </Pill>
          </div>
        ))}
      </div>
    </SceneOut>
  );
};

// ================= 4. Step by step =================
const STEP_TEXT = ["الـ ATM بيسأل: الرصيد كام؟", "الموبايل بيسأل نفس السؤال", "الاتنين عدّوا من الـ if!"];

const Steps: React.FC = () => {
  const frame = useF();
  const step = frame < 150 ? 0 : frame < 330 ? 1 : 2;
  const stepStart = [0, 150, 330][step];
  const badge = useSp(stepStart);
  const dbVal = frame >= 430 ? 0 : 1000;
  const L = 200; // ATM lane center x
  const R = 880; // phone lane center x
  const C = 540;
  const out = frame >= 450;
  const outT = ease(frame, 450, 480, Easing.out(Easing.cubic));

  const LaneCard: React.FC<{ x: number; show: number; label: string; thinking: boolean; color: string }> = ({ x, show, label, thinking, color }) =>
    frame >= show ? (
      <div style={{ position: "absolute", left: x, top: 760, transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <Pill color={color} size={34}>
          {label}
        </Pill>
        {thinking && <Hourglass t={frame} size={56} />}
      </div>
    ) : null;

  return (
    <SceneOut dur={SCENES.steps[1]}>
      {/* Step badge */}
      <At center y={260}>
        <div key={step} style={{ display: "flex", alignItems: "center", gap: 22, transform: `scale(${badge})`, direction: "rtl" }}>
          <div style={{ width: 90, height: 90, borderRadius: 45, background: theme.warm, border: `5px solid ${INK}`, ...MONO, fontSize: 56, color: INK, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {step + 1}
          </div>
          <div style={{ ...AR, fontSize: 56, fontWeight: 900, color: "#fff" }}>{STEP_TEXT[step]}</div>
        </div>
      </At>
      {/* Devices + DB */}
      <div style={{ position: "absolute", left: L - 100, top: 420 }}>
        <ATM size={200} screen="سحب" />
      </div>
      <div style={{ position: "absolute", left: R - 62, top: 420 }}>
        <Phone size={124} screen="تحويل" />
      </div>
      <div style={{ position: "absolute", left: C - 120, top: 450 }}>
        <DB size={240} label={<>balance<br /><span style={{ fontSize: 30, color: dbVal ? GREEN : theme.warm }}>{dbVal}</span></>} glow={frame >= 425 && frame < 445 ? 1 : 0} />
      </div>
      {/* Step 1: ATM read */}
      <Traveler from={L + 60} to={C - 60} y={560} start={24} dur={30} color="#fff" size={24}>
        الرصيد كام؟
      </Traveler>
      <Traveler from={C - 60} to={L + 60} y={640} start={64} dur={26} color={GREEN} mono size={28}>
        1000
      </Traveler>
      <LaneCard x={L} show={92} label="قرأ: 1000" thinking={frame < 390} color={theme.accent} />
      {/* Step 2: phone read */}
      <Traveler from={R - 60} to={C + 60} y={560} start={172} dur={30} color="#fff" size={24}>
        الرصيد كام؟
      </Traveler>
      <Traveler from={C + 60} to={R - 60} y={640} start={212} dur={26} color={GREEN} mono size={28}>
        1000
      </Traveler>
      <LaneCard x={R} show={240} label="قرأ: 1000" thinking={frame >= 240 && frame < 390} color={theme.warm} />
      {frame >= 250 && frame < 330 && (
        <At center y={960}>
          <Slam delay={250} style={{ ...AR, fontSize: 52, fontWeight: 900, color: "#fff", background: RED, padding: "10px 34px", borderRadius: 24, border: `4px solid ${INK}` }}>
            الأولاني لسه مخلصش!
          </Slam>
        </At>
      )}
      {/* Step 3: both pass the if, both write */}
      {[
        [L, 340],
        [R, 356],
      ].map(([x, d]) =>
        frame >= d && frame < 470 ? (
          <div key={x} style={{ position: "absolute", left: x, top: 920, transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 10 }}>
            <Pill color="#1b1838" mono size={26} style={{ color: "#fff", border: `3px solid ${theme.muted}` }}>
              if 1000 &gt;= 1000
            </Pill>
            <Check ok size={58} />
          </div>
        ) : null,
      )}
      <Traveler from={L + 60} to={C - 40} y={600} start={392} dur={32} color={theme.accent} mono size={24}>
        balance = 0
      </Traveler>
      <Traveler from={R - 60} to={C + 40} y={600} start={398} dur={30} color={theme.warm} mono size={24}>
        balance = 0
      </Traveler>
      {/* Money out twice */}
      {out &&
        [L, R].map((x, i) => (
          <div key={x} style={{ position: "absolute", left: x, top: 920 + outT * 140, transform: "translateX(-50%)" }}>
            <Pill color="#5cc97a" mono size={40} style={{ borderRadius: 10 }}>
              -1000 ج
            </Pill>
            <div style={{ ...AR, fontSize: 30, fontWeight: 700, color: theme.muted, marginTop: 8 }}>{i === 0 ? "طلع من الـ ATM" : "اتحوّل"}</div>
          </div>
        ))}
      <At center y={1220}>
        <Slam delay={480} style={{ ...AR, fontSize: 64, fontWeight: 900, color: RED }}>
          اللي خرج: <span style={{ fontFamily: "JetBrains Mono" }}>2,000 ج</span>
        </Slam>
      </At>
      <At center y={1340}>
        <Slam delay={510} from="up" style={{ ...AR, fontSize: 50, fontWeight: 700, color: "#fff" }}>
          والداتابيز تقول 0 ومبسوطة.. السيستم مش حاسس!
        </Slam>
      </At>
    </SceneOut>
  );
};

// ================= 5. The gap =================
const Gap: React.FC = () => {
  const frame = useF();
  const boxes = useSp(16);
  const glow = frame > 50 ? 0.5 + 0.5 * Math.sin(frame / 4) : 0;
  const Box: React.FC<{ ar: string; en: string; color: string }> = ({ ar, en, color }) => (
    <div style={{ width: 320, padding: "26px 0", borderRadius: 30, background: "#1b1838", border: `5px solid ${color}`, textAlign: "center" }}>
      <div style={{ ...AR, fontSize: 60, fontWeight: 900, color }}>{ar}</div>
      <div style={{ ...MONO, fontSize: 36, color: theme.muted }}>{en}</div>
    </div>
  );
  return (
    <SceneOut dur={SCENES.gap[1]}>
      <At center y={270}>
        <Kicker size={64}>الغلطة: فصلنا القراءة عن الخصم</Kicker>
      </At>
      <div style={{ position: "absolute", top: 620, left: 0, right: 0, display: "flex", justifyContent: "space-between", padding: "0 60px", transform: `scale(${boxes})` }}>
        <Box ar="خصم" en="WRITE" color={theme.warm} />
        <Box ar="قراءة" en="READ" color={theme.accent} />
      </div>
      {/* Glowing gap between them */}
      <div style={{ position: "absolute", left: 400, width: 280, top: 600, height: 220, borderRadius: 24, background: RED, opacity: glow * 0.45, filter: "blur(10px)" }} />
      <svg width={1080} height={260} style={{ position: "absolute", top: 600 }}>
        <line x1={385} y1={110} x2={695} y2={110} stroke="#fff" strokeWidth={6} strokeDasharray="16 14" strokeDashoffset={frame * 2} opacity={boxes} />
      </svg>
      <At center y={480}>
        <Slam delay={48} style={{ ...AR, fontSize: 58, fontWeight: 900, color: RED }}>
          الثغرة هنا ↓
        </Slam>
      </At>
      <At center y={980}>
        <Kicker delay={100} size={64}>
          عشان نقفلها.. عندنا حلين:
        </Kicker>
      </At>
      <At center y={1130} style={{ gap: 24 }}>
        <Slam delay={124}>
          <Pill color={theme.accent} size={46} mono>
            1. Pessimistic Locking
          </Pill>
        </Slam>
        <Slam delay={140}>
          <Pill color={theme.warm} size={46} mono>
            2. Atomic Update
          </Pill>
        </Slam>
      </At>
    </SceneOut>
  );
};

// ================= 6. Pessimistic locking =================
const PESS: Tok[][] = [
  [["kw", "BEGIN"], ["p", ";"]],
  [["kw", "SELECT"], ["p", " balance "], ["kw", "FROM"], ["p", " accounts"]],
  [["kw", "WHERE"], ["p", " id = 1 "], ["dec", "FOR UPDATE"], ["p", ";"]],
  [["p", "-- check balance, then withdraw"]],
  [["kw", "COMMIT"], ["p", ";"]],
];

const Header: React.FC<{ n: string; title: string; color: string }> = ({ n, title, color }) => (
  <At center y={250}>
    <Slam delay={0} from="down" style={{ ...AR, fontSize: 48, fontWeight: 700, color: theme.muted }}>
      {n}
    </Slam>
    <Letters text={title} delay={6} stagger={2} style={{ fontFamily: "JetBrains Mono", fontWeight: 700, fontSize: 76, color }} />
  </At>
);

const Pessimistic: React.FC = () => {
  const frame = useF();
  const { fps } = useVideoConfig();
  const row = useSp(170);
  const lockDrop = spring({ frame: frame - 186, fps, config: { damping: 9, stiffness: 200, mass: 0.6 } });
  const open = ease(frame, 340, 360);
  const val = frame >= 336 ? 0 : 1000;
  const mobX = interpolate(ease(frame, 220, 250), [0, 1], [1200, 810]) - ease(frame, 380, 410) * 250;
  return (
    <SceneOut dur={SCENES.pessimistic[1]}>
      <Header n="الحل الأول" title="Pessimistic Locking" color={theme.accent} />
      <At center y={440} style={{ opacity: ease(frame, 30, 40) }}>
        <CodeEditor lines={PESS} start={40} cps={1.2} title="transfer.sql" width={980} fontSize={34} highlightLine={{ line: 2, from: 112, to: 176 }} />
      </At>
      {frame >= 118 && frame < 176 && (
        <div style={{ position: "absolute", right: 60, top: 820 }}>
          <Pill color={theme.accent} size={34}>
            أول طلب بيقفل الصف ده
          </Pill>
        </div>
      )}
      {/* Table row */}
      <div style={{ position: "absolute", left: 190, top: 930, width: 700, transform: `scale(${row})`, transformOrigin: "50% 50%" }}>
        <div style={{ ...MONO, fontSize: 26, color: theme.muted, marginBottom: 6 }}>accounts</div>
        <div style={{ display: "flex", ...MONO, fontSize: 40, color: "#fff", background: "#1b1838", border: `4px solid ${frame >= 190 && open < 1 ? theme.warm : "#3a3466"}`, borderRadius: 18 }}>
          <div style={{ padding: "16px 28px", borderRight: "3px solid #3a3466" }}>id: 1</div>
          <div style={{ padding: "16px 28px" }}>
            balance: <span style={{ color: val ? GREEN : theme.warm }}>{val}</span>
          </div>
        </div>
      </div>
      {frame >= 186 && (
        <div style={{ position: "absolute", left: 910, top: 880 + (1 - lockDrop) * -500 }}>
          <Lock size={110} open={open} />
          {open < 0.5 && <div style={{ ...MONO, fontSize: 26, color: theme.warm, textAlign: "center" }}>Row Lock</div>}
        </div>
      )}
      {/* ATM holds the lock */}
      {frame >= 176 && frame < 380 && (
        <div style={{ position: "absolute", left: 60, top: 1110, display: "flex", alignItems: "center", gap: 12, opacity: 1 - ease(frame, 360, 380) }}>
          <Pill color={theme.accent} size={36}>
            ATM: شغال..
          </Pill>
          {frame >= 336 && <Check ok size={60} />}
        </div>
      )}
      {/* Phone waits in the queue */}
      {frame >= 220 && (
        <div style={{ position: "absolute", left: mobX, top: 1110, display: "flex", alignItems: "center", gap: 12, transform: "translateX(-50%)" }}>
          <Pill color={theme.warm} size={36}>
            موبايل
          </Pill>
          {frame < 380 && <Hourglass t={frame} size={50} />}
          {frame >= 420 && <Check ok={false} size={60} />}
        </div>
      )}
      {frame >= 250 && frame < 330 && (
        <At center y={1260}>
          <Kicker delay={250} size={50} color={theme.warm}>
            الطلب التاني مستني دوره في الطابور..
          </Kicker>
        </At>
      )}
      <At center y={1260}>
        <Kicker delay={424} size={52} color={RED}>
          لقى الرصيد صفر ← مرفوض
        </Kicker>
      </At>
    </SceneOut>
  );
};

// ================= 7. Atomic update =================
const ATOMIC: Tok[][] = [
  [["kw", "UPDATE"], ["p", " accounts"]],
  [["kw", "SET"], ["p", " balance = balance - "], ["str", "1000"]],
  [["kw", "WHERE"], ["p", " id = 1"]],
  [["p", "  "], ["kw", "AND"], ["p", " balance >= "], ["str", "1000"], ["p", ";"]],
];
const CHECK_ROWS: Tok[][] = [
  [["kw", "if"], ["p", " result."], ["fn", "rowcount"], ["p", " == "], ["str", "0"], ["p", ":"]],
  [["p", "    "], ["fn", "reject"], ["p", "("], ["str", '"insufficient funds"'], ["p", ")"]],
];

const Atomic: React.FC = () => {
  const frame = useF();
  const phase2 = ease(frame, 392, 408);
  const go = ease(frame, 220, 260, Easing.inOut(Easing.quad));
  return (
    <SceneOut dur={SCENES.atomic[1]}>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - phase2 }}>
        <Header n="الحل التاني" title="Atomic Update" color={theme.warm} />
        <At center y={445}>
          <Slam delay={30} style={{ ...AR, fontSize: 46, fontWeight: 700, color: "#fff" }}>
            مبنقراش الرصيد في الكود أصلاً
          </Slam>
        </At>
        <At center y={540} style={{ opacity: ease(frame, 50, 60) }}>
          <CodeEditor lines={ATOMIC} start={60} cps={1.1} title="transfer.sql" width={980} fontSize={36} highlightLine={{ line: 3, from: 150, to: 210 }} />
        </At>
        <At center y={925}>
          <Slam delay={150} style={{ display: "flex", alignItems: "center", gap: 16, direction: "rtl" }}>
            <Atom size={80} spin={frame * 4} />
            <div style={{ ...AR, fontSize: 46, fontWeight: 900, color: theme.accent }}>خصم + شرط في خطوة واحدة مابتتجزأش</div>
          </Slam>
        </At>
        {/* Both hit at the same time */}
        <div style={{ position: "absolute", left: 450, top: 1040, opacity: ease(frame, 210, 220) }}>
          <DB size={180} label={<>balance<br />{frame >= 262 ? 0 : 1000}</>} glow={frame >= 258 && frame < 275 ? 1 : 0} />
        </div>
        {frame >= 210 && frame < 300 && (
          <>
            <div style={{ position: "absolute", top: 1100, left: 40 + go * 280, opacity: 1 - ease(frame, 262, 270) }}>
              <Pill color={theme.accent} size={34}>ATM</Pill>
            </div>
            <div style={{ position: "absolute", top: 1100, left: 860 - go * 260, opacity: 1 - ease(frame, 262, 270) }}>
              <Pill color={theme.warm} size={34}>موبايل</Pill>
            </div>
          </>
        )}
        {frame >= 280 && (
          <div style={{ position: "absolute", left: 40, top: 1110, display: "flex", alignItems: "center", gap: 10, transform: `scale(${Math.min(1, (frame - 280) / 8)})` }}>
            <Check ok size={64} />
            <Pill color="#fff" mono size={28}>rows: 1</Pill>
          </div>
        )}
        {frame >= 310 && (
          <div style={{ position: "absolute", right: 40, top: 1110, display: "flex", alignItems: "center", gap: 10, transform: `scale(${Math.min(1, (frame - 310) / 8)})` }}>
            <Pill color="#fff" mono size={28}>rows: 0</Pill>
            <Check ok={false} size={64} />
          </div>
        )}
        <At center y={1310}>
          <Kicker delay={330} size={50}>
            اللي وصل الأول خصم.. والتاني الشرط فشل
          </Kicker>
        </At>
      </div>
      {/* Phase 2: must check affected rows */}
      <div style={{ position: "absolute", inset: 0, opacity: phase2 }}>
        <At center y={330}>
          <Slam delay={400} style={{ ...AR, fontSize: 120, fontWeight: 900, color: theme.warm }}>
            ⚠ خلي بالك
          </Slam>
        </At>
        <At center y={520}>
          <Kicker delay={412} size={56}>
            لازم تشيك الداتابيز عدّلت كام صف
          </Kicker>
        </At>
        <At center y={720} style={{ opacity: ease(frame, 425, 435) }}>
          <CodeEditor lines={CHECK_ROWS} start={430} cps={1.4} title="withdraw.py" width={980} fontSize={36} />
        </At>
        <At center y={1020}>
          <Slam delay={500} style={{ display: "flex", alignItems: "center", gap: 16, direction: "rtl" }}>
            <Pill color={RED} size={44} style={{ color: "#fff" }}>
              0 صفوف = ارفض العملية
            </Pill>
          </Slam>
        </At>
        <At center y={1170}>
          <Kicker delay={530} size={48} color={theme.muted}>
            من غيرها الكود هيفتكر إن الخصم نجح!
          </Kicker>
        </At>
      </div>
    </SceneOut>
  );
};

// ================= 8. Impossible + optimistic teaser =================
const Impossible: React.FC = () => {
  const frame = useF();
  const p2 = ease(frame, 140, 156);
  const hit = ease(frame, 30, 52, Easing.in(Easing.quad));
  const back = frame > 52 ? ease(frame, 52, 72, Easing.out(Easing.cubic)) : 0;
  return (
    <SceneOut dur={SCENES.impossible[1]}>
      <div style={{ position: "absolute", inset: 0, opacity: 1 - p2 }}>
        <At center y={300}>
          <Slam delay={0} style={{ ...AR, fontSize: 170, fontWeight: 900, color: GREEN, lineHeight: 1.1 }}>
            مستحيل
          </Slam>
          <Kicker delay={10} size={64}>
            الطلبين يعدّوا مع بعض
          </Kicker>
        </At>
        <div style={{ position: "absolute", left: 480, top: 820 }}>
          <Lock size={130} />
        </div>
        <div style={{ position: "absolute", top: 870, left: 40 + hit * 300 - back * 120 }}>
          <Pill color={theme.accent} size={34}>ATM</Pill>
        </div>
        <div style={{ position: "absolute", top: 870, left: 860 - hit * 230 + back * 120 }}>
          <Pill color={theme.warm} size={34}>موبايل</Pill>
        </div>
        <At center y={1120}>
          <Kicker delay={64} size={52} color={theme.muted}>
            حتى لو في نفس الملّي ثانية
          </Kicker>
        </At>
      </div>
      <div style={{ position: "absolute", inset: 0, opacity: p2 }}>
        <At center y={480}>
          <Kicker delay={150} size={56} color={theme.muted}>
            وفيه حلول تانية زي
          </Kicker>
        </At>
        <At center y={620}>
          <Slam delay={160}>
            <div style={{ ...MONO, fontSize: 76, color: theme.primary, background: "#1b1838", border: `5px solid ${theme.primary}`, borderRadius: 30, padding: "18px 40px" }}>Optimistic Locking</div>
          </Slam>
        </At>
        <At center y={860}>
          <Kicker delay={182} size={58}>
            عايزينها في فيديو لوحده؟
          </Kicker>
          <Slam delay={196} style={{ marginTop: 24 }}>
            <Pill color={theme.warm} size={50}>
              قولولي في الكومنتات
            </Pill>
          </Slam>
        </At>
      </div>
    </SceneOut>
  );
};

// ================= 9. Challenge + CTA =================
const Thumb: React.FC<{ size: number; on: boolean }> = ({ size, on }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={46} fill={on ? theme.accent : "#1b1838"} stroke={INK} strokeWidth={5} />
    <path d="M 30 48 L 30 76 L 40 76 L 40 48 Z M 44 76 L 68 76 Q 74 76 75 70 L 79 52 Q 80 46 74 46 L 58 46 L 61 32 Q 62 24 55 24 L 44 46 Z" fill="#fff" />
  </svg>
);

const Challenge: React.FC = () => {
  const frame = useF();
  const subT = ease(frame, 360, 366);
  const cursor = ease(frame, 320, 356, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <At center y={260}>
        <Kicker color={theme.warm} size={66}>
          سؤال للناس التقيلة
        </Kicker>
      </At>
      <div style={{ position: "absolute", top: 400, left: 0, right: 0, display: "flex", justifyContent: "space-around" }}>
        {[
          ["Transfer", theme.accent, 20],
          ["Accounts", theme.warm, 34],
          ["ATM", theme.primary, 48],
        ].map(([n, c, d]) => (
          <Slam key={n as string} delay={d as number} from="up">
            <ServiceBox name={n as string} color={c as string} />
          </Slam>
        ))}
      </div>
      <svg width={1080} height={80} style={{ position: "absolute", top: 440, opacity: ease(frame, 60, 70) }}>
        <line x1={290} y1={30} x2={420} y2={30} stroke="#fff" strokeWidth={4} strokeDasharray="12 10" strokeDashoffset={-frame * 2} />
        <line x1={660} y1={30} x2={790} y2={30} stroke="#fff" strokeWidth={4} strokeDasharray="12 10" strokeDashoffset={-frame * 2} />
      </svg>
      {frame >= 90 && (
        <div style={{ position: "absolute", left: 480, top: 600, transform: `scale(${Math.min(1, (frame - 90) / 8)})` }}>
          <Lock size={80} />
        </div>
      )}
      <At center y={790}>
        <Slam delay={104} style={{ ...AR, fontSize: 52, fontWeight: 900, color: "#fff", background: RED, padding: "8px 30px", borderRadius: 20 }}>
          قفل داتابيز واحدة مش هيكفي!
        </Slam>
      </At>
      <At center y={920}>
        <Kicker delay={150} size={70}>
          هنمنع الـ Race Condition إزاي؟
        </Kicker>
      </At>
      <At center y={1110}>
        <Slam delay={220} style={{ display: "flex", alignItems: "center", gap: 18, direction: "rtl" }}>
          <svg width={80} height={80} viewBox="0 0 100 100">
            <path d="M 12 16 L 88 16 Q 94 16 94 22 L 94 64 Q 94 70 88 70 L 40 70 L 22 88 L 24 70 L 12 70 Q 6 70 6 64 L 6 22 Q 6 16 12 16 Z" fill="#fff" stroke={INK} strokeWidth={5} />
            {[34, 50].map((y) => (
              <rect key={y} x={22} y={y - 4} width={56} height={8} rx={4} fill={INK} />
            ))}
          </svg>
          <div style={{ ...AR, fontSize: 56, fontWeight: 900, color: "#fff" }}>اكتبلي في الكومنتات</div>
        </Slam>
      </At>
      {/* Like + Subscribe */}
      <At center y={1260}>
        <Slam delay={280} style={{ display: "flex", alignItems: "center", gap: 30 }}>
          <Thumb size={110} on={frame >= 300} />
          <div
            style={{
              ...MONO,
              fontSize: 48,
              color: "#fff",
              background: subT > 0.5 ? "#4d4878" : "#e0322f",
              padding: "18px 44px",
              borderRadius: 999,
              boxShadow: "0 8px 0 #141020",
              transform: `scale(${1 - Math.sin(subT * Math.PI) * 0.1})`,
            }}
          >
            {subT > 0.5 ? "Subscribed" : "Subscribe"}
          </div>
        </Slam>
        <Slam delay={296} from="up" style={{ ...MONO, fontSize: 46, color: theme.accent, marginTop: 20 }}>
          Code With D
        </Slam>
      </At>
      {/* Cursor clicks subscribe */}
      {frame >= 316 && (
        <svg width={70} height={90} viewBox="0 0 40 52" style={{ position: "absolute", left: 1000 - cursor * 330, top: 1500 - cursor * 200 }}>
          <path d="M 4 2 L 4 40 L 14 31 L 21 48 L 28 45 L 21 29 L 34 28 Z" fill="#fff" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        </svg>
      )}
    </AbsoluteFill>
  );
};

export const RaceConditionShort: React.FC = () => {
  const parts: [keyof typeof SCENES, React.FC][] = [
    ["hook", Hook],
    ["ifEnough", IfEnough],
    ["traffic", Traffic],
    ["steps", Steps],
    ["gap", Gap],
    ["pessimistic", Pessimistic],
    ["atomic", Atomic],
    ["impossible", Impossible],
    ["challenge", Challenge],
  ];
  return (
    <AbsoluteFill>
      <MotionBg />
      {TIMELINE.map(({ k, from, len, scale }) => {
        const C = parts.find((p) => p[0] === k)![1];
        return (
          <Sequence key={k} from={from} durationInFrames={len}>
            <TimeScale.Provider value={scale}>
              <C />
            </TimeScale.Provider>
          </Sequence>
        );
      })}
      <Audio src={staticFile(VO_FILE)} />
    </AbsoluteFill>
  );
};
