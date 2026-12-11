import { motion } from 'framer-motion';
import { T, PACK } from '../data/active';
import { useMemo, useRef, useState } from 'react';
import type { Card, CharId, World } from '../types';
import { CHAR_MAP } from '../data/characters';
import { SCRIPTS } from '../data/scripts';
import { computeKarma } from '../engine/karma';
import { SultanCard } from '../art/SultanCard';
import { Portrait } from '../art/Portrait';
import { STATE_LABEL } from './ui';
import { sfx } from '../audio/synth';

export function ChooseStage({ world, card, candidates, onPick }: { world: World; card: Card; candidates: CharId[]; onPick: (id: CharId) => void }) {
  const refs = useRef<Record<string, HTMLDivElement | null>>({});
  const [hover, setHover] = useState<CharId | null>(null);
  const cardW = Math.min(150, window.innerWidth * 0.32);

  const hit = (x: number, y: number): CharId | null => {
    for (const id of candidates) {
      const r = refs.current[id]?.getBoundingClientRect();
      if (r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return id;
    }
    return null;
  };

  return (
    <div className="flex flex-col items-center gap-5 py-4">
      <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-6">
        <motion.div
          drag dragSnapToOrigin dragElastic={0.6} whileDrag={{ scale: 0.75, rotate: -6, zIndex: 30 }}
          className="relative z-20 cursor-grab active:cursor-grabbing touch-none"
          onDragStart={() => sfx.draw()}
          onDrag={(_, info) => setHover(hit(info.point.x - window.scrollX, info.point.y - window.scrollY))}
          onDragEnd={(_, info) => {
            const id = hit(info.point.x - window.scrollX, info.point.y - window.scrollY);
            setHover(null);
            if (id) { sfx.drum(); onPick(id); }
          }}
        >
          <SultanCard card={card} width={cardW} />
        </motion.div>
        <div className="max-w-xs text-center text-sm text-parchment/70 sm:text-left">
          <p className="text-gold">将{T.card}<b>拖到</b>今夜的猎物身上</p>
          <p className="mt-1 text-xs text-parchment/50">（或点击宾客卡下方的「{T.offer}」）</p>
          <p className="mt-2 text-xs text-red-300/80">留意红字：它们是你过去种下的因果。</p>
        </div>
      </div>

      <div className="grid w-full max-w-5xl grid-cols-1 gap-4 px-3 sm:grid-cols-3">
        {candidates.map((id, i) => (
          <NpcCard key={id} id={id} world={world} index={i} hovered={hover === id}
            refCb={(el) => { refs.current[id] = el; }} onPick={() => { sfx.drum(); onPick(id); }} />
        ))}
      </div>
    </div>
  );
}

function NpcCard({ id, world, index, hovered, refCb, onPick }: { id: CharId; world: World; index: number; hovered: boolean; refCb: (el: HTMLDivElement | null) => void; onPick: () => void }) {
  const c = CHAR_MAP[id];
  const karma = useMemo(() => computeKarma(world, id), [world, id]);
  const st = world.status[id].state;
  const mood = karma.opening === 'vengeful' ? '愤怒' : karma.opening === 'wary' ? '警惕' : karma.opening === 'desire' ? '迷乱' : c.defaultMood;
  const teaser = SCRIPTS[id].opening[karma.opening].replace(/\{victim\}/g, karma.victim ? CHAR_MAP[karma.victim].name : '故人');
  return (
    <motion.div ref={refCb}
      className={`gold-frame relative flex flex-col overflow-hidden rounded-lg bg-obsidian-2 transition-all ${hovered ? 'scale-[1.03] ring-2 ring-red-500 shadow-[0_0_40px_rgba(220,38,38,0.5)]' : ''}`}
      initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 * index }}>
      <div className="flex gap-3 p-3 sm:flex-col sm:p-0">
        <Portrait c={c} className="h-28 w-24 shrink-0 rounded sm:h-48 sm:w-full sm:rounded-none" />
        <div className="flex flex-1 flex-col gap-1 sm:px-4 sm:pt-3">
          <div className="flex items-baseline justify-between">
            <span className="text-xl font-black text-parchment">{c.name}</span>
            <span className="text-xs" style={{ color: STATE_LABEL[st].color }}>{st !== 'normal' && STATE_LABEL[st].text}</span>
          </div>
          <div className="text-xs text-gold/80">{c.title} · 「{c.epithet}」</div>
          <div className="text-xs text-parchment/60">情绪：<span className="text-parchment">{mood}</span></div>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 px-4 pb-3 sm:pt-2">
        <p className="line-clamp-3 text-xs italic leading-relaxed text-parchment/55">{teaser}</p>
        <div className="space-y-1">
          {karma.hints.length ? karma.hints.map((h, i) => (
            <p key={i} className="text-xs font-semibold leading-snug text-red-400">{h}</p>
          )) : <p className="text-xs text-parchment/40">提示：你们之间尚无因果，今夜是一张白纸。</p>}
        </div>
        <button className="btn-gold mt-auto rounded py-1.5 text-sm tracking-widest" onClick={onPick}>{T.offer}</button>
      </div>
    </motion.div>
  );
}
