import type { Card } from '../types';
import { T, PACK } from '../data/active';
import { CARD_META, RANK_META } from '../data/cards';
import { Sigil } from './Sigil';

interface Props { card: Card; width?: number; className?: string; back?: boolean }

/** 暗黑塔罗风苏丹卡（viewBox 240x400） */
export function SultanCard({ card, width = 220, className = '', back = false }: Props) {
  const m = CARD_META[card.type];
  const r = RANK_META[card.rank];
  const gid = `g-${card.uid}`;
  const layers = card.rank === 'gold' ? 3 : card.rank === 'silver' ? 2 : 1;
  if (back) return <CardBack width={width} className={className} />;
  return (
    <div className={`relative ${card.rank === 'gold' ? 'shimmer overflow-hidden' : ''} ${className}`} style={{ width, height: width * 400 / 240, borderRadius: width * 0.06 }}>
      <svg viewBox="0 0 240 400" width="100%" height="100%" style={{ display: 'block', filter: `drop-shadow(0 0 ${12 + layers * 6}px ${m.glow}55)` }}>
        <defs>
          <radialGradient id={`${gid}-bg`} cx="50%" cy="40%" r="70%">
            <stop offset="0%" stopColor={m.deep} />
            <stop offset="100%" stopColor="#060406" />
          </radialGradient>
          <radialGradient id={`${gid}-arch`} cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor={m.glow} stopOpacity={0.28} />
            <stop offset="100%" stopColor={m.glow} stopOpacity={0} />
          </radialGradient>
          <linearGradient id={`${gid}-gold`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f6e7a8" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#7a5c15" />
          </linearGradient>
          <pattern id={`${gid}-pat`} width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M 0 8 L 16 8" stroke={m.frame} strokeWidth={0.4} opacity={0.35} />
          </pattern>
        </defs>
        <rect x={2} y={2} width={236} height={396} rx={14} fill={`url(#${gid}-bg)`} stroke={m.frame} strokeWidth={3} />
        <rect x={2} y={2} width={236} height={396} rx={14} fill={`url(#${gid}-pat)`} />
        {Array.from({ length: layers }).map((_, i) => (
          <rect key={i} x={10 + i * 5} y={10 + i * 5} width={220 - i * 10} height={380 - i * 10} rx={10} fill="none" stroke={`url(#${gid}-gold)`} strokeWidth={i === 0 ? 1.6 : 0.8} opacity={1 - i * 0.2} />
        ))}
        {/* 角饰 */}
        {[[22, 22], [218, 22], [22, 378], [218, 378]].map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(45)`}>
            <rect x={-6} y={-6} width={12} height={12} fill={m.deep} stroke={`url(#${gid}-gold)`} strokeWidth={1.2} />
            <circle r={2} fill={m.glow} />
          </g>
        ))}
        {/* 罗马数字 */}
        <text x={120} y={46} textAnchor="middle" fontFamily={PACK.sigil === 'east' ? '"Ma Shan Zheng", "Noto Serif SC", serif' : 'Cinzel, serif'} fontSize={PACK.sigil === 'east' ? 22 : 20} fill={`url(#${gid}-gold)`} letterSpacing={4}>{m.numeral}</text>
        <path d="M 70 54 L 170 54" stroke={`url(#${gid}-gold)`} strokeWidth={0.8} />
        {/* 拱门 */}
        <path d="M 40 290 L 40 140 Q 40 70 120 66 Q 200 70 200 140 L 200 290 Z" fill={`url(#${gid}-arch)`} stroke={`url(#${gid}-gold)`} strokeWidth={1.4} />
        <path d="M 48 290 L 48 142 Q 48 78 120 74 Q 192 78 192 142 L 192 290" fill="none" stroke={m.frame} strokeWidth={0.8} opacity={0.8} />
        {/* 星辰 */}
        {[[70, 110], [172, 104], [60, 240], [182, 250], [120, 88], [86, 270], [156, 274]].map(([x, y], i) => (
          <path key={i} transform={`translate(${x} ${y}) scale(${0.6 + (i % 3) * 0.25})`} d="M 0 -5 L 1.2 -1.2 L 5 0 L 1.2 1.2 L 0 5 L -1.2 1.2 L -5 0 L -1.2 -1.2 Z" fill="#f6e7a8" opacity={0.8} />
        ))}
        <g transform="translate(120 186) scale(1.15)">
          <Sigil type={card.type} color={m.frame} glow={m.glow} east={PACK.sigil === 'east'} />
        </g>
        {/* 卡名横幅 */}
        <path d="M 26 304 L 214 304 L 204 320 L 214 336 L 26 336 L 36 320 Z" fill="#0B090C" stroke={`url(#${gid}-gold)`} strokeWidth={1.2} />
        <text x={120} y={326} textAnchor="middle" fontFamily="Noto Serif SC, serif" fontWeight={900} fontSize={17} fill="#f3e3a6" letterSpacing={2}>{m.name}·{card.title}</text>
        {/* 品级 */}
        <text x={120} y={358} textAnchor="middle" fontFamily="Noto Serif SC, serif" fontSize={11} fill={r.color} letterSpacing={6}>{r.name}{PACK.sigil === 'east' ? '密诏' : '密旨'}</text>
        <g transform="translate(120 372)">
          {Array.from({ length: layers }).map((_, i) => (
            <path key={i} transform={`translate(${(i - (layers - 1) / 2) * 14} 0)`} d="M 0 -5 L 4 0 L 0 5 L -4 0 Z" fill={r.color} />
          ))}
        </g>
      </svg>
    </div>
  );
}

