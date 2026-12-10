import { motion } from 'framer-motion';
import type { World } from '../types';
import { aliveIds } from '../store/world';

export function GameOver({ world, onReset }: { world: World; onReset: () => void }) {
  const executed = world.wrath >= 3;
  const broken = world.chronicles.filter((c) => c.success).length;
  const kills = world.events.filter((e) => e.killed).length;
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <motion.div className="gold-frame max-w-lg rounded-lg bg-[#120707] p-8 text-center" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.2 }}>
        <p className="text-xs tracking-[0.6em] text-red-400/70">王朝终章</p>
        <h2 className="mt-2 text-3xl font-black tracking-widest text-red-400">{executed ? '你的头颅挂上了城门' : '宫殿空了'}</h2>
        <p className="mt-4 leading-8 text-parchment/80">
          {executed
            ? '第三道怒火落下。苏丹没有发怒，只是轻轻挥了挥手——就像赶走一只停在蜜酒上的苍蝇。第二天的宴会上，有人坐在了你的位置上。'
            : `宫中只剩下 ${aliveIds(world).length} 个活人，不够摆一桌夜宴了。苏丹看着空荡荡的长桌，第一次感到了无聊——而无聊的苏丹，比愤怒的苏丹更可怕。`}
        </p>
        <p className="mt-4 text-sm text-parchment/50">共历 {world.day - 1} 夜 · 断卡 {broken} 张 · 夺命 {kills} 条</p>
        <button className="btn-gold mt-6 rounded px-8 py-3 tracking-[0.3em]" onClick={onReset}>重置王朝时间线</button>
      </motion.div>
    </div>
  );
}
