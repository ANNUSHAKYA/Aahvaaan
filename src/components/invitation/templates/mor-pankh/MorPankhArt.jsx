'use client';

import React, { useId } from 'react';

/**
 * Bespoke Morpankh Vivah SVG Artwork & Ornamental Components
 * Crafted directly from the 12-page Morpankh Vivah royal invitation aesthetic:
 * - Deep Peacock Teal (#0E4D4F / #082D2E)
 * - Antique Gold (#B69A70 / #C8A253 / #E3D3AE)
 * - Warm Ivory Parchment (#FAF7F2 / #F5EFE2)
 * - Magenta & Teal Lotuses (#9E2A5B / #1D6A6C)
 */

export function IvoryFeatherWatermarkBg() {
  const pid = useId().replace(/:/g, '');
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.075]"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={`mp_wm_${pid}`}
          width="180"
          height="220"
          patternUnits="userSpaceOnUse"
        >
          <g transform="translate(90,180) rotate(-14)" stroke="#8E7548" strokeWidth="0.9" fill="none">
            <path d="M0,0 C-34,-54 -36,-116 0,-156 C36,-116 34,-54 0,0 Z" />
            <path d="M0,-12 L0,-142" strokeOpacity="0.7" />
            <path d="M0,-44 Q-16,-58 -22,-74 M0,-44 Q16,-58 22,-74" strokeOpacity="0.55" />
            <path d="M0,-74 Q-18,-88 -24,-104 M0,-74 Q18,-88 24,-104" strokeOpacity="0.55" />
            <ellipse cx="0" cy="-114" rx="14" ry="20" />
            <ellipse cx="0" cy="-116" rx="7" ry="11" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#mp_wm_${pid})`} />
    </svg>
  );
}

export function TealLatticeWatermarkBg() {
  const pid = useId().replace(/:/g, '');
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.12]"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={`mp_tl_${pid}`}
          width="160"
          height="190"
          patternUnits="userSpaceOnUse"
        >
          <g transform="translate(80,155) rotate(12)" stroke="#D4AF37" strokeWidth="0.85" fill="none">
            <path d="M0,0 C-28,-46 -28,-96 0,-130 C28,-96 28,-46 0,0 Z" />
            <path d="M0,-10 L0,-118" strokeOpacity="0.65" />
            <ellipse cx="0" cy="-94" rx="13" ry="18" />
            <ellipse cx="0" cy="-96" rx="6" ry="9" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#mp_tl_${pid})`} />
    </svg>
  );
}

export function MorPankhFeather({
  className = 'w-20 h-32 shrink-0',
  goldOutline = false,
}) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 140 210" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`mpf_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={goldOutline ? '#186B65' : '#65B897'} />
          <stop offset="45%" stopColor="#1B706B" />
          <stop offset="85%" stopColor="#0D454B" />
          <stop offset="100%" stopColor="#093035" />
        </linearGradient>
        <radialGradient id={`mpe_${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#091B3A" />
          <stop offset="38%" stopColor="#1D4D8C" />
          <stop offset="68%" stopColor="#26A99C" />
          <stop offset="88%" stopColor="#C9A24B" />
          <stop offset="100%" stopColor="#A9894C" />
        </radialGradient>
      </defs>
      <path
        d="M70 202 C22 146 16 68 70 10 C124 68 118 146 70 202 Z"
        fill={goldOutline ? 'rgba(13, 69, 75, 0.45)' : `url(#mpf_${uid})`}
        stroke="#C8A253"
        strokeWidth="1.4"
      />
      <path d="M70 204 L70 18" stroke="#E3D3AE" strokeWidth="1.4" strokeLinecap="round" />
      {[168, 144, 120, 96, 72].map((y, idx) => (
        <g key={y} stroke={goldOutline ? '#D4AF37' : '#E3D3AE'} strokeWidth="0.75" opacity="0.68">
          <path d={`M70 ${y} Q${45 - idx * 3} ${y - 16} ${30 - idx * 2} ${y - 34}`} />
          <path d={`M70 ${y} Q${95 + idx * 3} ${y - 16} ${110 + idx * 2} ${y - 34}`} />
        </g>
      ))}
      <ellipse cx="70" cy="64" rx="22" ry="30" fill={`url(#mpe_${uid})`} stroke="#E3D3AE" strokeWidth="0.9" />
      <ellipse cx="70" cy="66" rx="11" ry="15" fill="#18437C" />
      <circle cx="70" cy="67" r="6" fill="#091532" />
      <circle cx="67.5" cy="64.5" r="2" fill="#7DE0D2" opacity="0.8" />
    </svg>
  );
}