export function CardBack({ width = 220, className = '' }: { width?: number; className?: string }) {
  return (
    <div className={className} style={{ width, height: width * 400 / 240 }}>
      <svg viewBox="0 0 240 400" width="100%" height="100%" style={{ display: 'block', filter: 'drop-shadow(0 0 18px rgba(212,175,55,0.25))' }}>
        <defs>
          <linearGradient id="cb-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f6e7a8" /><stop offset="50%" stopColor="#D4AF37" /><stop offset="100%" stopColor="#7a5c15" />
          </linearGradient>
          <pattern id="cb-pat" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 12 0 L 24 12 L 12 24 L 0 12 Z" fill="none" stroke="#D4AF37" strokeWidth={0.5} opacity={0.35} />
            <circle cx={12} cy={12} r={1.5} fill="#D4AF37" opacity={0.5} />
          </pattern>
        </defs>
        <rect x={2} y={2} width={236} height={396} rx={14} fill="#120d10" stroke="url(#cb-gold)" strokeWidth={2} />
        <rect x={14} y={14} width={212} height={372} rx={8} fill="url(#cb-pat)" stroke="url(#cb-gold)" strokeWidth={1} />
        <circle cx={120} cy={200} r={54} fill="#0B090C" stroke="url(#cb-gold)" strokeWidth={1.5} />
        <circle cx={120} cy={200} r={46} fill="none" stroke="#991B1B" strokeWidth={1} />
        {Array.from({ length: 16 }).map((_, i) => (
          <path key={i} transform={`translate(120 200) rotate(${i * 22.5})`} d="M 0 -46 L 3 -60 L 0 -72 L -3 -60 Z" fill="#D4AF37" opacity={i % 2 ? 0.5 : 0.9} />
        ))}
        <path d="M 120 168 L 132 196 L 120 232 L 108 196 Z" fill="url(#cb-gold)" />
        <path d="M 96 190 Q 120 150 144 190" fill="none" stroke="url(#cb-gold)" strokeWidth={1.5} />
        <text x={120} y={300} textAnchor="middle" fontFamily="Noto Serif SC, serif" fontSize={14} fill="#D4AF37" letterSpacing={8}>{T.decree}</text>
      </svg>
    </div>
  );
}
