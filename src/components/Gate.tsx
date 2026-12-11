import { motion } from 'framer-motion';
import type { WorldPack } from '../worlds/types';
import { PACKS } from '../worlds';
import { Portrait } from '../art/Portrait';
import { sfx } from '../audio/synth';

function savedInfo(p: WorldPack) {
  try {
    const w = JSON.parse(localStorage.getItem(p.storageKey) || 'null');
    if (!w || !w.events?.length) return null;
    const dead = Object.values(w.status as Record<string, { state: string }>).filter((s) => s.state === 'dead').length;
    return `进行中 · 第 ${w.day} 夜 · 已有 ${dead} 人殒命`;
  } catch { return null; }
}

function Arch({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 200 140" className="h-28 w-auto">
      <defs><radialGradient id="ga" cx="50%" cy="60%" r="60%"><stop offset="0%" stopColor={color} stopOpacity={0.45} /><stop offset="100%" stopColor={color} stopOpacity={0} /></radialGradient></defs>
      <rect width={200} height={140} fill="url(#ga)" />
      <path d="M 100 8 Q 130 30 130 58 L 130 130 L 70 130 L 70 58 Q 70 30 100 8 Z" fill="none" stroke={color} strokeWidth={2} />
      <path d="M 100 2 L 100 10" stroke={color} strokeWidth={2} /><circle cx={100} cy={2} r={2} fill={color} />
      <path d="M 30 130 L 30 76 Q 30 56 46 50 Q 62 56 62 76 L 62 130 M 138 130 L 138 76 Q 138 56 154 50 Q 170 56 170 76 L 170 130" fill="none" stroke={color} strokeWidth={1.2} opacity={0.7} />
      <path d="M 82 130 L 82 76 Q 82 58 100 50 Q 118 58 118 76 L 118 130" fill={color} opacity={0.15} />
      {[[20, 20], [178, 28], [56, 12], [150, 8]].map(([x, y], i) => <path key={i} transform={`translate(${x} ${y})`} d="M 0 -4 L 1 -1 L 4 0 L 1 1 L 0 4 L -1 1 L -4 0 L -1 -1 Z" fill={color} />)}
      <path d="M 10 130 L 190 130" stroke={color} strokeWidth={1.5} />
    </svg>
  );
}

function Pavilion({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 200 140" className="h-28 w-auto">
      <defs><radialGradient id="gp" cx="50%" cy="60%" r="60%"><stop offset="0%" stopColor={color} stopOpacity={0.45} /><stop offset="100%" stopColor={color} stopOpacity={0} /></radialGradient></defs>
      <rect width={200} height={140} fill="url(#gp)" />
      <circle cx={156} cy={26} r={13} fill="#f5e6b8" opacity={0.85} />
      {/* 重檐 */}
      <path d="M 20 56 Q 60 52 70 38 L 130 38 Q 140 52 180 56 Q 150 58 140 50 L 60 50 Q 50 58 20 56 Z" fill="#1a0b08" stroke="#D4AF37" strokeWidth={1.2} />
      <path d="M 44 34 Q 72 30 80 18 L 120 18 Q 128 30 156 34 Q 136 36 128 30 L 72 30 Q 64 36 44 34 Z" fill="#1a0b08" stroke="#D4AF37" strokeWidth={1.2} />
      <path d="M 96 18 L 100 6 L 104 18" fill="#D4AF37" />
      <rect x={64} y={50} width={72} height={6} fill="#D4AF37" opacity={0.6} />
      {[70, 88, 112, 130].map((x) => <rect key={x} x={x - 3} y={56} width={6} height={60} fill={color} />)}
      <rect x={76} y={64} width={48} height={52} fill="#0B090C" stroke="#D4AF37" strokeWidth={0.8} />
      <path d="M 100 64 L 100 116" stroke="#D4AF37" strokeWidth={0.8} />
      <path d="M 40 116 L 160 116 L 170 128 L 30 128 Z" fill="#1a0b08" stroke="#D4AF37" strokeWidth={1} />
      {[50, 150].map((x) => <g key={x}><line x1={x} y1={56} x2={x} y2={66} stroke="#D4AF37" strokeWidth={0.8} /><ellipse cx={x} cy={74} rx={6} ry={8} fill={color} /><ellipse cx={x} cy={74} rx={6} ry={8} fill="#fde68a" opacity={0.25} /></g>)}
      <path d="M 10 132 L 190 132" stroke="#D4AF37" strokeWidth={1.5} />
    </svg>
  );
}

