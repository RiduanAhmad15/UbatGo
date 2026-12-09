type MascotProps = { className?: string; version?: string };

/** Original UbatGo mascot: Atuk (grandfather in a black songkok) and his grandson in a "Z" cap holding a capsule. */
export function Mascot({ className, version }: MascotProps) {
  return (
    <svg
      viewBox="0 0 340 240"
      className={className}
      role="img"
      aria-label="A smiling grandfather wearing a black songkok and white t-shirt, beside his grandson in a blue cap with a Z on it, holding a medicine capsule"
    >
      {/* backdrop */}
      <ellipse cx="170" cy="150" rx="160" ry="86" fill="#E8F7FE" />
      <circle cx="58" cy="58" r="10" fill="#FB923C" opacity="0.35" />
      <circle cx="292" cy="44" r="7" fill="#4A6B9D" opacity="0.35" />
      <circle cx="310" cy="120" r="5" fill="#38BDF8" opacity="0.5" />

      {/* ===== Grandfather ===== */}
      <g>
        {/* body / white t-shirt */}
        <path d="M70 240 C70 186 96 166 140 166 C184 166 210 186 210 240 Z" fill="#FFFFFF" stroke="#D7E3EA" strokeWidth="3" />
        <path d="M118 167 Q140 186 162 167" fill="none" stroke="#D7E3EA" strokeWidth="3" strokeLinecap="round" />
        {/* neck */}
        <rect x="126" y="148" width="28" height="22" rx="10" fill="#C98B5E" />
        {/* ears */}
        <ellipse cx="94" cy="112" rx="9" ry="13" fill="#C98B5E" />
        <ellipse cx="186" cy="112" rx="9" ry="13" fill="#C98B5E" />
        {/* face */}
        <ellipse cx="140" cy="110" rx="46" ry="50" fill="#D99A6C" />
        {/* grey side hair */}
        <path d="M95 92 Q98 76 108 70" stroke="#D6D9DE" strokeWidth="8" strokeLinecap="round" fill="none" />
        <path d="M185 92 Q182 76 172 70" stroke="#D6D9DE" strokeWidth="8" strokeLinecap="round" fill="none" />
        {/* black songkok */}
        <path d="M96 76 L100 42 Q140 30 180 42 L184 76 Q140 66 96 76 Z" fill="#14181F" />
        <ellipse cx="140" cy="40" rx="40" ry="7" fill="#262C36" />
        <path d="M104 70 Q140 62 176 70" stroke="#3A414D" strokeWidth="2" fill="none" />
        {/* cheeks */}
        <circle cx="114" cy="124" r="8" fill="#F28C7A" opacity="0.45" />
        <circle cx="166" cy="124" r="8" fill="#F28C7A" opacity="0.45" />
        {/* eyebrows */}
        <path d="M112 94 Q121 89 130 94" stroke="#E6E8EB" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M150 94 Q159 89 168 94" stroke="#E6E8EB" strokeWidth="5" strokeLinecap="round" fill="none" />
        {/* smiling eyes */}
        <path d="M114 108 Q121 101 128 108" stroke="#2B2B2B" strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M152 108 Q159 101 166 108" stroke="#2B2B2B" strokeWidth="4" strokeLinecap="round" fill="none" />
        {/* nose */}
        <path d="M140 110 Q146 122 138 125" stroke="#B87A50" strokeWidth="3" strokeLinecap="round" fill="none" />
        {/* moustache */}
        <path d="M118 134 Q130 126 140 132 Q150 126 162 134 Q150 140 140 136 Q130 140 118 134 Z" fill="#E6E8EB" />
        {/* warm smile */}
        <path d="M124 142 Q140 156 156 142" stroke="#7A3B2E" strokeWidth="4" strokeLinecap="round" fill="none" />
      </g>

      {/* ===== Grandson with "Z" cap ===== */}
      <g>
        {/* body / green t-shirt */}
        <path d="M210 240 C210 204 226 190 254 190 C282 190 298 204 298 240 Z" fill="#4A6B9D" />
        <path d="M244 191 Q254 200 264 191" fill="none" stroke="#0B8A58" strokeWidth="3" strokeLinecap="round" />
        {/* version number printed on the shirt */}
        {version && (
          <text x="254" y="222" textAnchor="middle" fontFamily="Nunito, ui-rounded, sans-serif" fontSize="13" fontWeight="900" fill="#FFFFFF">
            v{version}
          </text>
        )}
        {/* neck */}
        <rect x="246" y="176" width="16" height="18" rx="7" fill="#B8774D" />
        {/* ears */}
        <ellipse cx="225" cy="150" rx="6" ry="9" fill="#C98758" />
        <ellipse cx="283" cy="150" rx="6" ry="9" fill="#C98758" />
        {/* face */}
        <ellipse cx="254" cy="150" rx="29" ry="31" fill="#D4925F" />
        {/* short hair at the sides */}
        <path d="M226 138 Q228 124 236 120" stroke="#2C1E16" strokeWidth="7" strokeLinecap="round" fill="none" />
        <path d="M282 138 Q280 124 272 120" stroke="#2C1E16" strokeWidth="7" strokeLinecap="round" fill="none" />
        {/* cap crown */}
        <path d="M222 128 Q224 96 254 94 Q284 96 286 128 Z" fill="#38BDF8" />
        <path d="M254 94 L254 128" stroke="#1E9FD8" strokeWidth="2" />
        <circle cx="254" cy="95" r="3.5" fill="#1E9FD8" />
        {/* cap brim */}
        <path d="M220 128 Q254 120 300 130 Q302 137 292 138 Q256 132 222 136 Z" fill="#1E9FD8" />
        {/* "Z" badge */}
        <circle cx="240" cy="112" r="11" fill="#FFFFFF" />
        <path d="M234.5 106 H245.5 L234.5 118 H245.5" stroke="#FB923C" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {/* cheeks */}
        <circle cx="238" cy="160" r="6" fill="#F28C7A" opacity="0.5" />
        <circle cx="270" cy="160" r="6" fill="#F28C7A" opacity="0.5" />
        {/* eyes */}
        <circle cx="243" cy="148" r="4" fill="#2B2B2B" />
        <circle cx="265" cy="148" r="4" fill="#2B2B2B" />
        <circle cx="244.5" cy="146.5" r="1.3" fill="#FFFFFF" />
        <circle cx="266.5" cy="146.5" r="1.3" fill="#FFFFFF" />
        {/* big grin */}
        <path d="M242 163 Q254 175 266 163 Z" fill="#7A3B2E" />
        <path d="M245 164 Q254 168 263 164" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        {/* arm holding capsule */}
        <path d="M290 214 Q306 196 300 178" stroke="#D4925F" strokeWidth="11" strokeLinecap="round" fill="none" />
        <g transform="rotate(-35 304 166)">
          <rect x="286" y="156" width="36" height="20" rx="10" fill="#FB923C" />
          <path d="M304 156 H312 A10 10 0 0 1 312 176 H304 Z" fill="#FFFFFF" />
          <rect x="286" y="156" width="36" height="20" rx="10" fill="none" stroke="#E07722" strokeWidth="2" />
          <rect x="291" y="160" width="9" height="3.5" rx="1.75" fill="#FFFFFF" opacity="0.6" />
        </g>
        {/* little heart */}
        <path d="M318 132 C318 126 326 126 326 132 C326 126 334 126 334 132 C334 139 326 143 326 146 C326 143 318 139 318 132 Z" fill="#FB923C" />
      </g>
    </svg>
  );
}
