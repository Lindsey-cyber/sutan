import { motion } from 'framer-motion';
import { T, PACK } from '../data/active';
import type { World } from '../types';
import { aliveIds } from '../store/world';

export function GameOver({ world, onReset }: { world: World; onReset: () => void }) {
  const executed = world.wrath >= 3;
  const broken = world.chronicles.filter((c) => c.success).length;
  const kills = world.events.filter((e) => e.killed).length;
  const end = executed ? T.executed : T.emptied(aliveIds(world).length);
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <motion.div className="gold-frame max-w-lg rounded-lg bg-[#120707] p-8 text-center" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2 }}>
        <p className="text-xs tracking-[0.6em] text-red-400/70">王朝终章</p>
        <h2 className="mt-2 text-3xl font-black tracking-widest text-red-400">{end.title}</h2>
        <p className="mt-4 leading-8 text-parchment/80">
          {end.text}
        </p>
        <p className="mt-4 text-sm text-parchment/50">共历 {world.day - 1} 夜 · 断{T.card === '密诏' ? '诏' : '卡'} {broken} 张 · 夺命 {kills} 条</p>
        <button className="btn-gold mt-6 rounded px-8 py-3 tracking-[0.3em]" onClick={onReset}>重置{T.timeline}</button>
      </motion.div>
    </div>
  );
}
