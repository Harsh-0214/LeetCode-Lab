export type Mood = "idle" | "happy" | "sad" | "think";

/** Bit, the mascot: the four colored blocks of the logo, come to life. */
export default function Bit({ mood = "idle", size = 96 }: { mood?: Mood; size?: number }) {
  const mouth = { idle: "M40 62 Q50 69 60 62", happy: "M36 59 Q50 78 64 59 Z", sad: "M40 68 Q50 59 60 68", think: "M43 65 L58 62" }[mood];
  return (
    <svg key={mood} className={`bit bit-${mood} shrink-0`} width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <rect x="27" y="82" width="12" height="13" rx="5" fill="#ffd43b" />
      <rect x="61" y="82" width="12" height="13" rx="5" fill="#ff7a85" />
      <line x1="50" y1="14" x2="50" y2="5" stroke="#9d8cff" strokeWidth="4" strokeLinecap="round" />
      <circle cx="50" cy="5" r="4.5" fill="#ffd43b" />
      <clipPath id="bit-body"><rect x="14" y="13" width="72" height="73" rx="20" /></clipPath>
      <g clipPath="url(#bit-body)">
        <rect x="14" y="13" width="35" height="36" fill="#9d8cff" />
        <rect x="51" y="13" width="35" height="36" fill="#ffd43b" />
        <rect x="14" y="51" width="35" height="36" fill="#5eead4" />
        <rect x="51" y="51" width="35" height="36" fill="#ff7a85" />
      </g>
      {[34, 66].map((x) => (
        <g key={x} className="eye">
          <circle cx={x} cy="40" r="10" fill="#fff" />
          <circle cx={x + (mood === "think" ? 3 : 0)} cy={mood === "think" ? 36 : mood === "sad" ? 43 : 41} r="5" fill="#0c0d12" />
          <circle cx={x + 2} cy="38" r="1.8" fill="#fff" />
        </g>
      ))}
      <path d={mouth} fill={mood === "happy" ? "#0c0d12" : "none"} stroke="#0c0d12" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** The boss of each unit: a bug in the color of its section. */
export function BossBug({ hue, state = "idle", size = 110 }: { hue: string; state?: "idle" | "hurt" | "dead"; size?: number }) {
  return (
    <svg className={`shrink-0 ${state === "hurt" ? "hurt" : state === "dead" ? "defeat" : "bob"}`} width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      {[38, 54, 70].map((y, i) => (
        <g key={y} stroke={hue} strokeWidth="5" strokeLinecap="round" fill="none">
          <path d={`M28 ${y} L12 ${y - 7 + i * 7} L7 ${y + 3 + i * 7}`} />
          <path d={`M72 ${y} L88 ${y - 7 + i * 7} L93 ${y + 3 + i * 7}`} />
        </g>
      ))}
      <path d="M38 22 Q32 8 22 8 M62 22 Q68 8 78 8" stroke={hue} strokeWidth="4" strokeLinecap="round" fill="none" />
      <ellipse cx="50" cy="54" rx="29" ry="34" fill={hue} />
      <path d="M50 44 L50 88" stroke="#0c0d12" strokeOpacity="0.35" strokeWidth="3" />
      {[[38, 64], [62, 64], [41, 78], [59, 78]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="4.5" fill="#0c0d12" opacity="0.3" />)}
      <circle cx="39" cy="38" r="8" fill="#fff" /><circle cx="61" cy="38" r="8" fill="#fff" />
      {state === "dead" ? <path d="M35 34 L43 42 M43 34 L35 42 M57 34 L65 42 M65 34 L57 42" stroke="#0c0d12" strokeWidth="3" /> : <><circle cx="41" cy="39" r="4" fill="#0c0d12" /><circle cx="59" cy="39" r="4" fill="#0c0d12" /></>}
      <path d="M28 28 L44 34 M72 28 L56 34" stroke="#0c0d12" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M42 53 L46 49 L50 53 L54 49 L58 53" stroke="#0c0d12" strokeWidth="3" fill="none" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
