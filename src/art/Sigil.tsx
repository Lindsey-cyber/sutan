import type { CardType } from '../types';

/** 四种苏丹卡的塔罗徽记，绘制在以 (0,0) 为中心、约 ±50 的区域 */
export function Sigil({ type, color, glow, east }: { type: CardType; color: string; glow: string; east?: boolean }) {
  const s = { stroke: color, strokeWidth: 2, fill: 'none', strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  if (east) {
    const e = EastSigil({ type, color, glow, s });
    if (e) return e;
  }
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

type Stroke = { stroke: string; strokeWidth: number; fill: string; strokeLinejoin: 'round'; strokeLinecap: 'round' };

/** 东方徽记：铜钱元宝、冕旒、牡丹、白绫短刃 */
function EastSigil({ type, color, glow, s }: { type: CardType; color: string; glow: string; s: Stroke }) {
  switch (type) {
    case 'luxury':
      return (
        <g>
          <circle r={46} fill={glow} opacity={0.1} />
          {/* 元宝 */}
          <path d="M -36 18 Q -40 -4 -22 -2 Q -14 -18 0 -18 Q 14 -18 22 -2 Q 40 -4 36 18 Q 0 30 -36 18 Z" {...s} fill="#2b1f05" />
          <path d="M -22 -2 Q 0 8 22 -2" {...s} strokeWidth={1.2} />
          <ellipse cy={-8} rx={9} ry={6} fill={color} />
          {/* 铜钱串 */}
          {[[-30, -40], [-6, -50], [20, -42], [36, -24]].map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${i * 18})`}>
              <circle r={9} {...s} fill={color} />
              <rect x={-3} y={-3} width={6} height={6} fill="#2b1f05" />
            </g>
          ))}
          <path d="M -30 -40 Q -18 -52 -6 -50 Q 8 -50 20 -42 Q 30 -34 36 -24" stroke="#b91c1c" strokeWidth={1.4} fill="none" />
          <path d="M -46 44 L -34 44 M 34 44 L 46 44" stroke={glow} strokeWidth={1.5} />
        </g>
      );
    case 'conquer':
      return (
        <g>
          <circle r={46} fill={glow} opacity={0.08} />
          {/* 冕：平天板 + 垂旒，一侧断裂 */}
          <path d="M -46 -30 L 46 -30 L 42 -22 L -42 -22 Z" {...s} fill={color} />
          <path d="M -22 -22 L -22 8 Q 0 18 22 8 L 22 -22" {...s} fill="#10151d" />
          {[-38, -28, -18, 18, 28].map((x) => (
            <g key={x}>
              <line x1={x} y1={-22} x2={x} y2={x > 0 && x > 20 ? 0 : 14} stroke={color} strokeWidth={1} />
              {[0, 7, 14].map((d) => (x > 20 && d > 0 ? null : <circle key={d} cx={x} cy={-14 + d} r={2} fill={glow} />))}
            </g>
          ))}
          <path d="M 38 -22 L 34 -4 L 40 6" stroke={glow} strokeWidth={1} fill="none" opacity={0.6} />
          <path d="M 6 -30 L -2 -10 L 6 0 L -2 16" stroke="#0B090C" strokeWidth={3} fill="none" />
          <path d="M 6 -30 L -2 -10 L 6 0 L -2 16" stroke={glow} strokeWidth={1} fill="none" />
          <path d="M -30 36 Q 0 26 30 36 M -24 44 Q 0 36 24 44" {...s} strokeWidth={1.5} />
        </g>
      );
    case 'kill':
      return (
        <g>
          <circle r={44} fill={glow} opacity={0.1} />
          {/* 白绫 */}
          <path d="M -40 -50 Q -10 -30 -30 0 Q -48 26 -14 50" stroke="#e7e5e4" strokeWidth={7} fill="none" opacity={0.85} strokeLinecap="round" />
          <path d="M -40 -50 Q -10 -30 -30 0 Q -48 26 -14 50" stroke={color} strokeWidth={1} fill="none" />
          {/* 匕首 */}
          <path d="M 12 -50 L 18 -38 L 18 20 L 12 42 L 6 20 L 6 -38 Z" {...s} fill="#1a0505" />
          <path d="M -2 -30 L 26 -30 L 24 -24 L 0 -24 Z" {...s} fill={color} />
          <circle cx={12} cy={-46} r={4} {...s} fill={color} />
          <path d="M 12 44 Q 6 54 12 60 Q 18 54 12 44 Z" fill="#dc2626" />
          {/* 鸩杯 */}
          <path d="M 26 26 L 46 26 L 42 40 L 30 40 Z" {...s} strokeWidth={1.5} fill="#1a0505" />
          <path d="M 28 22 Q 36 14 44 22" stroke={glow} strokeWidth={1} fill="none" opacity={0.7} />
        </g>
      );
    default:
      return null; // lust 沿用花形
  }
}
