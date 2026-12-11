import { motion } from 'framer-motion';
import { T, PACK } from '../data/active';
import { useEffect } from 'react';
import type { Chronicle } from '../types';
import { CHAR_MAP } from '../data/characters';
import { CARD_META, RANK_META } from '../data/cards';
import { Portrait } from '../art/Portrait';
import { Ornament } from './ui';
import { sfx } from '../audio/synth';

export function ChronicleView({ chron, onSleep, dead }: { chron: Chronicle; onSleep: () => void; dead: boolean }) {
  const c = CHAR_MAP[chron.target];
  useEffect(() => { if (!chron.success) sfx.wrath(); }, [chron]);
  return (
    <div className="flex justify-center px-3 py-6">
      {!chron.success && (
        <motion.div className="pointer-events-none fixed inset-0 z-0" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.7, 0.35] }} transition={{ duration: 2 }}
          style={{ background: 'radial-gradient(circle, transparent 30%, rgba(153,27,27,0.7))' }} />
      )}
      <motion.article
        className={`gold-frame relative z-10 w-full max-w-xl rounded-lg p-6 sm:p-8 ${chron.success ? 'bg-[#16110d]' : 'bg-[#1a0808]'}`}
        initial={{ opacity: 0, y: 40, rotateX: 20 }} animate={chron.success ? { opacity: 1, y: 0, rotateX: 0 } : { opacity: 1, y: 0, rotateX: 0, x: [0, -14, 12, -8, 6, 0] }}
        transition={{ duration: 0.9 }}>
        <p className="text-center text-xs tracking-[0.6em] text-gold/60">{T.chronicle}</p>
        <h2 className={`mt-2 text-center text-2xl font-black tracking-widest ${chron.success ? 'gold-text' : 'text-red-400'}`}>{chron.title}</h2>
        <Ornament className="my-4 w-full" />
        <div className="flex items-start gap-4">
          <Portrait c={c} dead={dead} className="h-28 w-24 shrink-0 rounded border border-gold/30" />
          <div className="text-sm text-parchment/70">
            <div><span className="text-parchment">{c.name}</span> · {c.title}</div>
            <div>密旨：<span style={{ color: CARD_META[chron.card.type].glow }}>{CARD_META[chron.card.type].name}·{chron.card.title}</span>（{RANK_META[chron.card.rank].name}）</div>
            <div>手段：{chron.success ? (chron.method === '正道' ? '正道' : <b className="text-red-300">邪道「{chron.method}」</b>) : '—'}</div>
            <div>结局：{chron.success ? <b className="text-gold">{T.broken}</b> : <b className="text-red-400">处决失败 · {T.wrath}</b>}</div>
          </div>
        </div>
        <motion.p className="mt-5 whitespace-pre-line text-[15px] leading-8 text-parchment first-letter:float-left first-letter:mr-2 first-letter:text-5xl first-letter:font-black first-letter:text-gold"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 1.2 }}>
          {chron.text}
        </motion.p>
        <ul className="mt-5 space-y-1.5 border-t border-gold/20 pt-4 text-sm">
          {chron.consequences.map((t, i) => (
            <motion.li key={i} className={t.startsWith(T.wrath) || t.startsWith('☠') ? 'text-red-300' : t.startsWith('✦') ? 'text-amber-300' : 'text-parchment/70'}
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.2 + i * 0.2 }}>· {t}</motion.li>
          ))}
        </ul>
        <p className="mt-4 text-center text-xs text-parchment/40">此夜已载入《{T.codex}》与《{T.ledger}》</p>
        <div className="mt-5 flex justify-center">
          <button className="btn-gold rounded px-10 py-3 tracking-[0.4em]" onClick={() => { sfx.sleep(); onSleep(); }}>{T.sleep}</button>
        </div>
      </motion.article>
    </div>
  );
}
