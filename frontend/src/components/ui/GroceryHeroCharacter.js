// components/ui/GroceryHeroCharacter.js
export default function GroceryHeroCharacter({ background = false }) {
    return (
        <div className={background ? "absolute inset-0 w-full h-full" : "relative w-full h-full flex items-center justify-center"}>
            <style>{`
                /* Running cycle (brisk joyful jog towards viewer) */
                @keyframes bodySprint {
                    0%, 50%, 100% { transform: translateY(0) scaleY(0.975); }
                    25%, 75% { transform: translateY(-22px) scaleY(1.015); }
                }
                @keyframes headSprint {
                    0%, 50%, 100% { transform: translateY(6px) rotate(3deg); }
                    25%, 75% { transform: translateY(-4px) rotate(-2deg); }
                }
                @keyframes legSprintL {
                    0% { transform: translateY(0) scaleY(1); }
                    25% { transform: translateY(-42px) scaleY(0.55); }
                    50% { transform: translateY(-10px) scaleY(0.9); }
                    75% { transform: translateY(-4px) scaleY(1); }
                    100% { transform: translateY(0) scaleY(1); }
                }
                @keyframes legSprintR {
                    0% { transform: translateY(-10px) scaleY(0.9); }
                    25% { transform: translateY(-4px) scaleY(1); }
                    50% { transform: translateY(0) scaleY(1); }
                    75% { transform: translateY(-42px) scaleY(0.55); }
                    100% { transform: translateY(-10px) scaleY(0.9); }
                }
                @keyframes armInertiaL {
                    0%, 50%, 100% { transform: translateY(14px) rotate(4deg); }
                    25%, 75% { transform: translateY(-10px) rotate(-3deg); }
                }
                @keyframes armInertiaR {
                    0%, 50%, 100% { transform: translateY(14px) rotate(-4deg); }
                    25%, 75% { transform: translateY(-10px) rotate(3deg); }
                }
                @keyframes bagInertia {
                    0%, 50%, 100% { transform: translateY(8px) rotate(5deg); }
                    25%, 75% { transform: translateY(-12px) rotate(-4deg); }
                }
                @keyframes shadowSprint {
                    0%, 50%, 100% { transform: scaleX(1.08); opacity: 0.28; }
                    25%, 75% { transform: scaleX(0.62); opacity: 0.14; }
                }

                /* Scenery motion */
                @keyframes cloudDriftSlow {
                    0% { transform: translateX(-140px); }
                    100% { transform: translateX(760px); }
                }
                @keyframes cloudDriftFast {
                    0% { transform: translateX(-180px); }
                    100% { transform: translateX(760px); }
                }
                @keyframes treeSway {
                    0%, 100% { transform: rotate(-2deg); }
                    50% { transform: rotate(2deg); }
                }
                @keyframes sunPulse {
                    0%, 100% { transform: scale(1); opacity: 0.35; }
                    50% { transform: scale(1.08); opacity: 0.5; }
                }
                @keyframes roadMarker {
                    0% { transform: translateY(0) scaleX(0.65); opacity: 0; }
                    15% { opacity: 0.75; }
                    85% { opacity: 0.75; }
                    100% { transform: translateY(138px) scaleX(1.55); opacity: 0; }
                }
                @keyframes leafFloat {
                    0% { transform: translate(0, 0) rotate(0deg); opacity: 0; }
                    20% { opacity: 0.9; }
                    80% { opacity: 0.8; }
                    100% { transform: translate(-75px, 65px) rotate(140deg); opacity: 0; }
                }
                @keyframes dustPuff {
                    0% { transform: translate(0, 0) scale(0.4); opacity: 0.45; }
                    100% { transform: translate(0, -14px) scale(1.45); opacity: 0; }
                }
                @keyframes birdGlide {
                    0% { transform: translateX(720px) translateY(0); }
                    50% { transform: translateX(340px) translateY(-10px); }
                    100% { transform: translateX(-80px) translateY(4px); }
                }
                @keyframes floatProduce {
                    0%, 100% { transform: translateY(0) rotate(-3deg); }
                    50% { transform: translateY(-10px) rotate(3deg); }
                }

                .gc-body    { animation: bodySprint 0.78s cubic-bezier(0.25, 0.46, 0.45, 0.94) infinite; transform-origin: 340px 350px; }
                .gc-head    { animation: headSprint 0.78s ease-in-out infinite; transform-origin: 340px 175px; }
                .gc-leg-l   { animation: legSprintL 0.78s ease-in-out infinite; transform-origin: 325px 348px; }
                .gc-leg-r   { animation: legSprintR 0.78s ease-in-out infinite; transform-origin: 355px 348px; }
                .gc-arm-l   { animation: armInertiaL 0.78s cubic-bezier(0.25, 1, 0.5, 1) infinite; transform-origin: 298px 245px; }
                .gc-arm-r   { animation: armInertiaR 0.78s cubic-bezier(0.25, 1, 0.5, 1) infinite; transform-origin: 382px 245px; }
                .gc-bag     { animation: bagInertia 0.78s cubic-bezier(0.25, 1, 0.5, 1) infinite; transform-origin: 396px 298px; }
                .gc-shadow  { animation: shadowSprint 0.78s ease-in-out infinite; transform-origin: 340px 442px; }

                .sc-cloud-1 { animation: cloudDriftSlow 34s linear infinite; }
                .sc-cloud-2 { animation: cloudDriftFast 24s linear infinite -11s; }
                .sc-cloud-3 { animation: cloudDriftSlow 42s linear infinite -20s; }
                .sc-tree-l  { animation: treeSway 4.2s ease-in-out infinite; transform-origin: 94px 330px; }
                .sc-tree-r  { animation: treeSway 3.6s ease-in-out infinite -1.5s; transform-origin: 584px 322px; }
                .sc-sun-halo { animation: sunPulse 5s ease-in-out infinite; transform-origin: 526px 108px; }
                .sc-bird    { animation: birdGlide 18s linear infinite; }

                .sc-dash-1  { animation: roadMarker 1.2s linear infinite; transform-origin: 340px 336px; }
                .sc-dash-2  { animation: roadMarker 1.2s linear infinite -0.4s; transform-origin: 340px 336px; }
                .sc-dash-3  { animation: roadMarker 1.2s linear infinite -0.8s; transform-origin: 340px 336px; }

                .sc-leaf-1  { animation: leafFloat 4.8s ease-in-out infinite; }
                .sc-leaf-2  { animation: leafFloat 5.6s ease-in-out infinite -2.4s; }

                .sc-dust-l  { animation: dustPuff 0.78s ease-out infinite; transform-origin: 318px 438px; }
                .sc-dust-r  { animation: dustPuff 0.78s ease-out infinite -0.39s; transform-origin: 362px 438px; }

                .sc-float-1 { animation: floatProduce 3.4s ease-in-out infinite; transform-origin: 185px 210px; }
                .sc-float-2 { animation: floatProduce 3.9s ease-in-out infinite -1.4s; transform-origin: 500px 215px; }
            `}</style>

            <div className={background ? "relative w-full h-full" : "relative w-full h-full flex flex-col rounded-xl overflow-hidden border border-[#D8D1C2] bg-[#FAF8F3] shadow-[0_12px_30px_-22px_rgba(0,59,74,0.45)]"}>
                <svg
                    viewBox="0 0 680 500"
                    xmlns="http://www.w3.org/2000/svg"
                    preserveAspectRatio="xMidYMid slice"
                    className={background ? "w-full h-full block" : "w-full min-h-0 flex-1 block"}
                    role="img"
                    aria-label="Illustration of a cheerful shopper jogging along a sunny neighborhood path with fresh Baksho groceries"
                >
                    <defs>
                        <linearGradient id="bkSky" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#DCEAE6" />
                            <stop offset="55%" stopColor="#F4EFE4" />
                            <stop offset="100%" stopColor="#F6E5C8" />
                        </linearGradient>
                        <linearGradient id="bkRoad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#E6DCCB" />
                            <stop offset="100%" stopColor="#D3C6B0" />
                        </linearGradient>
                        <linearGradient id="bkMeadow" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#8DB098" />
                            <stop offset="100%" stopColor="#5C856B" />
                        </linearGradient>
                        <clipPath id="bkFrame">
                            <rect x="0" y="0" width="680" height="500" />
                        </clipPath>
                    </defs>

                    <g clipPath="url(#bkFrame)">
                        {/* 1. Morning Sky */}
                        <rect x="0" y="0" width="680" height="350" fill="url(#bkSky)" />

                        {/* Warm Sun & Soft Halo */}
                        <circle className="sc-sun-halo" cx="526" cy="108" r="64" fill="#F2C879" />
                        <circle cx="526" cy="108" r="36" fill="#F6D58E" />
                        <circle cx="526" cy="108" r="27" fill="#FCE5AE" />

                        {/* Drifting Clouds */}
                        <g className="sc-cloud-1" opacity="0.88">
                            <path d="M20 96 C20 82 36 74 52 78 C60 62 84 58 98 70 C114 66 132 76 132 94 Z" fill="#FFFFFF" />
                        </g>
                        <g className="sc-cloud-2" opacity="0.72">
                            <path d="M10 142 C10 132 22 126 34 129 C42 116 62 114 74 124 C86 122 98 130 98 142 Z" fill="#FFFFFF" />
                        </g>
                        <g className="sc-cloud-3" opacity="0.6">
                            <path d="M24 62 C24 52 38 46 50 50 C58 38 78 38 86 49 C98 48 108 54 108 62 Z" fill="#FFFFFF" />
                        </g>

                        {/* Distant Birds */}
                        <g className="sc-bird" stroke="#3E6166" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.5">
                            <path d="M0 108 Q7 100 14 108 Q21 100 28 108" />
                            <path d="M36 96 Q41 90 46 96 Q51 90 56 96" />
                        </g>

                        {/* 2. Distant Rolling Hills */}
                        <path d="M-20 330 Q140 218 320 286 T700 250 L700 360 L-20 360 Z" fill="#BCD0C2" />
                        <path d="M-20 338 Q190 254 390 302 T700 278 L700 365 L-20 365 Z" fill="#94B59E" />

                        {/* 3. Charming Neighborhood Backdrop */}
                        {/* Left: Baksho Corner Market Stall */}
                        <g transform="translate(36, 222)">
                            <rect x="12" y="42" width="114" height="72" rx="3" fill="#FAF6EE" stroke="#D5CCB8" strokeWidth="1.5" />
                            {/* Striped Awning */}
                            <path d="M4 44 L16 24 L122 24 L134 44 Z" fill="#C85A32" />
                            <path d="M28 24 L42 24 L38 44 L22 44 Z" fill="#FAF8F3" />
                            <path d="M58 24 L72 24 L72 44 L56 44 Z" fill="#FAF8F3" />
                            <path d="M88 24 L102 24 L106 44 L90 44 Z" fill="#FAF8F3" />
                            <rect x="4" y="42" width="130" height="6" rx="3" fill="#A94725" />
                            {/* Window & Door */}
                            <rect x="26" y="60" width="44" height="32" rx="3" fill="#D4E5E2" stroke="#003B4A" strokeWidth="1.5" />
                            <rect x="82" y="62" width="28" height="52" rx="2" fill="#003B4A" />
                            <circle cx="103" cy="88" r="2.2" fill="#F2C879" />
                            {/* Produce crates outside */}
                            <rect x="20" y="96" width="24" height="14" rx="2" fill="#A9744F" />
                            <circle cx="27" cy="95" r="4.5" fill="#C85A32" />
                            <circle cx="36" cy="95" r="4.5" fill="#2F6F4E" />
                            <rect x="48" y="96" width="24" height="14" rx="2" fill="#A9744F" />
                            <circle cx="55" cy="95" r="4.5" fill="#E6B84C" />
                            <circle cx="64" cy="95" r="4.5" fill="#C85A32" />
                        </g>

                        {/* Right: Cozy Neighborhood Houses */}
                        <g transform="translate(468, 228)">
                            {/* Back house */}
                            <polygon points="56,34 94,4 132,34" fill="#003B4A" />
                            <rect x="64" y="34" width="60" height="72" rx="2" fill="#EFE8DA" stroke="#D5CCB8" strokeWidth="1.5" />
                            <rect x="78" y="48" width="14" height="16" rx="2" fill="#D4E5E2" />
                            <rect x="98" y="48" width="14" height="16" rx="2" fill="#D4E5E2" />
                            <rect x="86" y="76" width="18" height="30" rx="2" fill="#C85A32" />
                            {/* Front cottage */}
                            <polygon points="0,48 40,18 80,48" fill="#2F6F4E" />
                            <rect x="8" y="48" width="64" height="58" rx="2" fill="#FAF6EE" stroke="#D5CCB8" strokeWidth="1.5" />
                            <rect x="20" y="62" width="16" height="16" rx="2" fill="#D4E5E2" />
                            <rect x="46" y="68" width="16" height="38" rx="2" fill="#003B4A" />
                        </g>

                        {/* 4. Meadow Foreground & Perspective Path */}
                        <rect x="0" y="328" width="680" height="172" fill="url(#bkMeadow)" />

                        {/* Soft lawn edge stripes */}
                        <path d="M0 330 Q180 322 340 328 T680 326 L680 342 L0 342 Z" fill="#6F9A7E" opacity="0.55" />

                        {/* Perspective Garden Walkway */}
                        <polygon points="292,328 388,328 570,500 110,500" fill="url(#bkRoad)" />
                        <line x1="292" y1="328" x2="110" y2="500" stroke="#FAF6EE" strokeWidth="4" opacity="0.65" />
                        <line x1="388" y1="328" x2="570" y2="500" stroke="#FAF6EE" strokeWidth="4" opacity="0.65" />

                        {/* Animated Path Dashes for Motion */}
                        <rect className="sc-dash-1" x="334" y="336" width="12" height="18" rx="6" fill="#FAF6EE" />
                        <rect className="sc-dash-2" x="334" y="336" width="12" height="18" rx="6" fill="#FAF6EE" />
                        <rect className="sc-dash-3" x="334" y="336" width="12" height="18" rx="6" fill="#FAF6EE" />

                        {/* Bushes flanking path */}
                        <g fill="#3E6E52">
                            <circle cx="152" cy="340" r="24" />
                            <circle cx="182" cy="346" r="18" />
                            <circle cx="516" cy="338" r="26" />
                            <circle cx="486" cy="346" r="17" />
                        </g>
                        <g fill="#4E8363">
                            <circle cx="144" cy="334" r="14" />
                            <circle cx="510" cy="332" r="15" />
                        </g>

                        {/* Swaying Trees */}
                        <g className="sc-tree-l">
                            <rect x="89" y="294" width="10" height="44" rx="4" fill="#6E4E37" />
                            <circle cx="94" cy="274" r="32" fill="#2F6F4E" />
                            <circle cx="76" cy="284" r="21" fill="#3E825E" />
                            <circle cx="114" cy="286" r="19" fill="#275C41" />
                        </g>
                        <g className="sc-tree-r">
                            <rect x="579" y="286" width="10" height="42" rx="4" fill="#6E4E37" />
                            <circle cx="584" cy="266" r="34" fill="#2F6F4E" />
                            <circle cx="564" cy="278" r="22" fill="#3E825E" />
                            <circle cx="604" cy="278" r="20" fill="#275C41" />
                        </g>

                        {/* Small foreground flowers */}
                        <g>
                            <circle cx="198" cy="382" r="4" fill="#FAF8F3" />
                            <circle cx="198" cy="382" r="1.8" fill="#E6B84C" />
                            <circle cx="122" cy="422" r="4.5" fill="#F2C879" />
                            <circle cx="122" cy="422" r="2" fill="#C85A32" />
                            <circle cx="496" cy="388" r="4" fill="#FAF8F3" />
                            <circle cx="496" cy="388" r="1.8" fill="#C85A32" />
                            <circle cx="556" cy="428" r="4.5" fill="#FAF8F3" />
                            <circle cx="556" cy="428" r="2" fill="#E6B84C" />
                        </g>

                        {/* Drifting leaves */}
                        <path className="sc-leaf-1" d="M480 185 Q490 175 500 185 Q490 195 480 185 Z" fill="#2F6F4E" />
                        <path className="sc-leaf-2" d="M220 150 Q229 141 238 150 Q229 159 220 150 Z" fill="#C85A32" />

                        {/* 5. Ground Shadow & Step Dust */}
                        <ellipse className="gc-shadow" cx="340" cy="442" rx="74" ry="11" fill="#003B4A" />
                        <circle className="sc-dust-l" cx="316" cy="438" r="8" fill="#FAF6EE" />
                        <circle className="sc-dust-r" cx="364" cy="438" r="8" fill="#FAF6EE" />

                        {/* 6. Subtle Floating Produce Accents */}
                        <g className="sc-float-1">
                            <circle cx="192" cy="204" r="18" fill="#FAF8F3" opacity="0.88" stroke="#E0D8C8" strokeWidth="1.5" />
                            <circle cx="192" cy="206" r="9.5" fill="#C85A32" />
                            <path d="M192 196 Q195 191 199 192" stroke="#2F6F4E" strokeWidth="2" strokeLinecap="round" fill="none" />
                        </g>
                        <g className="sc-float-2">
                            <circle cx="496" cy="208" r="18" fill="#FAF8F3" opacity="0.88" stroke="#E0D8C8" strokeWidth="1.5" />
                            <ellipse cx="496" cy="209" rx="10" ry="7.5" fill="#E6B84C" />
                            <path d="M496 201 Q494 196 496 194" stroke="#2F6F4E" strokeWidth="2" strokeLinecap="round" fill="none" />
                        </g>

                        {/* 7. Character Body (Baksho Brand Palette) */}
                        <g className="gc-body">
                            {/* Legs */}
                            <g className="gc-leg-l">
                                <rect x="315" y="346" width="21" height="66" rx="10" fill="#1E3540" />
                                <rect x="311" y="404" width="27" height="15" rx="7.5" fill="#C85A32" />
                            </g>
                            <g className="gc-leg-r">
                                <rect x="344" y="346" width="21" height="66" rx="10" fill="#1E3540" />
                                <rect x="343" y="404" width="27" height="15" rx="7.5" fill="#C85A32" />
                            </g>

                            {/* Torso (Deep Baksho Teal Hoodie/Jacket) */}
                            <rect x="298" y="238" width="84" height="118" rx="26" fill="#003B4A" />
                            {/* Warm stripe detail */}
                            <rect x="298" y="302" width="84" height="11" fill="#2F6F4E" />
                            <rect x="313" y="256" width="22" height="16" rx="4" fill="#002B36" opacity="0.65" />

                            {/* Left arm + Woven Basket */}
                            <g className="gc-arm-l">
                                <rect x="272" y="238" width="27" height="72" rx="13.5" fill="#F0CFA6" />
                                <ellipse cx="285" cy="316" rx="12" ry="11" fill="#F0CFA6" />
                                <g className="gc-bag" style={{ transformOrigin: '262px 334px' }}>
                                    <path d="M242 324 L282 324 L276 358 L248 358 Z" fill="#A9744F" stroke="#7A5033" strokeWidth="2" />
                                    <path d="M246 324 Q262 304 278 324" stroke="#7A5033" strokeWidth="3" strokeLinecap="round" fill="none" />
                                    <line x1="246" y1="335" x2="278" y2="335" stroke="#7A5033" strokeWidth="1.2" opacity="0.55" />
                                    <line x1="247" y1="346" x2="277" y2="346" stroke="#7A5033" strokeWidth="1.2" opacity="0.55" />
                                    {/* Fresh produce peeking out */}
                                    <circle cx="253" cy="321" r="8" fill="#2F6F4E" />
                                    <circle cx="264" cy="319" r="7.5" fill="#C85A32" />
                                    <circle cx="274" cy="322" r="6.5" fill="#E6B84C" />
                                </g>
                            </g>

                            {/* Right arm + Kraft Grocery Bag */}
                            <g className="gc-arm-r">
                                <rect x="381" y="238" width="27" height="72" rx="13.5" fill="#F0CFA6" />
                                <ellipse cx="395" cy="316" rx="12" ry="11" fill="#F0CFA6" />
                                <g className="gc-bag">
                                    {/* Baguette & greens peeking out */}
                                    <rect x="383" y="274" width="12" height="32" rx="6" fill="#D9A35F" transform="rotate(-12 389 290)" />
                                    <path d="M407 294 C407 278 418 272 421 286 C423 276 432 280 426 296 Z" fill="#2F6F4E" />
                                    <circle cx="378" cy="296" r="8" fill="#C85A32" />
                                    {/* Kraft bag body */}
                                    <rect x="372" y="295" width="58" height="66" rx="7" fill="#E8D8BE" stroke="#A98F6C" strokeWidth="2" />
                                    <path d="M385 295 Q401 278 417 295" stroke="#8C7352" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                                    <circle cx="401" cy="326" r="11" fill="#003B4A" />
                                    <text x="401" y="330" textAnchor="middle" fill="#FAF8F3" fontSize="11" fontWeight="800" fontFamily="sans-serif">B</text>
                                </g>
                            </g>

                            {/* Head */}
                            <g className="gc-head">
                                <rect x="332" y="212" width="16" height="22" rx="7" fill="#F0CFA6" />
                                <ellipse cx="340" cy="180" rx="42" ry="44" fill="#F0CFA6" />
                                {/* Hair */}
                                <ellipse cx="340" cy="148" rx="42" ry="20" fill="#1E2426" />
                                <ellipse cx="299" cy="166" rx="9" ry="20" fill="#1E2426" />
                                <ellipse cx="381" cy="166" rx="9" ry="20" fill="#1E2426" />
                                {/* Ears */}
                                <ellipse cx="299" cy="184" rx="8" ry="10" fill="#F0CFA6" />
                                <ellipse cx="381" cy="184" rx="8" ry="10" fill="#F0CFA6" />
                                {/* Eyes */}
                                <ellipse cx="324" cy="179" rx="7.5" ry="8" fill="#FFFFFF" />
                                <ellipse cx="356" cy="179" rx="7.5" ry="8" fill="#FFFFFF" />
                                <circle cx="326" cy="181" r="4.5" fill="#1E2426" />
                                <circle cx="358" cy="181" r="4.5" fill="#1E2426" />
                                <circle cx="328" cy="179" r="1.8" fill="#FFFFFF" />
                                <circle cx="360" cy="179" r="1.8" fill="#FFFFFF" />
                                {/* Eyebrows & Smile */}
                                <path d="M316 169 Q324 165 332 169" stroke="#1E2426" strokeWidth="2.4" strokeLinecap="round" fill="none" />
                                <path d="M348 169 Q356 165 364 169" stroke="#1E2426" strokeWidth="2.4" strokeLinecap="round" fill="none" />
                                <path d="M322 195 Q340 209 358 195" stroke="#A94725" strokeWidth="2.8" strokeLinecap="round" fill="none" />
                                <ellipse cx="311" cy="193" rx="9" ry="5.5" fill="#E39D8A" opacity="0.45" />
                                <ellipse cx="369" cy="193" rx="9" ry="5.5" fill="#E39D8A" opacity="0.45" />
                                {/* Cap */}
                                <ellipse cx="340" cy="142" rx="46" ry="12" fill="#003B4A" />
                                <rect x="298" y="128" width="84" height="18" rx="6" fill="#003B4A" />
                                <rect x="284" y="138" width="32" height="9" rx="4.5" fill="#002B36" />
                                <circle cx="340" cy="130" r="5" fill="#C85A32" />
                            </g>
                        </g>

                        {/* Subtle Inner Frame Accent Line */}
                        <rect x="12" y="12" width="656" height="476" rx="10" fill="none" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.55" />
                    </g>
                </svg>

                {/* Minimal Editorial Caption Bar (framed mode only) */}
                {!background && (
                    <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-[#FAF8F3] border-t border-[#E6E1D6] text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6B7679]">
                        <span className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#2F6F4E] ring-2 ring-[#2F6F4E]/15" />
                            <span>Market to Doorstep</span>
                        </span>
                        <span className="flex items-center gap-2 text-[#003B4A]">
                            <span className="hidden sm:block h-px w-5 bg-[#C85A32]/50" aria-hidden="true" />
                            <span>Baksho Fresh Route</span>
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}
