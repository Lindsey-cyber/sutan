import type { ReactElement } from 'react';
import { useState } from 'react';
import type { Character } from '../types';

const HEADWEAR: Record<Character['headwear'], (c: string, a: string) => ReactElement> = {
  tiara: (c, a) => (
    <g>
      <path d="M 66 62 Q 100 34 134 62" fill="none" stroke={a} strokeWidth={3} />
      {[76, 88, 100, 112, 124].map((x, i) => <path key={i} d={`M ${x} ${56 - (i === 2 ? 14 : i % 2 ? 8 : 4)} l 4 8 l -4 6 l -4 -6 Z`} fill={a} />)}
      <circle cx={100} cy={40} r={3} fill={c} />
      <path d="M 62 70 Q 52 120 60 160 M 138 70 Q 148 120 140 160" stroke="#120a0f" strokeWidth={14} fill="none" strokeLinecap="round" />
    </g>
  ),
  turban: (c, a) => (
    <g>
      <path d="M 60 70 Q 58 30 100 26 Q 142 30 140 70 Q 120 60 100 62 Q 80 60 60 70 Z" fill={c} stroke={a} strokeWidth={1.5} />
      <path d="M 64 56 Q 100 40 136 56 M 62 64 Q 100 48 138 64" stroke={a} strokeWidth={1} fill="none" opacity={0.6} />
      <path d="M 100 30 l 6 10 l -6 8 l -6 -8 Z" fill={a} />
      <path d="M 100 30 q 10 -14 4 -22" stroke={a} strokeWidth={1.5} fill="none" />
      <path d="M 82 112 Q 100 140 118 112 Q 112 128 100 130 Q 88 128 82 112" fill="#1a120a" />
    </g>
  ),
  helmet: (c, a) => (
    <g>
      <path d="M 62 76 Q 60 30 100 26 Q 140 30 138 76 L 128 74 L 128 60 Q 100 52 72 60 L 72 74 Z" fill={c} stroke={a} strokeWidth={1.5} />
      <path d="M 100 14 L 100 30" stroke={a} strokeWidth={3} />
      <path d="M 96 60 L 104 60 L 102 96 L 98 96 Z" fill={c} stroke={a} strokeWidth={1} />
      <path d="M 74 92 L 92 98 M 126 92 L 108 98" stroke="#7f1d1d" strokeWidth={2} />
      <path d="M 84 116 Q 100 134 116 116" stroke="#2a2420" strokeWidth={8} fill="none" />
    </g>
  ),
  hood: (c, a) => (
    <g>
      <path d="M 52 150 Q 44 40 100 22 Q 156 40 148 150 Q 136 90 100 70 Q 64 90 52 150 Z" fill={c} stroke={a} strokeWidth={1.2} />
      <path d="M 100 26 L 100 46" stroke={a} strokeWidth={1} />
      <circle cx={100} cy={52} r={5} fill="none" stroke={a} strokeWidth={1.5} />
      <path d="M 96 52 L 104 52 M 100 48 L 100 56" stroke={a} strokeWidth={1} />
    </g>
  ),
  crown: (c, a) => (
    <g>
      <path d="M 68 60 L 66 36 L 80 48 L 90 30 L 100 46 L 110 30 L 120 48 L 134 36 L 132 60 Z" fill={a} stroke="#7a5c15" strokeWidth={1} />
      <path d="M 68 60 L 132 60" stroke={c} strokeWidth={4} />
      <circle cx={100} cy={52} r={3} fill={c} />
      <path d="M 64 66 Q 70 40 100 40 Q 130 40 136 66 Q 124 54 100 56 Q 76 54 64 66" fill="#1a0c0c" opacity={0.8} />
    </g>
  ),
  veil: (c, a) => (
    <g>
      <path d="M 56 158 Q 40 60 100 30 Q 160 60 144 158 Q 140 100 100 90 Q 60 100 56 158 Z" fill={c} opacity={0.85} stroke={a} strokeWidth={1} />
      <path d="M 74 96 Q 100 104 126 96 L 122 130 Q 100 142 78 130 Z" fill={c} opacity={0.75} />
      {[80, 90, 100, 110, 120].map((x) => <circle key={x} cx={x} cy={98 + Math.abs(100 - x) * -0.1} r={1.6} fill={a} />)}
      <path d="M 70 50 Q 100 38 130 50" stroke={a} strokeWidth={1.5} fill="none" />
    </g>
  ),
  cap: (c, a) => (
    <g>
      <path d="M 66 64 Q 66 34 100 32 Q 134 34 134 64 Z" fill={c} stroke={a} strokeWidth={1} />
      <path d="M 66 64 L 134 64" stroke={a} strokeWidth={2} />
      <path d="M 120 78 l 8 -3 l 2 8 l -8 3 Z" fill="#7f1d1d" opacity={0.9} />
      <path d="M 74 86 L 90 88 M 110 88 L 126 86" stroke="#0a0a0a" strokeWidth={3} />
    </g>
  ),
  phoenix: (c, a) => (
    <g>
      {/* 凤冠：高髻、凤翅、垂珠 */}
      <path d="M 70 64 Q 72 30 100 24 Q 128 30 130 64 Q 116 52 100 52 Q 84 52 70 64 Z" fill="#120a0f" />
      <path d="M 74 50 Q 100 22 126 50" stroke={a} strokeWidth={3} fill="none" />
      <path d="M 100 22 L 108 8 L 100 14 L 92 8 Z" fill={a} />
      <path d="M 126 46 Q 150 30 160 42 Q 146 42 140 54 Z" fill={a} opacity={0.9} />
      <path d="M 74 46 Q 50 30 40 42 Q 54 42 60 54 Z" fill={a} opacity={0.9} />
      {[78, 89, 100, 111, 122].map((x, i) => <circle key={i} cx={x} cy={44 - (i === 2 ? 10 : i % 2 ? 6 : 2)} r={2.6} fill={i % 2 ? c : a} />)}
      {[64, 136].map((x) => <g key={x}>{[0, 8, 16, 24].map((d) => <circle key={d} cx={x} cy={64 + d} r={1.8} fill={a} />)}</g>)}
      <path d="M 66 70 Q 56 120 64 160 M 134 70 Q 144 120 136 160" stroke="#120a0f" strokeWidth={12} fill="none" strokeLinecap="round" />
      <circle cx={100} cy={72} r={2.2} fill="#dc2626" />
    </g>
  ),
  futou: (c, a) => (
    <g>
      {/* 展脚幞头：两侧长翅 */}
      <path d="M 66 66 Q 64 32 100 30 Q 136 32 134 66 Z" fill="#0c0a09" stroke={a} strokeWidth={1} />
      <path d="M 76 40 Q 100 22 124 40 L 124 50 L 76 50 Z" fill="#0c0a09" />
      <path d="M 132 52 L 196 46 L 196 52 L 132 60 Z" fill="#0c0a09" stroke={a} strokeWidth={0.8} />
      <path d="M 68 52 L 4 46 L 4 52 L 68 60 Z" fill="#0c0a09" stroke={a} strokeWidth={0.8} />
      <path d="M 82 112 Q 100 136 118 112 Q 112 126 100 128 Q 88 126 82 112" fill="#1a120a" />
      <path d="M 96 128 L 100 146 L 104 128" fill="#1a120a" />
    </g>
  ),
  daoguan: (c, a) => (
    <g>
      {/* 道髻 + 莲花冠 + 横簪 */}
      <path d="M 68 70 Q 66 40 100 36 Q 134 40 132 70 Q 116 58 100 58 Q 84 58 68 70 Z" fill="#141018" />
      <ellipse cx={100} cy={34} rx={14} ry={10} fill="#141018" />
      <path d="M 88 34 Q 92 18 100 26 Q 108 18 112 34 Z" fill={a} />
      <path d="M 70 30 L 130 30" stroke={a} strokeWidth={2.2} />
      <circle cx={130} cy={30} r={3} fill={a} />
      <path d="M 86 116 Q 100 150 114 116 Q 112 134 100 140 Q 88 134 86 116" fill="#d6d3d1" opacity={0.7} />
      <path d="M 52 150 Q 70 140 82 150 M 118 150 Q 130 140 148 150" stroke={c} strokeWidth={3} fill="none" />
    </g>
  ),
  jadecrown: (c, a) => (
    <g>
      {/* 束发玉冠 + 横簪 */}
      <path d="M 66 70 Q 64 38 100 34 Q 136 38 134 70 Q 118 58 100 58 Q 82 58 66 70 Z" fill="#120a0a" />
      <path d="M 88 38 L 90 22 Q 100 16 110 22 L 112 38 Z" fill={a} stroke="#7a5c15" strokeWidth={1} />
      <path d="M 92 30 L 108 30" stroke={c} strokeWidth={2} />
      <path d="M 72 28 L 128 28" stroke="#e7e5e4" strokeWidth={2} />
      <circle cx={72} cy={28} r={2.5} fill={c} />
      <path d="M 134 70 Q 142 110 136 150" stroke="#120a0a" strokeWidth={8} fill="none" strokeLinecap="round" />
    </g>
  ),
  kanzashi: (c, a) => (
    <g>
      {/* 垂髪 + 簪 + 椿 */}
      <path d="M 64 70 Q 60 30 100 26 Q 140 30 136 70 Q 120 52 100 52 Q 80 52 64 70 Z" fill="#0d0a0c" />
      <path d="M 66 70 Q 54 130 62 196 M 134 70 Q 146 130 138 196" stroke="#0d0a0c" strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d="M 120 40 L 150 22" stroke={a} strokeWidth={2} />
      {[0, 6, 12].map((d) => <line key={d} x1={148 + d * 0.3} y1={24} x2={148 + d * 0.3} y2={34 + d} stroke={a} strokeWidth={0.8} />)}
      <circle cx={118} cy={42} r={7} fill={c} /><circle cx={118} cy={42} r={2.4} fill="#fde68a" />
      <path d="M 92 118 Q 100 121 108 118" stroke="#b91c1c" strokeWidth={2} fill="none" />
    </g>
  ),
  eboshi: (c, a) => (
    <g>
      {/* 立乌帽子 */}
      <path d="M 70 62 Q 70 42 84 34 L 118 6 Q 128 14 124 30 Q 134 44 130 62 Z" fill="#0c0a09" stroke={a} strokeWidth={0.8} />
      <path d="M 84 34 Q 104 40 124 30" stroke={a} strokeWidth={0.8} fill="none" opacity={0.6} />
      <path d="M 70 62 L 130 62" stroke={c} strokeWidth={3} />
      <path d="M 86 116 Q 100 132 114 116" stroke="#1a120a" strokeWidth={3} fill="none" />
      <path d="M 96 126 L 100 140 L 104 126" fill="#1a120a" />
    </g>
  ),
  kabuto: (c, a) => (
    <g>
      {/* 兜：钵 + 吹返 + 新月前立 */}
      <path d="M 62 78 Q 60 34 100 30 Q 140 34 138 78 L 126 74 L 126 62 Q 100 56 74 62 L 74 74 Z" fill={c} stroke={a} strokeWidth={1.2} />
      {[80, 90, 100, 110, 120].map((x) => <path key={x} d={`M ${x} 34 Q ${x} 46 ${x} 60`} stroke={a} strokeWidth={0.6} opacity={0.6} />)}
      <path d="M 62 70 L 44 62 L 48 80 L 62 80 Z M 138 70 L 156 62 L 152 80 L 138 80 Z" fill={c} stroke={a} strokeWidth={1} />
      <path d="M 70 28 Q 100 46 130 28" stroke="#fde68a" strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M 74 100 L 92 104 M 126 100 L 108 104" stroke="#7f1d1d" strokeWidth={2} />
      <path d="M 84 120 Q 100 136 116 120" stroke="#2a2420" strokeWidth={7} fill="none" />
    </g>
  ),
  zukin: (c, a) => (
    <g>
      {/* 僧侣：剃发 + 袈裟 + 念珠 */}
      <ellipse cx={100} cy={70} rx={33} ry={26} fill="#3a2a24" />
      <path d="M 70 64 Q 100 40 130 64" stroke="#000" strokeOpacity={0.25} strokeWidth={2} fill="none" />
      <path d="M 40 220 L 70 150 L 120 220 Z" fill={a} opacity={0.75} />
      <path d="M 70 150 L 130 220" stroke={c} strokeWidth={6} />
      {Array.from({ length: 11 }).map((_, i) => <circle key={i} cx={78 + i * 4.5} cy={160 + Math.sin(i / 3) * 6} r={2.4} fill="#7c2d12" />)}
    </g>
  ),
  chonmage: (c, a) => (
    <g>
      {/* 月代 + 丁髷 */}
      <path d="M 66 70 Q 66 50 74 46 L 126 46 Q 134 50 134 70 Q 120 60 100 60 Q 80 60 66 70 Z" fill="#0d0a0a" />
      <path d="M 74 46 Q 100 38 126 46" fill="#3a2a24" />
      <path d="M 94 42 Q 100 18 112 26 Q 106 30 104 42 Z" fill="#0d0a0a" />
      <path d="M 96 36 L 108 36" stroke={a} strokeWidth={2} />
      <path d="M 92 118 Q 100 116 110 120" stroke="#000" strokeOpacity={0.6} strokeWidth={1.4} fill="none" />
    </g>
  ),
  hachigane: (c, a) => (
    <g>
      {/* 乱发 + 钵卷 + 额前铁片 */}
      <path d="M 64 76 Q 58 36 100 32 Q 142 36 136 76 L 130 62 L 124 74 L 116 58 L 108 70 L 100 56 L 92 70 L 84 58 L 76 74 L 70 62 Z" fill="#0d0a0a" />
      <path d="M 64 66 Q 100 56 136 66 L 136 74 Q 100 64 64 74 Z" fill="#e7e5e4" />
      <rect x={90} y={60} width={20} height={9} fill="#57534e" stroke={a} strokeWidth={0.8} />
      <path d="M 136 70 L 150 86 L 146 92" stroke="#e7e5e4" strokeWidth={4} fill="none" />
      <path d="M 74 90 L 90 92 M 110 92 L 126 90" stroke="#0a0a0a" strokeWidth={3} />
      <path d="M 116 104 L 124 116" stroke="#7f1d1d" strokeWidth={1.5} />
    </g>
  ),
  mask: (c, a) => (
    <g>
      <path d="M 62 64 Q 64 30 100 30 Q 136 30 138 64 Q 120 50 100 52 Q 80 50 62 64 Z" fill={c} stroke={a} strokeWidth={1} />
      <path d="M 66 86 Q 82 74 98 86 Q 100 92 102 86 Q 118 74 134 86 Q 126 100 110 98 Q 100 96 90 98 Q 74 100 66 86 Z" fill={a} opacity={0.9} />
      <ellipse cx={84} cy={88} rx={6} ry={3} fill="#0B090C" />
      <ellipse cx={116} cy={88} rx={6} ry={3} fill="#0B090C" />
      <path d="M 88 120 Q 100 128 114 118" stroke="#1a0f0f" strokeWidth={2} fill="none" />
    </g>
  ),
};

