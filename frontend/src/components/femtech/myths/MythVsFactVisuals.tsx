"use client";

import type { MythTopicId } from "./mythVsFactData";

interface MythTopicIllustrationProps {
  topicId: MythTopicId;
  className?: string;
}

/**
 * Eight rich, layered editorial-medical illustrations styled in WellHer's
 * Pearl & Terracotta / blush-pink & deep plum palette. Uses clean visual
 * storytelling without baked-in English labels so every language reads natively.
 */
export function MythTopicIllustration({
  topicId,
  className = "h-52 w-full",
}: MythTopicIllustrationProps) {
  switch (topicId) {
    case "cycle-duration":
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Variable menstrual cycle range illustration">
          <defs>
            <linearGradient id="cd-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDF6F4" />
              <stop offset="100%" stopColor="#F1D8DF" />
            </linearGradient>
            <linearGradient id="cd-arc" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#C85B7B" />
              <stop offset="55%" stopColor="#8F3F5E" />
              <stop offset="100%" stopColor="#4A1D3D" />
            </linearGradient>
            <radialGradient id="cd-orb" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#FFFDFC" />
              <stop offset="100%" stopColor="#F5E5E7" />
            </radialGradient>
          </defs>
          <rect width="320" height="200" rx="24" fill="url(#cd-bg)" />
          <circle cx="160" cy="100" r="82" fill="#FFFDFC" fillOpacity="0.45" />
          {/* Soft reference track */}
          <circle cx="160" cy="100" r="64" fill="none" stroke="#E7CFD7" strokeWidth="14" />
          {/* Variable cycle arc */}
          <circle
            cx="160"
            cy="100"
            r="64"
            fill="none"
            stroke="url(#cd-arc)"
            strokeWidth="14"
            strokeDasharray="242 180"
            strokeLinecap="round"
            transform="rotate(-90 160 100)"
          />
          {/* Shifted fertile window accent band */}
          <circle
            cx="160"
            cy="100"
            r="64"
            fill="none"
            stroke="#C48B4E"
            strokeWidth="14"
            strokeDasharray="62 345"
            strokeLinecap="round"
            transform="rotate(96 160 100)"
          />
          {/* Center pearl disc */}
          <circle cx="160" cy="100" r="46" fill="url(#cd-orb)" stroke="#EAD5DC" strokeWidth="1.5" />
          {/* Radial subtle tick marks */}
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <line
              key={deg}
              x1={160 + Math.cos((deg * Math.PI) / 180) * 76}
              y1={100 + Math.sin((deg * Math.PI) / 180) * 76}
              x2={160 + Math.cos((deg * Math.PI) / 180) * 81}
              y2={100 + Math.sin((deg * Math.PI) / 180) * 81}
              stroke="#B58997"
              strokeWidth="2"
              strokeLinecap="round"
            />
          ))}
          <circle cx="160" cy="36" r="6" fill="#FFFDFC" stroke="#4A1D3D" strokeWidth="3" />
          <circle cx="222" cy="116" r="6" fill="#FFFDFC" stroke="#C48B4E" strokeWidth="3" />
          <text x="160" y="99" textAnchor="middle" fill="#4A1D3D" fontSize="22" fontWeight="700" fontFamily="system-ui, sans-serif">
            21–35
          </text>
          <text x="160" y="119" textAnchor="middle" fill="#8F3F5E" fontSize="10.5" fontWeight="700" letterSpacing="1.6" fontFamily="system-ui, sans-serif">
            DAYS
          </text>
        </svg>
      );

    case "menstrual-fluid":
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Healthy menstrual fluid composition illustration">
          <defs>
            <linearGradient id="fl-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDF5F3" />
              <stop offset="100%" stopColor="#F2D8DF" />
            </linearGradient>
            <radialGradient id="fl-drop" cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#EC9AAE" />
              <stop offset="48%" stopColor="#C85D78" />
              <stop offset="100%" stopColor="#772A46" />
            </radialGradient>
          </defs>
          <rect width="320" height="200" rx="24" fill="url(#fl-bg)" />
          <circle cx="122" cy="102" r="70" fill="#FFFDFC" fillOpacity="0.6" />
          <circle cx="122" cy="102" r="56" fill="none" stroke="#E5C5CF" strokeWidth="1.5" strokeDasharray="4 5" />
          {/* Volumetric main droplet */}
          <path
            d="M122 36 C122 36 168 88 168 119 A46 46 0 1 1 76 119 C76 88 122 36 122 36 Z"
            fill="url(#fl-drop)"
          />
          <path d="M100 116 C100 99 110 82 118 71" fill="none" stroke="#FFFDFC" strokeOpacity="0.6" strokeWidth="4.5" strokeLinecap="round" />
          {/* Three layered cellular component orbs (blood, lining, natural fluid) */}
          <g>
            <circle cx="222" cy="58" r="24" fill="#FFFDFC" stroke="#E6CBD3" strokeWidth="1.5" />
            <circle cx="216" cy="56" r="8" fill="#B54663" />
            <circle cx="230" cy="63" r="6" fill="#D27289" />
          </g>
          <g>
            <circle cx="242" cy="112" r="21" fill="#FFFDFC" stroke="#E6CBD3" strokeWidth="1.5" />
            <path d="M230 112 Q242 98 254 112 Q242 126 230 112 Z" fill="#E397A6" />
          </g>
          <g>
            <circle cx="206" cy="152" r="18" fill="#FFFDFC" stroke="#E6CBD3" strokeWidth="1.5" />
            <circle cx="206" cy="152" r="8" fill="#D8A776" fillOpacity="0.85" />
          </g>
          {/* Delicate connecting arcs */}
          <path d="M166 90 Q186 70 198 64" fill="none" stroke="#9B4C66" strokeWidth="1.5" strokeDasharray="3 4" />
          <path d="M170 118 Q195 118 220 114" fill="none" stroke="#9B4C66" strokeWidth="1.5" strokeDasharray="3 4" />
          <path d="M158 142 Q174 150 188 152" fill="none" stroke="#C48B4E" strokeWidth="1.5" strokeDasharray="3 4" />
        </svg>
      );

    case "cramps-pain":
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Uterine comfort and gentle warmth illustration">
          <defs>
            <linearGradient id="cp-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDF6F1" />
              <stop offset="100%" stopColor="#F3DCE0" />
            </linearGradient>
            <radialGradient id="cp-warm" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#F8D8BE" stopOpacity="0.9" />
              <stop offset="65%" stopColor="#F3DCE0" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#F3DCE0" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="cp-uterus" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EDABB3" />
              <stop offset="60%" stopColor="#D17488" />
              <stop offset="100%" stopColor="#9A425A" />
            </linearGradient>
          </defs>
          <rect width="320" height="200" rx="24" fill="url(#cp-bg)" />
          <circle cx="160" cy="100" r="84" fill="url(#cp-warm)" />
          <circle cx="160" cy="96" r="56" fill="none" stroke="#C48B4E" strokeOpacity="0.4" strokeWidth="2" strokeDasharray="5 5" />
          <circle cx="160" cy="96" r="70" fill="none" stroke="#C48B4E" strokeOpacity="0.22" strokeWidth="1.5" />
          {/* Volumetric fallopian tubes */}
          <path d="M124 72 C98 52 72 60 66 86" fill="none" stroke="#D78091" strokeWidth="11" strokeLinecap="round" />
          <path d="M196 72 C222 52 248 60 254 86" fill="none" stroke="#D78091" strokeWidth="11" strokeLinecap="round" />
          <path d="M124 68 C100 50 76 58 70 80" fill="none" stroke="#FFFDFC" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M196 68 C220 50 244 58 250 80" fill="none" stroke="#FFFDFC" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
          {/* Ovaries */}
          <ellipse cx="64" cy="98" rx="14" ry="10" fill="#F6DFDD" stroke="#8F3F5E" strokeWidth="1.6" />
          <ellipse cx="256" cy="98" rx="14" ry="10" fill="#F6DFDD" stroke="#8F3F5E" strokeWidth="1.6" />
          {/* Volumetric uterus */}
          <path
            d="M118 74 C122 44 198 44 202 74 C198 106 180 118 174 146 L146 146 C140 118 122 106 118 74 Z"
            fill="url(#cp-uterus)"
            stroke="#4A1D3D"
            strokeOpacity="0.24"
            strokeWidth="1.5"
          />
          <path d="M138 66 Q160 54 182 66" fill="none" stroke="#FFFDFC" strokeOpacity="0.55" strokeWidth="3.5" strokeLinecap="round" />
          {/* Soothing warm comfort waves */}
          <path d="M100 162 Q130 152 160 162 T220 162" fill="none" stroke="#C48B4E" strokeWidth="3" strokeLinecap="round" />
          <path d="M120 174 Q140 167 160 174 T200 174" fill="none" stroke="#8F3F5E" strokeOpacity="0.55" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case "irregular-periods":
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Natural brain to ovary rhythm wave illustration">
          <defs>
            <linearGradient id="ir-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FCF5F6" />
              <stop offset="100%" stopColor="#F1DCE3" />
            </linearGradient>
            <linearGradient id="ir-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C85B7B" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#C85B7B" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <rect width="320" height="200" rx="24" fill="url(#ir-bg)" />
          <rect x="28" y="34" width="264" height="132" rx="18" fill="#FFFDFC" fillOpacity="0.72" stroke="#E9D3DA" strokeWidth="1.2" />
          {/* Soft guide lines */}
          <line x1="44" y1="104" x2="276" y2="104" stroke="#E4CBD3" strokeWidth="1.2" strokeDasharray="4 4" />
          <line x1="44" y1="138" x2="276" y2="138" stroke="#E4CBD3" strokeWidth="1.5" />
          {/* Idealized dashed reference */}
          <path d="M44 108 Q74 62 104 108 T164 108 T224 108 T276 108" fill="none" stroke="#CDB1BA" strokeWidth="2" strokeDasharray="5 5" />
          {/* Natural slightly shifting rhythm area + line */}
          <path
            d="M44 114 C72 48, 102 128, 134 78 C166 36, 198 134, 232 82 C252 54, 266 94, 276 102 L276 138 L44 138 Z"
            fill="url(#ir-fill)"
          />
          <path
            d="M44 114 C72 48, 102 128, 134 78 C166 36, 198 134, 232 82 C252 54, 266 94, 276 102"
            fill="none"
            stroke="#8F3F5E"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <circle cx="80" cy="76" r="6" fill="#FFFDFC" stroke="#4A1D3D" strokeWidth="2.8" />
          <circle cx="164" cy="60" r="6" fill="#FFFDFC" stroke="#C48B4E" strokeWidth="2.8" />
          <circle cx="242" cy="72" r="6" fill="#FFFDFC" stroke="#4A1D3D" strokeWidth="2.8" />
        </svg>
      );

    case "exercise":
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Safe gentle movement and balance illustration">
          <defs>
            <linearGradient id="ex-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDF6F3" />
              <stop offset="100%" stopColor="#F2DCE0" />
            </linearGradient>
            <linearGradient id="ex-rib" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#E6B2BF" />
              <stop offset="50%" stopColor="#C85B7B" />
              <stop offset="100%" stopColor="#C48B4E" />
            </linearGradient>
          </defs>
          <rect width="320" height="200" rx="24" fill="url(#ex-bg)" />
          <circle cx="160" cy="100" r="70" fill="#FFFDFC" fillOpacity="0.72" />
          <circle cx="160" cy="100" r="56" fill="none" stroke="#ECD4DB" strokeWidth="2" />
          {/* Flowing kinetic ribbons */}
          <path d="M40 138 C90 54, 178 152, 280 58" fill="none" stroke="#E9C3CC" strokeWidth="14" strokeLinecap="round" />
          <path d="M40 138 C90 54, 178 152, 280 58" fill="none" stroke="url(#ex-rib)" strokeWidth="3.2" strokeLinecap="round" />
          {/* Graceful stretching silhouette */}
          <circle cx="160" cy="54" r="12" fill="#4A1D3D" />
          <path d="M160 69 L160 112" stroke="#4A1D3D" strokeWidth="8.5" strokeLinecap="round" />
          <path d="M160 79 C140 70 124 62 114 48" fill="none" stroke="#C48B4E" strokeWidth="6" strokeLinecap="round" />
          <path d="M160 79 C180 70 196 62 206 48" fill="none" stroke="#C48B4E" strokeWidth="6" strokeLinecap="round" />
          <path d="M160 112 L134 146" stroke="#8F3F5E" strokeWidth="7" strokeLinecap="round" />
          <path d="M160 112 L188 144" stroke="#8F3F5E" strokeWidth="7" strokeLinecap="round" />
          {/* Subtle heartbeat pulse */}
          <path d="M210 152 L226 152 L233 136 L243 166 L251 152 L268 152" fill="none" stroke="#C48B4E" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case "pms-symptoms":
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Premenstrual brain and body harmony illustration">
          <defs>
            <linearGradient id="pm-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FAF2F4" />
              <stop offset="100%" stopColor="#EED7DF" />
            </linearGradient>
            <linearGradient id="pm-moon" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#A94F71" />
              <stop offset="100%" stopColor="#4A1D3D" />
            </linearGradient>
          </defs>
          <rect width="320" height="200" rx="24" fill="url(#pm-bg)" />
          <circle cx="160" cy="100" r="74" fill="#FFFDFC" fillOpacity="0.6" />
          <circle cx="160" cy="100" r="58" fill="none" stroke="#D8BBC5" strokeWidth="1.8" strokeDasharray="5 5" />
          {/* Volumetric crescent moon */}
          <path d="M172 48 A48 48 0 1 0 208 128 A38 38 0 1 1 172 48 Z" fill="url(#pm-moon)" />
          {/* Floating soothing orbs representing mood, sleep, energy */}
          <circle cx="102" cy="68" r="12" fill="#FFFDFC" stroke="#C48B4E" strokeWidth="3" />
          <circle cx="102" cy="68" r="4" fill="#C48B4E" />
          <circle cx="222" cy="76" r="10" fill="#FFFDFC" stroke="#8F3F5E" strokeWidth="2.5" />
          <circle cx="222" cy="76" r="3.5" fill="#8F3F5E" />
          <circle cx="204" cy="146" r="11" fill="#FFFDFC" stroke="#4A1D3D" strokeWidth="2.5" />
          <circle cx="108" cy="140" r="8" fill="#E6BFC9" />
          <circle cx="238" cy="116" r="5" fill="#D5A170" />
          {/* Gentle wave underneath */}
          <path d="M84 168 Q122 154 160 168 T236 168" fill="none" stroke="#4A1D3D" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case "hygiene-products":
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Safe menstrual care options illustration">
          <defs>
            <linearGradient id="hy-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FDF6F3" />
              <stop offset="100%" stopColor="#F2DCE0" />
            </linearGradient>
          </defs>
          <rect width="320" height="200" rx="24" fill="url(#hy-bg)" />
          {/* Soft pedestal strip */}
          <rect x="34" y="148" width="252" height="14" rx="7" fill="#FFFDFC" fillOpacity="0.7" />
          {/* Pad */}
          <g>
            <rect x="52" y="48" width="52" height="96" rx="26" fill="#FFFDFC" stroke="#8F3F5E" strokeWidth="2.2" />
            <rect x="65" y="64" width="26" height="64" rx="13" fill="#F2D8DF" />
            <circle cx="94" cy="54" r="9" fill="#4A1D3D" />
            <path d="M90 54 L93 57 L98 51" fill="none" stroke="#FFFDFC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          {/* Menstrual Cup */}
          <g>
            <path d="M136 62 L184 62 L177 110 C174 125 167 130 160 130 C153 130 146 125 143 110 Z" fill="#E8B0BF" stroke="#8F3F5E" strokeWidth="2.2" strokeLinejoin="round" />
            <ellipse cx="160" cy="62" rx="24" ry="6" fill="#F6D8E0" stroke="#8F3F5E" strokeWidth="2" />
            <line x1="160" y1="130" x2="160" y2="144" stroke="#8F3F5E" strokeWidth="4" strokeLinecap="round" />
            <circle cx="179" cy="54" r="9" fill="#4A1D3D" />
            <path d="M175 54 L178 57 L183 51" fill="none" stroke="#FFFDFC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          {/* Period Underwear / Reusable */}
          <g>
            <path d="M214 68 L272 68 L272 94 C258 100 253 122 251 134 L235 134 C233 122 228 100 214 94 Z" fill="#FFFDFC" stroke="#C48B4E" strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M218 76 L268 76" stroke="#C48B4E" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M234 106 L252 106 L248 128 L238 128 Z" fill="#F2E2D0" />
            <circle cx="266" cy="54" r="9" fill="#4A1D3D" />
            <path d="M262 54 L265 57 L270 51" fill="none" stroke="#FFFDFC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>
      );

    case "hormones-health":
      return (
        <svg viewBox="0 0 320 200" className={className} role="img" aria-label="Whole body hormone harmony network illustration">
          <defs>
            <linearGradient id="hh-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FBF3F4" />
              <stop offset="100%" stopColor="#EED6DE" />
            </linearGradient>
            <radialGradient id="hh-hub" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#8F3F5E" />
              <stop offset="100%" stopColor="#3E1733" />
            </radialGradient>
          </defs>
          <rect width="320" height="200" rx="24" fill="url(#hh-bg)" />
          {/* Orbit rings */}
          <circle cx="160" cy="100" r="66" fill="none" stroke="#DCC0CA" strokeWidth="1.8" strokeDasharray="4 5" />
          <circle cx="160" cy="100" r="46" fill="none" stroke="#E7CFD7" strokeWidth="1.5" />
          {/* Connector beams */}
          {[
            { x: 160, y: 34 },
            { x: 224, y: 74 },
            { x: 214, y: 146 },
            { x: 106, y: 146 },
            { x: 96, y: 74 },
          ].map((pt) => (
            <line key={`${pt.x}-${pt.y}`} x1="160" y1="100" x2={pt.x} y2={pt.y} stroke="#C8A2AF" strokeWidth="2" />
          ))}
          {/* Center glowing core */}
          <circle cx="160" cy="100" r="24" fill="url(#hh-hub)" />
          <circle cx="160" cy="100" r="9" fill="#FFFDFC" fillOpacity="0.9" />
          {/* Outer body system symbol nodes (universal icons: brain sparkle, heart, bone, moon, balance) */}
          <g>
            {/* Top: Brain / focus spark */}
            <circle cx="160" cy="34" r="18" fill="#FFFDFC" stroke="#8F3F5E" strokeWidth="2" />
            <circle cx="160" cy="34" r="6" fill="#8F3F5E" />
            {/* Right-top: Heart */}
            <circle cx="224" cy="74" r="18" fill="#FFFDFC" stroke="#C48B4E" strokeWidth="2" />
            <path d="M224 81 L217 74 A4 4 0 0 1 224 69 A4 4 0 0 1 231 74 Z" fill="#C48B4E" />
            {/* Right-bottom: Bone strength */}
            <circle cx="214" cy="146" r="18" fill="#FFFDFC" stroke="#8F3F5E" strokeWidth="2" />
            <path d="M206 146 L222 146" stroke="#8F3F5E" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="206" cy="143" r="3" fill="#8F3F5E" />
            <circle cx="206" cy="149" r="3" fill="#8F3F5E" />
            <circle cx="222" cy="143" r="3" fill="#8F3F5E" />
            <circle cx="222" cy="149" r="3" fill="#8F3F5E" />
            {/* Left-bottom: Sleep crescent */}
            <circle cx="106" cy="146" r="18" fill="#FFFDFC" stroke="#4A1D3D" strokeWidth="2" />
            <path d="M108 138 A8 8 0 1 0 113 151 A6 6 0 1 1 108 138 Z" fill="#4A1D3D" />
            {/* Left-top: Mood waves */}
            <circle cx="96" cy="74" r="18" fill="#FFFDFC" stroke="#C48B4E" strokeWidth="2" />
            <path d="M86 76 Q91 68 96 76 T106 76" fill="none" stroke="#C48B4E" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </svg>
      );
  }
}
