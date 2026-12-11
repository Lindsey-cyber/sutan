import type { CardType } from '../types';

/** 四种苏丹卡的塔罗徽记，绘制在以 (0,0) 为中心、约 ±50 的区域 */
export function Sigil({ type, color, glow, variant = 'west' }: { type: CardType; color: string; glow: string; variant?: 'west' | 'east' | 'japan' }) {
  const s = { stroke: color, strokeWidth: 2, fill: 'none', strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  if (variant === 'japan') {
    const j = JapanSigil({ type, color, glow, s });
    if (j) return j;
  }
  if (variant === 'east') {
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

/** 战国徽记：太刀与胁差、椿、小判、裂兜 */
function JapanSigil({ type, color, glow, s }: { type: CardType; color: string; glow: string; s: Stroke }) {
  switch (type) {
    case 'kill':
      return (
        <g>
          <circle cx={0} cy={-6} r={40} fill="#f5f5f4" opacity={0.08} />
          <circle cx={14} cy={-26} r={14} fill={glow} opacity={0.25} />
          {/* 太刀（弧刃）与胁差交叉 */}
          <g transform="rotate(-38)">
            <path d="M -3 -56 Q 4 -20 3 26 L -3 26 Q -2 -20 -7 -54 Z" {...s} fill="#e7e5e4" strokeWidth={1.2} />
            <rect x={-8} y={26} width={11} height={4} fill={color} />
            <rect x={-5} y={30} width={6} height={26} {...s} fill="#1c1917" strokeWidth={1.2} />
            {[34, 40, 46, 52].map((y) => <path key={y} d={`M -5 ${y} l 6 3`} stroke={color} strokeWidth={0.8} />)}
          </g>
          <g transform="rotate(38)">
            <path d="M -2 -36 Q 3 -10 2 18 L -3 18 Q -2 -10 -5 -34 Z" {...s} fill="#d6d3d1" strokeWidth={1.2} />
            <rect x={-6} y={18} width={9} height={3} fill={color} />
            <rect x={-4} y={21} width={5} height={18} {...s} fill="#1c1917" strokeWidth={1.2} />
          </g>
          <path d="M 0 40 Q -6 50 0 56 Q 6 50 0 40 Z" fill="#dc2626" />
          {/* 三方台 */}
          <path d="M -26 58 L 26 58 L 22 64 L -22 64 Z" {...s} strokeWidth={1.2} fill="#1c1917" />
        </g>
      );
    case 'lust':
      return (
        <g>
          <circle r={44} fill={glow} opacity={0.1} />
          {/* 椿：五片圆瓣 + 金蕊 */}
          {[0, 72, 144, 216, 288].map((a) => (
            <g key={a} transform={`rotate(${a})`}>
              <path d="M 0 -4 C 20 -12 24 -38 0 -40 C -24 -38 -20 -12 0 -4 Z" {...s} fill="#3b0718" />
              <path d="M 0 -10 C 10 -16 12 -30 0 -32" stroke={glow} strokeWidth={0.8} fill="none" opacity={0.5} />
            </g>
          ))}
          <circle r={11} fill="#fde68a" />
          {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) => (
            <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 8} cy={Math.sin((a * Math.PI) / 180) * 8} r={1.6} fill="#ca8a04" />
          ))}
          {/* 落瓣 */}
          <path d="M 34 44 C 42 40 48 46 42 52 C 36 54 32 50 34 44 Z" fill={color} opacity={0.8} />
          <path d="M -40 40 C -34 36 -28 42 -34 48 Z" fill={color} opacity={0.6} />
        </g>
      );
    case 'luxury':
      return (
        <g>
          <circle r={46} fill={glow} opacity={0.1} />
          {/* 小判金币：椭圆、刻纹 */}
          {[[-20, -12, -14], [16, -20, 12], [0, 16, 0]].map(([x, y, r], i) => (
            <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
              <ellipse rx={15} ry={24} {...s} fill={i === 2 ? color : '#2b1f05'} />
              {[-12, -4, 4, 12].map((dy) => <path key={dy} d={`M -9 ${dy} L 9 ${dy}`} stroke={i === 2 ? '#2b1f05' : color} strokeWidth={0.8} opacity={0.7} />)}
              <rect x={-4} y={-18} width={8} height={6} fill="none" stroke={i === 2 ? '#2b1f05' : color} strokeWidth={0.8} />
            </g>
          ))}
          <path d="M -46 48 L -30 48 M 30 48 L 46 48" stroke={glow} strokeWidth={1.5} />
        </g>
      );
    case 'conquer':
      return (
        <g>
          <circle r={46} fill={glow} opacity={0.08} />
          {/* 兜：钵、吹返、新月前立（断裂） */}
          <path d="M -30 10 Q -30 -30 0 -32 Q 30 -30 30 10 Z" {...s} fill="#1c1917" />
          {[-20, -10, 0, 10, 20].map((x) => <path key={x} d={`M ${x} -30 Q ${x * 1.1} -10 ${x * 1.2} 10`} stroke={color} strokeWidth={0.7} />)}
          <path d="M -30 10 L -46 4 L -42 18 L -30 16 Z M 30 10 L 46 4 L 42 18 L 30 16 Z" {...s} fill={color} />
          <path d="M -38 16 Q 0 34 38 16 L 34 26 Q 0 42 -34 26 Z" {...s} fill="#1c1917" />
          {/* 新月前立，右角断开 */}
          <path d="M -26 -40 Q 0 -20 14 -44" stroke={glow} strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M 20 -52 L 30 -62" stroke={glow} strokeWidth={4} strokeLinecap="round" />
          <path d="M 4 -32 L -2 -14 L 6 -2 L -2 12" stroke="#0B090C" strokeWidth={3} fill="none" />
          <path d="M 4 -32 L -2 -14 L 6 -2 L -2 12" stroke={glow} strokeWidth={1} fill="none" />
          <path d="M -26 50 Q 0 42 26 50" {...s} strokeWidth={1.5} />
        </g>
      );
  }
}