function Castle({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 200 140" className="h-28 w-auto">
      <defs><radialGradient id="gc" cx="50%" cy="60%" r="60%"><stop offset="0%" stopColor={color} stopOpacity={0.4} /><stop offset="100%" stopColor={color} stopOpacity={0} /></radialGradient></defs>
      <rect width={200} height={140} fill="url(#gc)" />
      <circle cx={150} cy={28} r={14} fill="#f5e6b8" opacity={0.9} />
      {/* 天守：三重屋顶 + 石垣 */}
      <path d="M 50 128 L 60 96 L 140 96 L 150 128 Z" fill="#1c1917" stroke="#a8a29e" strokeWidth={0.8} />
      {[104, 112, 120].map((y) => <path key={y} d={`M ${56 - (y - 96) * 0.15} ${y} L ${144 + (y - 96) * 0.15} ${y}`} stroke="#57534e" strokeWidth={0.6} />)}
      <rect x={70} y={78} width={60} height={18} fill="#f5f5f4" opacity={0.85} />
      <path d="M 54 80 Q 80 74 84 66 L 116 66 Q 120 74 146 80 Q 126 80 120 76 L 80 76 Q 74 80 54 80 Z" fill="#0c0a09" stroke="#D4AF37" strokeWidth={1} />
      <rect x={78} y={54} width={44} height={12} fill="#f5f5f4" opacity={0.85} />
      <path d="M 64 56 Q 84 50 88 42 L 112 42 Q 116 50 136 56 Q 120 56 114 52 L 86 52 Q 80 56 64 56 Z" fill="#0c0a09" stroke="#D4AF37" strokeWidth={1} />
      <rect x={86} y={32} width={28} height={10} fill="#f5f5f4" opacity={0.85} />
      <path d="M 76 34 Q 90 30 92 22 L 108 22 Q 110 30 124 34 Q 112 34 108 30 L 92 30 Q 88 34 76 34 Z" fill="#0c0a09" stroke="#D4AF37" strokeWidth={1} />
      <path d="M 96 22 Q 100 14 104 22" stroke="#D4AF37" strokeWidth={1.5} fill="none" />
      {[82, 94, 106, 118].map((x) => <rect key={x} x={x - 2} y={82} width={4} height={6} fill="#0c0a09" />)}
      {/* 樱瓣 */}
      {[[30, 40], [44, 70], [170, 60], [24, 96], [176, 104], [160, 86]].map(([x, y], i) => (
        <path key={i} transform={`translate(${x} ${y}) rotate(${i * 50})`} d="M 0 0 C 3 -3 6 -1 4 3 C 2 5 -1 3 0 0 Z" fill="#fbcfe8" opacity={0.85} />
      ))}
      <path d="M 10 132 L 190 132" stroke={color} strokeWidth={1.5} />
    </svg>
  );
}

export function Gate({ onPick }: { onPick: (id: string) => void }) {
  return (
    <div className="relative z-10 flex min-h-full flex-col items-center justify-center gap-6 px-4 py-10">
      <motion.p className="text-center text-sm tracking-[0.6em] text-parchment/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        睡 前 五 分 钟 · 选 择 你 今 夜 赴 宴 之 地
      </motion.p>
      <div className="grid w-full max-w-6xl gap-5 md:grid-cols-3">
        {PACKS.map((p, i) => {
          const info = savedInfo(p);
          return (
            <motion.button key={p.id} type="button"
              className="gold-frame group relative flex flex-col items-center gap-3 overflow-hidden rounded-xl bg-obsidian-2/90 px-6 pb-6 pt-5 text-center transition hover:-translate-y-1"
              style={{ boxShadow: `0 0 0 1px ${p.gate.accent}33, 0 20px 60px -20px ${p.gate.accent}66` }}
              initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.15 }}
              onClick={() => { sfx.reveal(); onPick(p.id); }}>
              <div className="pointer-events-none absolute inset-0 opacity-0 transition group-hover:opacity-100" style={{ background: `radial-gradient(circle at 50% 30%, ${p.gate.accent}22, transparent 70%)` }} />
              {p.gate.emblem === 'arch' ? <Arch color={p.gate.accent} /> : p.gate.emblem === 'castle' ? <Castle color={p.gate.accent} /> : <Pavilion color={p.gate.accent} />}
              <h2 className="gold-text text-3xl font-black tracking-[0.2em] lg:text-4xl" style={{ fontFamily: p.titleFont }}>{p.terms.gameTitle}</h2>
              <p className="text-xs tracking-[0.4em]" style={{ color: p.gate.accent }}>{p.gate.era}</p>
              <p className="text-lg font-bold leading-snug text-parchment">「{p.gate.hook}」</p>
              <p className="max-w-sm text-[13px] leading-6 text-parchment/65">{p.gate.blurb}</p>
              <div className="flex flex-wrap justify-center gap-1.5">
                {p.gate.tags.map((t) => (
                  <span key={t} className="rounded-full border px-2.5 py-0.5 text-[11px]" style={{ borderColor: `${p.gate.accent}66`, color: p.gate.accent }}>{t}</span>
                ))}
              </div>
              <div className="mt-1 flex -space-x-2">
                {p.characters.map((c) => (
                  <Portrait key={c.id} c={c} className="h-11 w-10 rounded-full border border-gold/40 ring-2 ring-obsidian" />
                ))}
              </div>
              <span className="btn-gold mt-2 rounded-full px-8 py-2 tracking-[0.4em]">{info ? '继续这段时间线' : '踏入此夜'}</span>
              <span className="text-[11px] text-parchment/40">8 位宾客 · 32 种结局 · 约 5 分钟一夜 · 无需注册</span>
              {info && <span className="text-xs text-red-300/80">{info}</span>}
            </motion.button>
          );
        })}
      </div>
      <p className="text-center text-xs text-parchment/40">每个世界的时间线各自独立保存，可随时从顶栏「换个故事」回到这里。</p>
    </div>
  );
}
