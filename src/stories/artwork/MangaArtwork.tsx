import React, { useId } from 'react';

/**
 * Storybook-only authentic manga & Webtoon vector artwork (never bundled in the library dist).
 * Built with deterministic monochrome ink, screentone halftone patterns, speed lines, and
 * full-color cinematic Webtoon illustrations so every layout showcase reflects real publishing quality.
 */

export const VerticalBalloon: React.FC<{
    text: string;
    variant?: 'normal' | 'shout' | 'narration';
    dark?: boolean;
    style?: React.CSSProperties;
}> = ({ text, variant = 'normal', dark = false, style }) => {
    if (variant === 'narration') {
        return (
            <div
                style={{
                    writingMode: 'vertical-rl',
                    textOrientation: 'upright',
                    background: dark ? '#0b0f19' : '#ffffff',
                    color: dark ? '#f8fafc' : '#111111',
                    border: `2px solid ${dark ? '#f8fafc' : '#111111'}`,
                    padding: '10px 8px',
                    fontFamily: '"Yu Mincho", "Hiragino Mincho ProN", serif',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    lineHeight: 1.55,
                    letterSpacing: '0.08em',
                    boxShadow: '2px 2px 0 rgba(0,0,0,0.2)',
                    ...style,
                }}
            >
                {text}
            </div>
        );
    }

    const isShout = variant === 'shout';
    return (
        <div
            style={{
                writingMode: 'vertical-rl',
                textOrientation: 'upright',
                background: '#ffffff',
                color: '#111111',
                border: `${isShout ? 3 : 2.2}px solid #111111`,
                borderRadius: isShout ? '18% 28% 22% 30%' : '50% / 44%',
                padding: isShout ? '16px 14px' : '16px 12px',
                fontFamily: '"Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif',
                fontSize: isShout ? '0.92rem' : '0.78rem',
                fontWeight: isShout ? 900 : 700,
                lineHeight: 1.4,
                letterSpacing: '0.06em',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                boxShadow: isShout ? '0 0 0 3px #ffffff' : undefined,
                ...style,
            }}
        >
            {text}
        </div>
    );
};

export const MangaSfx: React.FC<{
    text: string;
    color?: string;
    outline?: string;
    size?: string;
    rotate?: number;
    vertical?: boolean;
    style?: React.CSSProperties;
}> = ({
    text,
    color = '#111111',
    outline = '#ffffff',
    size = '2.2rem',
    rotate = -10,
    vertical = false,
    style,
}) => (
    <div
        style={{
            fontFamily: '"Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif',
            fontWeight: 900,
            fontSize: size,
            lineHeight: 0.95,
            letterSpacing: '-0.06em',
            color,
            writingMode: vertical ? 'vertical-rl' : undefined,
            transform: `rotate(${rotate}deg) skewX(-10deg)`,
            WebkitTextStroke: `5px ${outline}`,
            paintOrder: 'stroke fill',
            textShadow: `3px 3px 0 ${color === '#111111' ? 'rgba(0,0,0,0.22)' : '#111111'}`,
            userSelect: 'none',
            whiteSpace: 'nowrap',
            ...style,
        }}
    >
        {text}
    </div>
);

