import { theme } from "./theme";

// Flat channel-style icons as SVG components. Sizes are in px; colors follow theme.

const INK = "#141020";

export const ATM: React.FC<{ size?: number; screen?: React.ReactNode; bills?: number; tap?: number }> = ({
  size = 360,
  screen,
  bills = 0,
  tap = 0,
}) => (
  <svg width={size} height={size * 1.25} viewBox="0 0 200 250" style={{ overflow: "visible" }}>
    <rect x={10} y={10} width={180} height={230} rx={22} fill="#2a2752" stroke={INK} strokeWidth={6} />
    <rect x={10} y={10} width={180} height={40} rx={22} fill={theme.primary} stroke={INK} strokeWidth={6} />
    <text x={100} y={39} textAnchor="middle" fontFamily="Cairo" fontWeight={900} fontSize={24} fill="#fff">
      ATM
    </text>
    <rect x={30} y={62} width={140} height={72} rx={10} fill="#0d0d1f" stroke={INK} strokeWidth={4} />
    <foreignObject x={30} y={62} width={140} height={72}>
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Cairo", fontWeight: 900, color: "#fff", fontSize: 20, direction: "rtl", textAlign: "center" }}>
        {screen}
      </div>
    </foreignObject>
    {[0, 1, 2].map((r) =>
      [0, 1, 2].map((c) => (
        <rect key={`${r}${c}`} x={48 + c * 22} y={146 + r * 18} width={16} height={12} rx={3} fill="#4d4878" />
      )),
    )}
    {/* Green confirm key with tap ripple */}
    <rect x={122} y={146} width={36} height={48} rx={6} fill="#28c840" stroke={INK} strokeWidth={3} />
    {tap > 0 && <circle cx={140} cy={170} r={10 + tap * 40} fill="none" stroke="#fff" strokeWidth={5} opacity={1 - tap} />}
    {/* Cash slot + bills sliding out */}
    <rect x={50} y={212} width={100} height={10} rx={5} fill={INK} />
    {bills > 0 &&
      [0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${60 + i * 6} ${214 + bills * (40 + i * 14)})`}>
          <rect width={80} height={36} rx={4} fill="#5cc97a" stroke={INK} strokeWidth={3} />
          <circle cx={40} cy={18} r={9} fill="none" stroke="#2e8a4a" strokeWidth={3} />
        </g>
      ))}
  </svg>
);

export const Phone: React.FC<{ size?: number; screen?: React.ReactNode; tap?: number }> = ({ size = 220, screen, tap = 0 }) => (
  <svg width={size} height={size * 1.9} viewBox="0 0 120 228" style={{ overflow: "visible" }}>
    <rect x={6} y={6} width={108} height={216} rx={20} fill="#1b1838" stroke={INK} strokeWidth={6} />
    <rect x={14} y={24} width={92} height={170} rx={8} fill="#0d0d1f" />
    <rect x={46} y={12} width={28} height={6} rx={3} fill="#4d4878" />
    <foreignObject x={14} y={24} width={92} height={170}>
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: "Cairo", fontWeight: 900, color: "#fff", fontSize: 15, direction: "rtl", textAlign: "center", gap: 6 }}>
        {screen}
      </div>
    </foreignObject>
    {tap > 0 && <circle cx={60} cy={150} r={8 + tap * 34} fill="none" stroke="#fff" strokeWidth={4} opacity={1 - tap} />}
  </svg>
);

export const DB: React.FC<{ size?: number; color?: string; label?: React.ReactNode; glow?: number }> = ({
  size = 220,
  color = theme.accent,
  label,
  glow = 0,
}) => (
  <svg width={size} height={size * 1.15} viewBox="0 0 120 138" style={{ overflow: "visible", filter: glow ? `drop-shadow(0 0 ${glow * 30}px ${color})` : undefined }}>
    <path d="M 10 22 L 10 112 A 50 16 0 0 0 110 112 L 110 22" fill="#1b1838" stroke={INK} strokeWidth={5} />
    {[52, 82].map((y) => (
      <path key={y} d={`M 10 ${y} A 50 16 0 0 0 110 ${y}`} fill="none" stroke={color} strokeWidth={4} opacity={0.6} />
    ))}
    <ellipse cx={60} cy={22} rx={50} ry={16} fill={color} stroke={INK} strokeWidth={5} />
    <foreignObject x={10} y={40} width={100} height={84}>
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "JetBrains Mono", fontWeight: 700, color: "#fff", fontSize: 17, textAlign: "center", lineHeight: 1.2 }}>
        <div>{label}</div>
      </div>
    </foreignObject>
  </svg>
);

export const Lock: React.FC<{ size?: number; open?: number; color?: string }> = ({ size = 120, open = 0, color = theme.warm }) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 100 120" style={{ overflow: "visible" }}>
    <path
      d="M 28 52 L 28 34 A 22 22 0 0 1 72 34 L 72 52"
      fill="none"
      stroke={INK}
      strokeWidth={14}
      transform={`translate(0 ${-open * 16}) rotate(${open * -25} 28 52)`}
      strokeLinecap="round"
    />
    <path
      d="M 28 52 L 28 34 A 22 22 0 0 1 72 34 L 72 52"
      fill="none"
      stroke="#d8d4ff"
      strokeWidth={7}
      transform={`translate(0 ${-open * 16}) rotate(${open * -25} 28 52)`}
      strokeLinecap="round"
    />
    <rect x={12} y={50} width={76} height={62} rx={12} fill={color} stroke={INK} strokeWidth={6} />
    <circle cx={50} cy={76} r={8} fill={INK} />
    <rect x={46} y={78} width={8} height={18} rx={4} fill={INK} />
  </svg>
);

export const Hourglass: React.FC<{ size?: number; t: number }> = ({ size = 70, t }) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 60 78" style={{ transform: `rotate(${Math.floor(t / 45) % 2 === 1 ? 180 : 0}deg)` }}>
    <rect x={6} y={2} width={48} height={8} rx={4} fill={theme.warm} />
    <rect x={6} y={68} width={48} height={8} rx={4} fill={theme.warm} />
    <path d="M 12 10 L 48 10 L 32 39 L 48 68 L 12 68 L 28 39 Z" fill="none" stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
    <path d={`M ${18 + (t % 45) / 4} 14 L ${42 - (t % 45) / 4} 14 L 30 36 Z`} fill={theme.warm} />
    <path d={`M 30 ${66 - ((t % 45) / 45) * 14} L ${18} 66 L 42 66 Z`} fill={theme.warm} />
  </svg>
);

export const Check: React.FC<{ size?: number; ok: boolean }> = ({ size = 80, ok }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx={50} cy={50} r={44} fill={ok ? "#28c840" : "#ff3355"} stroke={INK} strokeWidth={6} />
    {ok ? (
      <path d="M 28 52 L 44 68 L 74 34" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
    ) : (
      <path d="M 32 32 L 68 68 M 68 32 L 32 68" fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" />
    )}
  </svg>
);

export const Atom: React.FC<{ size?: number; spin: number }> = ({ size = 120, spin }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    {[0, 60, 120].map((r) => (
      <ellipse key={r} cx={50} cy={50} rx={44} ry={16} fill="none" stroke={theme.accent} strokeWidth={5} transform={`rotate(${r + spin} 50 50)`} />
    ))}
    <circle cx={50} cy={50} r={10} fill={theme.warm} stroke={INK} strokeWidth={3} />
  </svg>
);

export const ServiceBox: React.FC<{ name: string; color: string }> = ({ name, color }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
    <div
      style={{
        fontFamily: "JetBrains Mono",
        fontWeight: 700,
        fontSize: 30,
        color: "#fff",
        background: "#1b1838",
        border: `4px solid ${color}`,
        borderRadius: 20,
        padding: "16px 22px",
        boxShadow: `0 0 30px ${color}44`,
      }}
    >
      {name}
    </div>
    <DB size={110} color={color} />
  </div>
);