export function LotusFlower({
  className = 'w-16 h-12 shrink-0',
  variant = 'magenta',
}) {
  const uid = useId().replace(/:/g, '');
  const isTeal = variant === 'teal';
  return (
    <svg viewBox="0 0 140 96" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`lpg_${uid}`} x1="50%" y1="0%" x2="50%" y2="100%">
          <stop offset="0%" stopColor={isTeal ? '#97DDD5' : '#F4B2CC'} />
          <stop offset="50%" stopColor={isTeal ? '#1F7A77' : '#B5356B'} />
          <stop offset="100%" stopColor={isTeal ? '#0D4345' : '#73143E'} />
        </linearGradient>
      </defs>
      {/* Leaves */}
      <ellipse cx="38" cy="80" rx="28" ry="8" fill="#2B5E4E" opacity="0.88" transform="rotate(-10 38 80)" />
      <ellipse cx="102" cy="80" rx="28" ry="8" fill="#2B5E4E" opacity="0.88" transform="rotate(10 102 80)" />
      {/* Outer petals */}
      <path d="M70 78 C36 66 20 46 28 30 C46 38 60 54 70 78 Z" fill={`url(#lpg_${uid})`} stroke="#E3D3AE" strokeWidth="1" />
      <path d="M70 78 C104 66 120 46 112 30 C94 38 80 54 70 78 Z" fill={`url(#lpg_${uid})`} stroke="#E3D3AE" strokeWidth="1" />
      {/* Mid petals */}
      <path d="M70 78 C44 58 40 30 50 16 C64 28 68 50 70 78 Z" fill={`url(#lpg_${uid})`} stroke="#E3D3AE" strokeWidth="1" />
      <path d="M70 78 C96 58 100 30 90 16 C76 28 72 50 70 78 Z" fill={`url(#lpg_${uid})`} stroke="#E3D3AE" strokeWidth="1" />
      {/* Center petal */}
      <path d="M70 78 C54 50 56 20 70 6 C84 20 86 50 70 78 Z" fill={`url(#lpg_${uid})`} stroke="#F5E5C0" strokeWidth="1.1" />
      {/* Gold stamens */}
      <circle cx="70" cy="64" r="5.5" fill="#E3C376" />
      <circle cx="64" cy="68" r="2.2" fill="#F5E5C0" />
      <circle cx="76" cy="68" r="2.2" fill="#F5E5C0" />
    </svg>
  );
}