/** Monochrome Shonen rooftop night sky with halftone screentone, moon, utility pole, and silhouettes */
export const ShonenRooftopArt: React.FC = () => {
    const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
    return (
        <svg
            viewBox="0 0 600 320"
            preserveAspectRatio="xMidYMid slice"
            style={{ width: '100%', height: '100%', display: 'block' }}
        >
            <defs>
                <pattern id={`tone-${uid}`} width="6" height="6" patternUnits="userSpaceOnUse">
                    <circle cx="3" cy="3" r="1.45" fill="#111111" opacity="0.32" />
                </pattern>
                <pattern id={`dense-${uid}`} width="4" height="4" patternUnits="userSpaceOnUse">
                    <circle cx="2" cy="2" r="1.25" fill="#111111" opacity="0.58" />
                </pattern>
                <linearGradient id={`sky-${uid}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0b0f19" />
                    <stop offset="48%" stopColor="#334155" />
                    <stop offset="100%" stopColor="#e2e8f0" />
                </linearGradient>
            </defs>
            <rect width="600" height="320" fill={`url(#sky-${uid})`} />
            <rect width="600" height="220" fill={`url(#tone-${uid})`} />
            {/* Dramatic speed streaks across night sky */}
            {Array.from({ length: 24 }, (_, i) => (
                <line
                    key={i}
                    x1={-20}
                    y1={14 + i * 11}
                    x2={620}
                    y2={i * 11 - 16}
                    stroke="#ffffff"
                    strokeWidth={i % 3 === 0 ? 1.4 : 0.6}
                    opacity={0.22}
                />
            ))}
            {/* Full moon */}
            <circle cx="155" cy="92" r="46" fill="#ffffff" stroke="#111111" strokeWidth="2.5" />
            <circle cx="144" cy="84" r="14" fill={`url(#tone-${uid})`} />
            {/* Distant Tokyo skyline silhouettes */}
            <path
                d="M0 320 L0 218 L42 218 L42 184 L88 184 L88 232 L126 232 L126 168 L178 168 L178 214 L232 214 L232 152 L286 152 L286 220 L345 220 L345 178 L410 178 L410 212 L472 212 L472 160 L542 160 L542 204 L600 204 L600 320 Z"
                fill="#0f172a"
            />
            {/* Lit windows */}
            {[56, 66, 138, 154, 246, 260, 358, 376, 488, 504].map((x, idx) => (
                <rect
                    key={idx}
                    x={x}
                    y={182 + (idx % 3) * 16}
                    width="7"
                    height="10"
                    fill="#ffffff"
                    opacity="0.82"
                />
            ))}
            {/* Utility pole and sagging power lines */}
            <rect x="448" y="42" width="11" height="278" fill="#090c14" />
            <rect x="420" y="72" width="66" height="6" fill="#090c14" />
            <rect x="428" y="96" width="50" height="5" fill="#090c14" />
            <path
                d="M0 112 Q220 148 452 75 Q525 110 600 94"
                fill="none"
                stroke="#090c14"
                strokeWidth="2"
            />
            <path
                d="M0 132 Q220 174 452 98 Q525 130 600 118"
                fill="none"
                stroke="#090c14"
                strokeWidth="1.5"
            />
            {/* Foreground rooftop railing & lone swordsman silhouette */}
            <rect x="0" y="256" width="600" height="64" fill={`url(#dense-${uid})`} />
            <line x1="0" y1="256" x2="600" y2="256" stroke="#111111" strokeWidth="4" />
            <path
                d="M276 260 L282 214 L294 198 L292 184 Q300 172 310 184 L308 198 L322 214 L334 252 L316 260 Z"
                fill="#090c14"
            />
            {/* Wind-swept coat tails & katana scabbard */}
            <path d="M294 214 L242 238 L266 254 L296 232 Z" fill="#090c14" />
            <line x1="254" y1="234" x2="352" y2="210" stroke="#ffffff" strokeWidth="3.5" />
            <line x1="254" y1="234" x2="352" y2="210" stroke="#111111" strokeWidth="1.5" />
        </svg>
    );
};

/** High-speed radial concentration lines + gleaming katana blade draw */
export const KatanaFlashArt: React.FC<{ dark?: boolean }> = ({ dark = false }) => {
    const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
    const cx = 240;
    const cy = 190;
    const rays = Array.from({ length: 68 }, (_, i) => {
        const angle = (i / 68) * Math.PI * 2;
        const inner = 78 + (i % 5) * 14;
        const outer = 380;
        const spread = i % 4 === 0 ? 0.022 : 0.009;
        const x1 = cx + Math.cos(angle) * inner;
        const y1 = cy + Math.sin(angle) * inner;
        const x2 = cx + Math.cos(angle - spread) * outer;
        const y2 = cy + Math.sin(angle - spread) * outer;
        const x3 = cx + Math.cos(angle + spread) * outer;
        const y3 = cy + Math.sin(angle + spread) * outer;
        return `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} Z`;
    });

    return (
        <svg
            viewBox="0 0 420 380"
            preserveAspectRatio="xMidYMid slice"
            style={{ width: '100%', height: '100%', display: 'block' }}
        >
            <defs>
                <pattern id={`ktone-${uid}`} width="5" height="5" patternUnits="userSpaceOnUse">
                    <circle
                        cx="2.5"
                        cy="2.5"
                        r="1.2"
                        fill={dark ? '#f8fafc' : '#111111'}
                        opacity="0.22"
                    />
                </pattern>
            </defs>
            <rect width="420" height="380" fill={dark ? '#0b0f19' : '#ffffff'} />
            <rect width="420" height="380" fill={`url(#ktone-${uid})`} />
            {rays.map((d, idx) => (
                <path
                    key={idx}
                    d={d}
                    fill={dark ? '#f8fafc' : '#111111'}
                    opacity={dark ? 0.85 : 0.9}
                />
            ))}
            {/* Diagonal gleaming katana blade */}
            <polygon
                points="-20,330 390,34 430,52 12,374"
                fill="#ffffff"
                stroke="#111111"
                strokeWidth="4.5"
            />
            <line x1="16" y1="326" x2="392" y2="54" stroke="#111111" strokeWidth="2" />
            {/* Metallic specular flash star */}
            <path
                d="M242 152 L252 120 L262 152 L298 162 L262 172 L252 204 L242 172 L206 162 Z"
                fill="#ffffff"
                stroke="#111111"
                strokeWidth="2.5"
            />
        </svg>
    );
};

/** Fierce monochrome eyes close-up specifically composed for `<KomaCutIn>` */
export const FierceEyesCutInArt: React.FC = () => (
    <svg
        viewBox="0 0 800 150"
        preserveAspectRatio="xMidYMid slice"
        style={{ width: '100%', height: '100%', display: 'block' }}
    >
        <rect width="800" height="150" fill="#090c14" />
        {/* Horizontal speed lines */}
        {Array.from({ length: 28 }, (_, i) => (
            <line
                key={i}
                x1={0}
                y1={4 + i * 5.2}
                x2={800}
                y2={4 + i * 5.2}
                stroke="#ffffff"
                strokeWidth={i % 4 === 0 ? 2.2 : 0.8}
                opacity={i % 3 === 0 ? 0.45 : 0.18}
            />
        ))}
        {/* Dramatic white cheek/brow ink lighting */}
        <polygon points="150,0 650,0 600,150 200,150" fill="#f8fafc" />
        {/* Sharp inked manga hair strands casting shadow over brow */}
        <polygon points="150,0 245,0 218,86 198,28 176,102 150,48" fill="#090c14" />
        <polygon points="365,0 448,0 422,94 398,42 380,106" fill="#090c14" />
        <polygon points="560,0 650,0 622,90 584,32" fill="#090c14" />
        {/* Right intense eye */}
        <path
            d="M236 66 Q296 42 356 62 L344 92 Q296 102 246 86 Z"
            fill="#ffffff"
            stroke="#090c14"
            strokeWidth="6"
        />
        <ellipse cx="300" cy="72" rx="19" ry="20" fill="#090c14" />
        <circle cx="294" cy="66" r="6" fill="#ffffff" />
        <circle cx="308" cy="79" r="3" fill="#ffffff" />
        <path d="M224 44 L362 50" stroke="#090c14" strokeWidth="8" strokeLinecap="round" />
        {/* Left intense eye */}
        <path
            d="M444 62 Q504 42 564 66 L554 86 Q504 102 456 92 Z"
            fill="#ffffff"
            stroke="#090c14"
            strokeWidth="6"
        />
        <ellipse cx="500" cy="72" rx="19" ry="20" fill="#090c14" />
        <circle cx="494" cy="66" r="6" fill="#ffffff" />
        <circle cx="508" cy="79" r="3" fill="#ffffff" />
        <path d="M438 50 L576 44" stroke="#090c14" strokeWidth="8" strokeLinecap="round" />
        {/* Nose bridge ink hatching */}
        <line x1="400" y1="82" x2="394" y2="128" stroke="#090c14" strokeWidth="3.5" />
    </svg>
);

/**
 * Character figure designed for half-clipped breakout (`escapeEdges={['top']}`):
 * upper head & raised katana burst past the top panel ink border with smooth SVG whiteBacking,
 * while lower torso sits cleanly clipped at the bottom panel frame!
 */
export const SamuraiBreakoutFigure: React.FC<{ width?: number; height?: number }> = ({
    width = 190,
    height = 240,
}) => (
    <svg
        viewBox="0 0 200 260"
        width={width}
        height={height}
        style={{ display: 'block', overflow: 'visible' }}
    >
        {/* Sweeping katana arc breaking far above frame */}
        <path
            d="M18 46 Q92 -6 188 18 Q112 22 24 64 Z"
            fill="#ffffff"
            stroke="#111111"
            strokeWidth="4.5"
            strokeLinejoin="miter"
        />
        {/* Hilt & guard */}
        <rect
            x="136"
            y="42"
            width="12"
            height="44"
            rx="2"
            fill="#111111"
            transform="rotate(-38 142 64)"
        />
        <ellipse cx="128" cy="52" rx="13" ry="5" fill="#111111" transform="rotate(-38 128 52)" />
        {/* Spiky Shonen hero hair & head breaking top border */}
        <path
            d="M66 66 L54 34 L78 46 L94 18 L108 42 L134 26 L128 58 L144 68 L124 84 L74 84 Z"
            fill="#111111"
        />
        <path
            d="M74 68 Q98 62 122 68 L118 104 Q98 116 78 104 Z"
            fill="#ffffff"
            stroke="#111111"
            strokeWidth="3.5"
        />
        {/* Fierce eyes & shouted mouth */}
        <path d="M82 80 L94 84" stroke="#111111" strokeWidth="3" />
        <path d="M114 80 L102 84" stroke="#111111" strokeWidth="3" />
        <circle cx="88" cy="86" r="2.6" fill="#111111" />
        <circle cx="108" cy="86" r="2.6" fill="#111111" />
        <path d="M90 98 Q98 104 106 98 Z" fill="#111111" />
        {/* Billowing haori jacket & shoulder extending down into panel */}
        <path
            d="M52 128 L76 106 L124 106 L156 126 L172 258 L28 258 Z"
            fill="#111111"
            stroke="#111111"
            strokeWidth="3"
        />
        {/* Crisp white collar & sash folds */}
        <polygon points="78,108 98,158 118,108 106,108 98,136 90,108" fill="#ffffff" />
        <path
            d="M62 178 L144 166 L148 186 L58 198 Z"
            fill="#ffffff"
            stroke="#111111"
            strokeWidth="3"
        />
        <line x1="68" y1="126" x2="54" y2="246" stroke="#ffffff" strokeWidth="2.5" opacity="0.6" />
        <line
            x1="138"
            y1="130"
            x2="152"
            y2="246"
            stroke="#ffffff"
            strokeWidth="2.5"
            opacity="0.6"
        />
    </svg>
);

/** Massive double-page climax radial impact burst */
export const ClimaxImpactSpreadArt: React.FC = () => {
    const cx = 420;
    const cy = 290;
    const rays = Array.from({ length: 96 }, (_, i) => {
        const angle = (i / 96) * Math.PI * 2;
        const inner = 115 + (i % 6) * 22;
        const outer = 680;
        const spread = i % 5 === 0 ? 0.025 : 0.008;
        const x1 = cx + Math.cos(angle) * inner;
        const y1 = cy + Math.sin(angle) * inner;
        const x2 = cx + Math.cos(angle - spread) * outer;
        const y2 = cy + Math.sin(angle - spread) * outer;
        const x3 = cx + Math.cos(angle + spread) * outer;
        const y3 = cy + Math.sin(angle + spread) * outer;
        return `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(1)} Z`;
    });

    return (
        <svg
            viewBox="0 0 840 580"
            preserveAspectRatio="xMidYMid slice"
            style={{ width: '100%', height: '100%', display: 'block' }}
        >
            <rect width="840" height="580" fill="#ffffff" />
            {rays.map((d, idx) => (
                <path key={idx} d={d} fill="#090c14" />
            ))}
            {/* Shockwave rings */}
            <circle cx={cx} cy={cy} r="158" fill="#ffffff" stroke="#090c14" strokeWidth="6" />
            <circle
                cx={cx}
                cy={cy}
                r="118"
                fill="none"
                stroke="#090c14"
                strokeWidth="2.5"
                strokeDasharray="16 8"
            />
            {/* Massive diagonal white slash cutting across the entire spread */}
            <polygon
                points="-40,510 880,46 880,126 -40,564"
                fill="#ffffff"
                stroke="#090c14"
                strokeWidth="6"
            />
            <polygon points="-40,528 880,74 880,96 -40,546" fill="#090c14" />
            {/* Flying ink rubble shards */}
            <polygon points="210,160 250,140 236,186" fill="#090c14" />
            <polygon points="620,390 668,368 652,424" fill="#090c14" />
            <polygon points="560,120 594,108 584,142" fill="#090c14" />
            <polygon points="180,380 218,362 204,404" fill="#090c14" />
        </svg>
    );
};

/** Rain flashback monochrome art (designed for `paperTheme="dark"` and `borderStyle="fade"`) */
export const RainFlashbackArt: React.FC = () => (
    <svg
        viewBox="0 0 500 320"
        preserveAspectRatio="xMidYMid slice"
        style={{ width: '100%', height: '100%', display: 'block' }}
    >
        <defs>
            <linearGradient id="rainBg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#090c14" />
                <stop offset="60%" stopColor="#1e293b" />
                <stop offset="100%" stopColor="#090c14" />
            </linearGradient>
        </defs>
        <rect width="500" height="320" fill="url(#rainBg)" />
        {/* Slanted falling rain streaks */}
        {Array.from({ length: 48 }, (_, i) => {
            const x = (i * 19) % 520;
            const y = (i * 37) % 240;
            return (
                <line
                    key={i}
                    x1={x}
                    y1={y}
                    x2={x - 16}
                    y2={y + 68}
                    stroke="#e2e8f0"
                    strokeWidth={i % 4 === 0 ? 1.5 : 0.8}
                    opacity={0.35}
                />
            );
        })}
        {/* Lonely umbrella silhouette */}
        <path d="M168 158 Q250 86 332 158 Z" fill="#020617" stroke="#f8fafc" strokeWidth="2.5" />
        <line x1="250" y1="158" x2="250" y2="262" stroke="#f8fafc" strokeWidth="3" />
        <path d="M226 196 Q250 176 274 196 L284 294 L216 294 Z" fill="#020617" />
        {/* Puddle ripples */}
        <ellipse
            cx="140"
            cy="288"
            rx="44"
            ry="8"
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="1.5"
            opacity="0.55"
        />
        <ellipse
            cx="364"
            cy="276"
            rx="58"
            ry="10"
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="1.2"
            opacity="0.45"
        />
    </svg>
);

/** Full-color neon cyberpunk skyscraper drop illustration for Webtoon hero */
export const WebtoonNeonCityArt: React.FC = () => (
    <svg
        viewBox="0 0 600 540"
        preserveAspectRatio="xMidYMid slice"
        style={{ width: '100%', height: '100%', display: 'block' }}
    >
        <defs>
            <linearGradient id="wtSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#020617" />
                <stop offset="42%" stopColor="#1e1b4b" />
                <stop offset="78%" stopColor="#7c2d12" />
                <stop offset="100%" stopColor="#fb923c" />
            </linearGradient>
            <radialGradient id="wtGlow" cx="50%" cy="62%" r="46%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#020617" stopOpacity="0" />
            </radialGradient>
        </defs>
        <rect width="600" height="540" fill="url(#wtSky)" />
        <rect width="600" height="540" fill="url(#wtGlow)" />
        {/* Stars */}
        {Array.from({ length: 32 }, (_, i) => (
            <circle
                key={i}
                cx={(i * 83 + 29) % 580}
                cy={(i * 47 + 18) % 210}
                r={i % 4 === 0 ? 1.8 : 1}
                fill="#f8fafc"
                opacity={0.75}
            />
        ))}
        {/* Towering vertical perspective skyscrapers */}
        <polygon points="0,120 150,175 130,540 0,540" fill="#0f172a" />
        <polygon points="600,100 445,168 470,540 600,540" fill="#0f172a" />
        <polygon points="155,230 235,248 228,540 140,540" fill="#1e293b" />
        <polygon points="440,220 362,246 372,540 458,540" fill="#1e293b" />
        {/* Glowing neon signs */}
        <rect x="34" y="220" width="22" height="120" rx="3" fill="#0ea5e9" opacity="0.85" />
        <rect x="536" y="196" width="24" height="132" rx="3" fill="#f43f5e" opacity="0.85" />
        <rect x="172" y="294" width="44" height="12" fill="#facc15" opacity="0.9" />
        <rect x="382" y="278" width="42" height="12" fill="#22d3ee" opacity="0.9" />
        {/* Falling speed streaks & glowing silhouette */}
        {Array.from({ length: 24 }, (_, i) => (
            <line
                key={i}
                x1={60 + i * 21}
                y1={0}
                x2={60 + i * 21}
                y2={540}
                stroke="#38bdf8"
                strokeWidth={i % 3 === 0 ? 2 : 0.8}
                opacity={0.22}
            />
        ))}
        {/* Hero falling center silhouette with glowing scarf */}
        <path d="M300 282 Q334 226 376 168 Q342 238 308 294 Z" fill="#f43f5e" />
        <circle cx="298" cy="274" r="14" fill="#020617" stroke="#f8fafc" strokeWidth="2.5" />
        <path
            d="M282 292 L316 292 L326 346 L274 346 Z"
            fill="#020617"
            stroke="#38bdf8"
            strokeWidth="2.5"
        />
    </svg>
);

/** Full-color Webtoon crimson-gold awakening slash art */
export const WebtoonAwakeningArt: React.FC = () => (
    <svg
        viewBox="0 0 600 400"
        preserveAspectRatio="xMidYMid slice"
        style={{ width: '100%', height: '100%', display: 'block' }}
    >
        <defs>
            <radialGradient id="wakeCore" cx="50%" cy="50%" r="55%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="32%" stopColor="#f97316" />
                <stop offset="68%" stopColor="#991b1b" />
                <stop offset="100%" stopColor="#020617" />
            </radialGradient>
        </defs>
        <rect width="600" height="400" fill="url(#wakeCore)" />
        {/* Golden energy shockwaves */}
        {Array.from({ length: 42 }, (_, i) => {
            const rad = (i / 42) * Math.PI * 2;
            const x1 = 300 + Math.cos(rad) * 65;
            const y1 = 200 + Math.sin(rad) * 55;
            const x2 = 300 + Math.cos(rad) * 380;
            const y2 = 200 + Math.sin(rad) * 320;
            return (
                <line
                    key={i}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={i % 2 === 0 ? '#fef08a' : '#ffffff'}
                    strokeWidth={i % 3 === 0 ? 3.5 : 1.2}
                    opacity={0.72}
                />
            );
        })}
        {/* Glowing crimson/gold diagonal blade arc */}
        <path
            d="M-20 324 Q280 180 620 56 Q310 218 -20 364 Z"
            fill="#ffffff"
            stroke="#fef08a"
            strokeWidth="4"
        />
        {/* Awakening silhouette at center */}
        <path
            d="M276 310 L286 208 L268 184 L296 154 L318 176 L338 206 L326 310 Z"
            fill="#020617"
            stroke="#fef08a"
            strokeWidth="3"
        />
        <circle cx="294" cy="176" r="4" fill="#fef08a" />
        <circle cx="310" cy="176" r="4" fill="#fef08a" />
    </svg>
);