function SvgBust({ c, dead }: { c: Character; dead?: boolean }) {
  const { main, accent } = c.palette;
  const id = `pb-${c.id}`;
  return (
    <svg viewBox="0 0 200 220" width="100%" height="100%" style={{ display: 'block' }}>
      <defs>
        <radialGradient id={`${id}-bg`} cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor={main} stopOpacity={0.9} />
          <stop offset="100%" stopColor="#0B090C" />
        </radialGradient>
        <linearGradient id={`${id}-skin`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a2a24" />
          <stop offset="100%" stopColor="#1a1210" />
        </linearGradient>
      </defs>
      <rect width={200} height={220} fill={`url(#${id}-bg)`} />
      {/* 细密画式背景纹样 */}
      {Array.from({ length: 6 }).map((_, i) => (
        <circle key={i} cx={100} cy={90} r={50 + i * 18} fill="none" stroke={accent} strokeOpacity={0.08} strokeDasharray="2 6" />
      ))}
      <path d="M 100 8 L 104 20 L 100 32 L 96 20 Z" fill={accent} opacity={0.4} />
      {/* 肩与衣 */}
      <path d="M 20 220 Q 26 160 70 148 Q 100 170 130 148 Q 174 160 180 220 Z" fill={main} stroke={accent} strokeWidth={1.2} />
      <path d="M 70 148 Q 100 196 130 148" fill="none" stroke={accent} strokeWidth={1.5} />
      <path d="M 86 168 L 100 186 L 114 168" fill="none" stroke={accent} strokeWidth={1} opacity={0.7} />
      {c.id === 'batu' && <path d="M 150 160 Q 170 168 172 220" stroke="#0B090C" strokeWidth={14} fill="none" />}
      {/* 颈与头 */}
      <path d="M 88 130 L 88 152 Q 100 160 112 152 L 112 130 Z" fill={`url(#${id}-skin)`} />
      <ellipse cx={100} cy={96} rx={34} ry={42} fill={`url(#${id}-skin)`} />
      {/* 眼中微光 */}
      <path d="M 80 92 Q 86 88 92 92" stroke={dead ? '#555' : accent} strokeWidth={1.6} fill="none" />
      <path d="M 108 92 Q 114 88 120 92" stroke={dead ? '#555' : accent} strokeWidth={1.6} fill="none" />
      {!dead && <><circle cx={86} cy={93} r={1.3} fill="#fff" /><circle cx={114} cy={93} r={1.3} fill="#fff" /></>}
      <path d="M 92 118 Q 100 122 108 118" stroke="#000" strokeOpacity={0.6} strokeWidth={1.4} fill="none" />
      {HEADWEAR[c.headwear](main, accent)}
      <rect x={0} y={0} width={200} height={220} fill="none" stroke={accent} strokeOpacity={0.25} strokeWidth={4} />
    </svg>
  );
}

/** 优先读取 /images/{id}.png，失败则使用 SVG 剪影 */
export function Portrait({ c, dead, className = '' }: { c: Character; dead?: boolean; className?: string }) {
  const [imgOk, setImgOk] = useState(true);
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ filter: dead ? 'grayscale(1) brightness(0.7) contrast(1.1)' : undefined }}>
      {imgOk ? (
        <img
          src={`${import.meta.env.BASE_URL}images/${c.id}.png`}
          alt={c.name}
          className="absolute inset-0 h-full w-full object-cover"
          onError={() => setImgOk(false)}
          draggable={false}
        />
      ) : null}
      {!imgOk && <SvgBust c={c} dead={dead} />}
      {dead && (
        <svg className="pointer-events-none absolute inset-0" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M 70 0 L 100 0 L 100 30 Z" fill="#000" />
          <path d="M 68 0 L 100 32" stroke="#D4AF37" strokeWidth={0.8} />
        </svg>
      )}
    </div>
  );
}