export function GaneshaGoldCrest({ className = 'w-16 h-16 shrink-0' }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`gan_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F5E5BC" />
          <stop offset="45%" stopColor="#CFA755" />
          <stop offset="100%" stopColor="#8E6C32" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="50" fill="rgba(14,77,79,0.55)" stroke={`url(#gan_${uid})`} strokeWidth="2.2" />
      <circle cx="60" cy="60" r="42" fill="none" stroke={`url(#gan_${uid})`} strokeWidth="1" strokeDasharray="3 3" />
      {/* Scallop aura */}
      {Array.from({ length: 12 }).map((_, i) => (
        <circle
          key={i}
          cx={60 + 46 * Math.cos((i * Math.PI) / 6)}
          cy={60 + 46 * Math.sin((i * Math.PI) / 6)}
          r="2.4"
          fill="#E3D3AE"
        />
      ))}
      {/* Crown */}
      <path d="M48 40 L60 24 L72 40 Z" fill={`url(#gan_${uid})`} />
      <circle cx="60" cy="21" r="3" fill="#F5E5BC" />
      {/* Ganesha head, ears & curved trunk */}
      <path
        d="M42 46 C31 44 28 58 37 64 C41 67 45 64 47 60 M78 46 C89 44 92 58 83 64 C79 67 75 64 73 60"
        fill="none"
        stroke={`url(#gan_${uid})`}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M47 45 C47 36 73 36 73 45 C73 53 64 56 61 62 C59 67 60 76 66 78 C71 80 74 75 72 72"
        fill="none"
        stroke={`url(#gan_${uid})`}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Seated Silhouette Base */}
      <path d="M40 86 Q60 72 80 86 Q68 94 60 94 Q52 94 40 86 Z" fill={`url(#gan_${uid})`} opacity="0.92" />
      {/* Tilak */}
      <path d="M60 40 L60 45" stroke="#FAF7F2" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function LotusDivider({
  className = 'my-3 w-full max-w-[240px] mx-auto',
  variant = 'magenta',
  light = false,
}) {
  const stroke = light ? '#E3D3AE' : '#B69A70';
  return (
    <div className={`flex items-center justify-center gap-2 ${className}`} aria-hidden="true">
      <div className="h-px flex-1" style={{ background: `linear-gradient(90deg, transparent, ${stroke})` }} />
      <LotusFlower
        className="w-9 h-7 shrink-0"
        variant={variant === 'teal' ? 'teal' : 'magenta'}
      />
      <div className="h-px flex-1" style={{ background: `linear-gradient(90deg, ${stroke}, transparent)` }} />
    </div>
  );
}

export function GoldDotDivider({
  className = 'my-2.5 w-full max-w-[200px] mx-auto',
  light = false,
}) {
  const stroke = light ? '#E3D3AE' : '#B69A70';
  return (
    <div className={`flex items-center justify-center gap-2 ${className}`} aria-hidden="true">
      <div className="h-px flex-1" style={{ background: `linear-gradient(90deg, transparent, ${stroke})` }} />
      <span className="h-1.5 w-1.5 rotate-45 bg-[#C8A253]" />
      <div className="h-px flex-1" style={{ background: `linear-gradient(90deg, ${stroke}, transparent)` }} />
    </div>
  );
}

export function HangingTassel({
  className = 'w-6 h-20 shrink-0',
  variant = 'pearl',
}) {
  return (
    <svg viewBox="0 0 36 110" className={className} aria-hidden="true">
      <line x1="18" y1="0" x2="18" y2="74" stroke="#C8A253" strokeWidth="1.1" strokeDasharray="2 3" />
      {[18, 34, 50, 64].map((y) => (
        <circle key={y} cx="18" cy={y} r="2.6" fill="#E3D3AE" stroke="#B69A70" strokeWidth="0.7" />
      ))}
      {variant === 'bell' ? (
        <g transform="translate(18,74)">
          <path d="M-9 18 C-7 5 -4 0 0 0 C4 0 7 5 9 18 Z" fill="#C8A253" stroke="#F5E5BC" strokeWidth="0.8" />
          <circle cx="0" cy="21" r="2.8" fill="#E3D3AE" />
        </g>
      ) : variant === 'lotus-gem' ? (
        <g transform="translate(18,74)">
          <path d="M0 0 L7 11 L0 22 L-7 11 Z" fill="#186E74" stroke="#E3D3AE" strokeWidth="1" />
          <circle cx="0" cy="26" r="2.5" fill="#C8A253" />
        </g>
      ) : (
        <g transform="translate(18,74)">
          <path d="M0 0 L6 9 L0 18 L-6 9 Z" fill="#C8A253" stroke="#F5E5BC" strokeWidth="0.8" />
          <circle cx="0" cy="22" r="2.4" fill="#9E2A5B" />
        </g>
      )}
    </svg>
  );
}

export function FacingPeacocksFooter({
  className = 'w-full max-w-[320px] mx-auto',
  tealMode = false,
  lotusVariant = 'magenta',
}) {
  const uid = useId().replace(/:/g, '');
  const strokeGold = tealMode ? '#E3D3AE' : '#B69A70';
  return (
    <svg viewBox="0 0 380 120" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`pk_${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1B7E8E" />
          <stop offset="55%" stopColor="#0E4D5D" />
          <stop offset="100%" stopColor="#082D2E" />
        </linearGradient>
      </defs>
      {/* Left Facing Peacock */}
      <g transform="translate(115, 76)">
        <path d="M-12 18 C-48 16 -78 2 -96 -20 C-72 -12 -46 2 -10 10 Z" fill="#176B5E" stroke={strokeGold} strokeWidth="0.9" />
        <path d="M-24 14 C-58 4 -78 -14 -92 -34 C-68 -20 -44 -2 -16 8 Z" fill="#218373" stroke={strokeGold} strokeWidth="0.8" />
        <ellipse cx="-68" cy="-14" rx="5.5" ry="7.5" fill="#1C5A8E" stroke="#C8A253" strokeWidth="0.9" />
        <ellipse cx="-52" cy="-6" rx="5" ry="7" fill="#1C5A8E" stroke="#C8A253" strokeWidth="0.9" />
        <path d="M-8 16 C4 8 10 -8 4 -24 C2 -32 -4 -35 -8 -30 C-11 -26 -8 -20 -3 -20 C0 -10 -7 2 -14 14 Z" fill={`url(#pk_${uid})`} stroke={strokeGold} strokeWidth="1" />
        {/* Crown */}
        <path d="M-6 -33 L-10 -41 M-3 -34 L-4 -42 M0 -33 L2 -40" stroke={strokeGold} strokeWidth="0.9" />
        <circle cx="-10" cy="-41" r="1.4" fill="#E3D3AE" />
        <circle cx="-4" cy="-42" r="1.4" fill="#E3D3AE" />
        <circle cx="2" cy="-40" r="1.4" fill="#E3D3AE" />
        {/* Beak */}
        <path d="M3 -29 L11 -26 L4 -23 Z" fill="#E3C376" />
        <circle cx="0" cy="-28" r="1.2" fill="#FAF7F2" />
      </g>

      {/* Center Lotus */}
      <g transform="translate(142, 42) scale(0.68)">
        <LotusFlower className="w-[140px] h-[96px]" variant={lotusVariant} />
      </g>

      {/* Right Facing Peacock (mirrored) */}
      <g transform="translate(265, 76) scale(-1, 1)">
        <path d="M-12 18 C-48 16 -78 2 -96 -20 C-72 -12 -46 2 -10 10 Z" fill="#176B5E" stroke={strokeGold} strokeWidth="0.9" />
        <path d="M-24 14 C-58 4 -78 -14 -92 -34 C-68 -20 -44 -2 -16 8 Z" fill="#218373" stroke={strokeGold} strokeWidth="0.8" />
        <ellipse cx="-68" cy="-14" rx="5.5" ry="7.5" fill="#1C5A8E" stroke="#C8A253" strokeWidth="0.9" />
        <ellipse cx="-52" cy="-6" rx="5" ry="7" fill="#1C5A8E" stroke="#C8A253" strokeWidth="0.9" />
        <path d="M-8 16 C4 8 10 -8 4 -24 C2 -32 -4 -35 -8 -30 C-11 -26 -8 -20 -3 -20 C0 -10 -7 2 -14 14 Z" fill={`url(#pk_${uid})`} stroke={strokeGold} strokeWidth="1" />
        <path d="M-6 -33 L-10 -41 M-3 -34 L-4 -42 M0 -33 L2 -40" stroke={strokeGold} strokeWidth="0.9" />
        <circle cx="-10" cy="-41" r="1.4" fill="#E3D3AE" />
        <circle cx="-4" cy="-42" r="1.4" fill="#E3D3AE" />
        <circle cx="2" cy="-40" r="1.4" fill="#E3D3AE" />
        <path d="M3 -29 L11 -26 L4 -23 Z" fill="#E3C376" />
        <circle cx="0" cy="-28" r="1.2" fill="#FAF7F2" />
      </g>
    </svg>
  );
}

export function PalaceLakeBackdrop({ className = 'w-full max-w-[360px] mx-auto' }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg viewBox="0 0 380 120" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`pal_${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F4E2B6" stopOpacity="0.92" />
          <stop offset="65%" stopColor="#B89452" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#0E4D4F" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      {/* Illuminated Royal Palace Silhouette */}
      <path
        d="M35,84 L35,54 L52,54 L52,38 C58,24 68,24 74,38 L74,54 L96,54 L96,34 L112,34 L112,24 C126,6 144,6 158,24 L158,34 L172,34 C180,8 200,8 208,34 L222,34 L222,24 C236,6 254,6 268,24 L268,34 L284,34 L284,54 L306,54 L306,38 C312,24 322,24 328,38 L328,54 L345,54 L345,84 Z"
        fill={`url(#pal_${uid})`}
        stroke="#E3D3AE"
        strokeWidth="0.9"
      />
      {/* Illuminated Arched Windows */}
      {[64, 134, 190, 246, 316].map((cx) => (
        <rect key={cx} x={cx - 4} y="60" width="8" height="14" rx="4" fill="#FFF2CA" opacity="0.65" />
      ))}
      {/* Waterline & Lake Reflection */}
      <line x1="15" y1="84" x2="365" y2="84" stroke="#E3D3AE" strokeWidth="1.2" opacity="0.8" />
      <g opacity="0.32" transform="translate(0, 168) scale(1, -0.35)">
        <path
          d="M52,84 L52,38 L158,34 L190,10 L222,34 L328,38 L328,84 Z"
          fill="#F4E2B6"
        />
      </g>
      <ellipse cx="190" cy="96" rx="140" ry="3" fill="#7DE0D2" opacity="0.22" />
      <ellipse cx="190" cy="105" rx="95" ry="2" fill="#E3D3AE" opacity="0.25" />
    </svg>
  );
}

export function HaldiArtIllustration({ className = 'w-44 h-28 mx-auto' }) {
  return (
    <svg viewBox="0 0 220 130" className={className} aria-hidden="true">
      {/* Backing Peacock Feather */}
      <g transform="translate(54, 108) rotate(-32) scale(0.42)">
        <MorPankhFeather className="w-[140px] h-[210px]" />
      </g>
      <g transform="translate(168, 108) rotate(32) scale(0.42)">
        <MorPankhFeather className="w-[140px] h-[210px]" />
      </g>
      {/* Brass Urli Bowl Left */}
      <ellipse cx="86" cy="76" rx="34" ry="11" fill="#F2B824" stroke="#8F6314" strokeWidth="1.5" />
      <path d="M52 76 C52 104 120 104 120 76 Z" fill="#C9983A" stroke="#7A5210" strokeWidth="1.4" />
      <ellipse cx="86" cy="75" rx="26" ry="7" fill="#FAD23C" />
      {/* Marigold Garland Accents */}
      {[
        { cx: 52, cy: 96, r: 9, fill: '#F59E0B' },
        { cx: 66, cy: 102, r: 10, fill: '#EA580C' },
        { cx: 112, cy: 98, r: 9, fill: '#FBBF24' },
        { cx: 152, cy: 98, r: 10, fill: '#F59E0B' },
        { cx: 168, cy: 93, r: 8, fill: '#EA580C' },
      ].map((m, idx) => (
        <g key={idx}>
          <circle cx={m.cx} cy={m.cy} r={m.r} fill={m.fill} stroke="#92400E" strokeWidth="0.8" />
          <circle cx={m.cx} cy={m.cy} r={m.r * 0.45} fill="#FDE68A" opacity="0.7" />
        </g>
      ))}
      {/* Second Brass Bowl + Mango Leaves */}
      <ellipse cx="136" cy="84" rx="28" ry="9" fill="#F2B824" stroke="#8F6314" strokeWidth="1.5" />
      <path d="M108 84 C108 106 164 106 164 84 Z" fill="#B7842B" stroke="#7A5210" strokeWidth="1.4" />
      <ellipse cx="136" cy="83" rx="21" ry="5.5" fill="#FCE055" />
    </svg>
  );
}

export function SangeetDholakIllustration({ className = 'w-44 h-28 mx-auto' }) {
  return (
    <svg viewBox="0 0 220 130" className={className} aria-hidden="true">
      {/* Peacock Feather Behind */}
      <g transform="translate(158, 102) rotate(36) scale(0.42)">
        <MorPankhFeather className="w-[140px] h-[210px]" />
      </g>
      {/* Draped Magenta Embroidered Cloth */}
      <path
        d="M36 96 Q110 72 184 96 L176 116 Q110 106 44 116 Z"
        fill="#9E2A5B"
        stroke="#E3C376"
        strokeWidth="1.2"
      />
      {/* Ornate Wooden Dholak */}
      <g transform="translate(106, 72) rotate(-12)">
        <ellipse cx="-44" cy="0" rx="11" ry="24" fill="#F5EBDC" stroke="#78350F" strokeWidth="1.6" />
        <path d="M-44 -24 C-16 -30 18 -30 44 -22 L44 22 C18 30 -16 30 -44 24 Z" fill="#7C3415" stroke="#D4AF37" strokeWidth="1.4" />
        <ellipse cx="44" cy="0" rx="9" ry="22" fill="#EFE0C9" stroke="#78350F" strokeWidth="1.5" />
        {/* Rope Lacing */}
        <path d="M-38 -22 L-16 25 L6 -27 L28 24 L40 -20" fill="none" stroke="#E3C376" strokeWidth="1.5" />
        <path d="M-38 22 L-16 -25 L6 27 L28 -24 L40 20" fill="none" stroke="#F5E5BC" strokeWidth="1" opacity="0.8" />
      </g>
      {/* Musical Notes & Roses */}
      <text x="54" y="42" fill="#B69A70" fontSize="18" fontFamily="serif">♪</text>
      <text x="150" y="34" fill="#9E2A5B" fontSize="20" fontFamily="serif">♫</text>
      <circle cx="62" cy="102" r="8" fill="#C4457B" stroke="#E3D3AE" strokeWidth="0.9" />
      <circle cx="152" cy="102" r="8" fill="#EAB308" stroke="#92400E" strokeWidth="0.9" />
    </svg>
  );
}

/**
 * Circular Antique Gold Scalloped Portrait Frame cradled by crossed peacock feathers & lotus (Pages 3 & 4)
 */
export function PortraitMedallionFrame({
  src,
  alt,
  placeholderLabel = 'Photo',
}) {
  return (
    <div className="relative mx-auto my-4 flex h-56 w-56 items-center justify-center sm:h-60 sm:w-60">
      {/* Flanking Feathers */}
      <div className="pointer-events-none absolute -bottom-2 -left-4 rotate-[-42deg] opacity-90">
        <MorPankhFeather className="h-28 w-20" />
      </div>
      <div className="pointer-events-none absolute -bottom-2 -right-4 rotate-[42deg] scale-x-[-1] opacity-90">
        <MorPankhFeather className="h-28 w-20" />
      </div>

      {/* Ornate Scalloped Gold Ring */}
      <div className="relative h-44 w-44 rounded-full p-2 sm:h-48 sm:w-48 bg-gradient-to-br from-[#F3E2B3] via-[#C8A253] to-[#8F6A2E] shadow-[0_14px_32px_rgba(8,45,46,0.2)]">
        <div className="h-full w-full rounded-full border-2 border-[#FAF7F2] bg-[#EFE9DC] overflow-hidden flex items-center justify-center">
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt={alt}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-4 text-center">
              <span className="font-serif text-base font-medium text-[#0E4D4F]/75">
                {placeholderLabel}
              </span>
              <span className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#9A7A42]">
                Portrait
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Lotus Cradle */}
      <div className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 z-10">
        <LotusFlower className="h-11 w-16" variant="magenta" />
      </div>
    </div>
  );
}

/**
 * Peacock-Feather-Shaped Pointed Gallery Photo Frame (Page 5)
 */
export function FeatherShapedGalleryFrame({
  src,
  alt,
  caption,
  placeholderTitle = 'Our Moment',
}) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full max-w-[235px] pt-7 pb-4">
        {/* Peacock Eye Crest at Apex */}
        <div className="pointer-events-none absolute left-1/2 top-0 z-20 -translate-x-1/2">
          <div className="h-12 w-12 rounded-full bg-gradient-to-b from-[#25978D] via-[#1B578F] to-[#0B1C3D] p-1.5 ring-2 ring-[#C8A253] shadow-md flex items-center justify-center">
            <div className="h-5 w-4 rounded-full bg-[#091532] ring-2 ring-[#3FC2B6]" />
          </div>
        </div>

        {/* Pointed Mughal / Peacock Feather Frame */}
        <div
          className="relative mx-auto aspect-[4/5] w-full overflow-hidden border-[3px] border-[#C8A253] bg-[#0B3C3E] p-2 shadow-[0_14px_30px_rgba(8,45,46,0.2)]"
          style={{
            borderRadius: '52% 52% 48% 48% / 60% 60% 38% 38%',
          }}
        >
          <div
            className="h-full w-full overflow-hidden border border-[#E3D3AE]/80 bg-[#EDE6D7] flex items-center justify-center"
            style={{
              borderRadius: '52% 52% 48% 48% / 60% 60% 38% 38%',
            }}
          >
            {src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={src}
                alt={alt}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center justify-center px-5 text-center">
                <LotusFlower className="h-8 w-12 mb-2 opacity-75" variant="teal" />
                <span className="font-serif text-sm font-medium text-[#0E4D4F]/80">
                  {placeholderTitle}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Lotus Base Crest */}
        <div className="pointer-events-none absolute -bottom-1 left-1/2 z-20 -translate-x-1/2">
          <LotusFlower className="h-9 w-14" variant="magenta" />
        </div>
      </div>

      {caption && (
        <p className="mt-2 font-script text-lg text-[#0E4D4F] tracking-wide">
          {caption}
        </p>
      )}
    </div>
  );
}

