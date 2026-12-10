import type { CardType } from '../types';

/** 四种苏丹卡的塔罗徽记，绘制在以 (0,0) 为中心、约 ±50 的区域 */
export function Sigil({ type, color, glow }: { type: CardType; color: string; glow: string }) {
  const s = { stroke: color, strokeWidth: 2, fill: 'none', strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  switch (type) {
    case 'kill':
      return (
        <g>
          <path d="M -34 -30 A 40 40 0 1 0 34 -30 A 30 30 0 1 1 -34 -30 Z" fill={glow} opacity={0.12} />
          <path d="M 0 -52 L 7 -38 L 7 22 L 0 46 L -7 22 L -7 -38 Z" {...s} fill="#1a0505" />
          <path d="M 0 -38 L 0 30" stroke={glow} strokeWidth={1} opacity={0.7} />
          <path d="M -24 -30 Q 0 -22 24 -30 L 22 -24 Q 0 -16 -22 -24 Z" {...s} fill={color} />
          <circle cx={0} cy={-46} r={5} {...s} fill={color} />
          <path d="M 0 48 Q -6 58 0 64 Q 6 58 0 48 Z" fill="#dc2626" />
          <path d="M -40 10 Q -30 40 0 52 M 40 10 Q 30 40 0 52" {...s} strokeWidth={1} opacity={0.5} />
        </g>
      );
    case 'lust':
      return (
        <g>
          <circle r={44} fill={glow} opacity={0.1} />
          {[0, 72, 144, 216, 288].map((a) => (
            <path key={a} transform={`rotate(${a})`} d="M 0 0 C 14 -10 18 -34 0 -44 C -18 -34 -14 -10 0 0 Z" {...s} fill="#2a0d3a" />
          ))}
          {[36, 108, 180, 252, 324].map((a) => (
            <path key={a} transform={`rotate(${a})`} d="M 0 0 C 8 -8 10 -22 0 -28 C -10 -22 -8 -8 0 0 Z" {...s} fill={color} opacity={0.75} />
          ))}
          <circle r={6} fill={glow} />
          <path d="M -50 40 C -30 20 -10 60 10 40 C 30 20 40 50 52 36" {...s} strokeWidth={2.5} />
          <path d="M 48 34 l 8 2 l -6 5" {...s} />
          <circle cx={-48} cy={39} r={2} fill={glow} />
        </g>
      );
    case 'luxury':
      return (
        <g>
          <circle r={46} fill={glow} opacity={0.1} />
          <path d="M -30 -40 L 30 -40 Q 30 -4 6 4 L 6 26 Q 22 30 22 38 L -22 38 Q -22 30 -6 26 L -6 4 Q -30 -4 -30 -40 Z" {...s} fill="#2b1f05" />
          <path d="M -26 -30 L 26 -30" stroke={color} strokeWidth={1} />
          {[[-12, -48], [6, -54], [20, -46], [-2, -62]].map(([x, y], i) => (
            <g key={i}><circle cx={x} cy={y} r={7} {...s} fill={color} /><circle cx={x} cy={y} r={3.5} stroke="#2b1f05" strokeWidth={1} fill="none" /></g>
          ))}
          <path d="M -46 50 L -34 50 M -40 44 L -40 56 M 40 46 L 52 46 M 46 40 L 46 52" stroke={glow} strokeWidth={1.5} />
          <circle cy={-12} r={4} fill={glow} />
        </g>
      );
    case 'conquer':
      return (
        <g>
          <circle r={46} fill={glow} opacity={0.08} />
          <path d="M -38 10 L -42 -32 L -20 -8 L 0 -44 L 20 -8 L 42 -32 L 38 10 Z" {...s} fill="#10151d" />
          <path d="M -38 10 L 38 10 L 36 22 L -36 22 Z" {...s} fill={color} />
          <path d="M 4 -40 L -4 -18 L 6 -6 L -2 20" stroke="#0B090C" strokeWidth={3} fill="none" />
          <path d="M 4 -40 L -4 -18 L 6 -6 L -2 20" stroke={glow} strokeWidth={1} fill="none" />
          {[-42, 0, 42].map((x, i) => <circle key={i} cx={x} cy={i === 1 ? -46 : -34} r={3.5} fill={glow} />)}
          {[-30, -18, -6, 6, 18, 30].map((x, i) => (
            <ellipse key={i} cx={x} cy={38 + (i % 2) * 4} rx={6} ry={4} {...s} strokeWidth={1.5} />
          ))}
        </g>
      );
  }
}
