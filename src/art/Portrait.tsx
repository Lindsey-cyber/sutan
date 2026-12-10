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