/**
 * Reusable Royal Mughal Scalloped Arch Card Container
 * Recreates the ivory-and-gold scalloped arch silhouette framed inside deep peacock teal borders (Pages 2-12)
 */
export function MughalArchFrame({
  children,
  showPillars = false,
  showApexLamp = false,
  tasselVariant = 'pearl',
  id,
  className = '',
}) {
  return (
    <section
      id={id}
      className={`relative overflow-hidden bg-gradient-to-b from-[#0C4648] via-[#0E4D4F] to-[#082D2E] px-3 py-8 sm:px-6 sm:py-12 ${className}`}
    >
      <TealLatticeWatermarkBg />

      {/* Top Corner Feathers */}
      <div className="pointer-events-none absolute -left-6 top-6 rotate-[28deg] opacity-85 hidden sm:block">
        <MorPankhFeather className="h-36 w-24" goldOutline />
      </div>
      <div className="pointer-events-none absolute -right-6 top-6 rotate-[-28deg] scale-x-[-1] opacity-85 hidden sm:block">
        <MorPankhFeather className="h-36 w-24" goldOutline />
      </div>

      <div className="relative mx-auto max-w-2xl">
        {/* Optional Sculpted Side Pillars (Pages 8 & 11) */}
        {showPillars && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-12 -left-2 z-20 hidden w-4 rounded-full bg-gradient-to-b from-[#E3D3AE] via-[#9C7A3C] to-[#082D2E] border border-[#F5E5BC]/60 sm:block"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-12 -right-2 z-20 hidden w-4 rounded-full bg-gradient-to-b from-[#E3D3AE] via-[#9C7A3C] to-[#082D2E] border border-[#F5E5BC]/60 sm:block"
            />
          </>
        )}

        {/* Inner Ivory Arch Panel */}
        <div
          className="relative overflow-hidden bg-[#FAF7F2] px-5 pt-14 pb-10 sm:px-10 sm:pt-16 sm:pb-12 shadow-[0_24px_60px_rgba(3,20,21,0.45)] border-2 border-[#C8A253]"
          style={{
            borderRadius: '210px 210px 26px 26px / 110px 110px 26px 26px',
          }}
        >
          <IvoryFeatherWatermarkBg />

          {/* Inner Fine Gold Arch Rule */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 border border-[#C8A253]/70"
            style={{
              borderRadius: '200px 200px 20px 20px / 102px 102px 20px 20px',
            }}
          />

          {/* Top Flanking Corner Feathers on Ivory Arch */}
          <div className="pointer-events-none absolute -left-3 -top-2 rotate-[145deg] opacity-80">
            <MorPankhFeather className="h-24 w-16 sm:h-28 sm:w-20" />
          </div>
          <div className="pointer-events-none absolute -right-3 -top-2 rotate-[-145deg] scale-x-[-1] opacity-80">
            <MorPankhFeather className="h-24 w-16 sm:h-28 sm:w-20" />
          </div>

          {/* Hanging Side Tassels */}
          <div className="pointer-events-none absolute left-7 top-6 z-10 sm:left-12">
            <HangingTassel className="h-14 w-5 sm:h-16" variant={tasselVariant} />
          </div>
          <div className="pointer-events-none absolute right-7 top-6 z-10 sm:right-12">
            <HangingTassel className="h-14 w-5 sm:h-16" variant={tasselVariant} />
          </div>

          {/* Apex Hanging Lamp / Kalash */}
          {showApexLamp && (
            <div className="pointer-events-none absolute left-1/2 top-2 z-10 -translate-x-1/2">
              <HangingTassel className="h-14 w-6" variant="bell" />
            </div>
          )}

          <div className="relative z-10">{children}</div>
        </div>
      </div>
    </section>
  );
}
