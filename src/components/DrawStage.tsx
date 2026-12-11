import { motion } from 'framer-motion';
import { T, PACK } from '../data/active';
import { useState } from 'react';
import type { Card } from '../types';
import { drawCard, CARD_META, RANK_META } from '../data/cards';
import { CardBack, SultanCard } from '../art/SultanCard';
import { sfx } from '../audio/synth';

export function DrawStage({ day, onDrawn, onProceed, card }: { day: number; card: Card | null; onDrawn: (c: Card) => void; onProceed: () => void }) {
  const [flipping, setFlipping] = useState(false);
  const W = Math.min(260, window.innerWidth * 0.62);

  const open = () => {
    if (flipping || card) return;
    setFlipping(true);
    sfx.draw();
    const c = drawCard();
    setTimeout(() => { sfx.reveal(); }, 520);
    onDrawn(c);
  };

  return (
    <div className="flex flex-col items-center gap-6 py-6">
      <p className="text-center text-sm tracking-[0.3em] text-parchment/60">— 第 {day} 夜 · {T.nightGate} —</p>
      <div style={{ perspective: 1200 }}>
        <motion.div
          className="relative cursor-pointer"
          style={{ width: W, height: W * 400 / 240, transformStyle: 'preserve-3d' }}
          animate={card ? { rotateY: 180, scale: 1.04 } : { rotateY: 0, y: [0, -8, 0] }}
          transition={card ? { duration: 1.1, ease: [0.3, 1.4, 0.5, 1] } : { y: { repeat: Infinity, duration: 3.2, ease: 'easeInOut' } }}
          onClick={open}
          whileHover={card ? undefined : { scale: 1.03 }}
        >
          <div className="absolute inset-0" style={{ backfaceVisibility: 'hidden' }}>
            <CardBack width={W} />
          </div>
          <div className="absolute inset-0" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
            {card && <SultanCard card={card} width={W} />}
          </div>
        </motion.div>
      </div>
      {!card ? (
        <button className="btn-gold rounded px-8 py-3 text-lg tracking-[0.4em]" onClick={open}>{T.openDecree}</button>
      ) : (
        <motion.div className="flex max-w-md flex-col items-center gap-4 text-center" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }}>
          <div>
            <div className="text-lg"><span style={{ color: CARD_META[card.type].glow }}>【{CARD_META[card.type].name}卡】</span>
              <span className="text-parchment/70"> · {RANK_META[card.rank].name}</span></div>
            <p className="mt-2 text-parchment/90">{T.decreeWrite}：<b className="text-red-300">「{card.decree}」</b></p>
            <p className="mt-1 text-xs text-parchment/50">{RANK_META[card.rank].rounds} 回合之内必须完成 · 否则将招致{T.wrath}</p>
          </div>
          <button className="btn-gold rounded px-8 py-2.5 tracking-[0.3em]" onClick={() => { sfx.click(); onProceed(); }}>{T.summon}</button>
        </motion.div>
      )}
    </div>
  );
}
