import { AnimatePresence, motion } from 'framer-motion';
import { T, PACK } from '../data/active';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { CharId, World } from '../types';
import { CHAR_MAP } from '../data/characters';
import { createDawn, parseTags, type InkEffect } from '../story/interlude';
import { Portrait } from '../art/Portrait';
import { Ornament } from './ui';
import { sfx } from '../audio/synth';

interface Line { text: string; speaker?: CharId; fx?: string }
interface Choice { index: number; text: string }

function describe(fx: InkEffect): string | undefined {
  if (fx.wrath) return fx.wrath < 0 ? `${T.wrath}平息了一分` : `${T.wrath}又添一道`;
  if (fx.bonus) return `${CHAR_MAP[fx.bonus[0]].name}：下次夜宴开局 ${fx.bonus[1] >= 0 ? '+' : ''}${fx.bonus[1]}%`;
  if (fx.hint) return `${CHAR_MAP[fx.hint[0]].name}：埋下了新的因果`;
}

/** Ink 驱动的黎明幕间剧情 */
export function Dawn({ world, onEffect, onDone }: { world: World; onEffect: (fx: InkEffect) => void; onDone: () => void }) {
  // 只在挂载时创建一次故事（world 之后会被效果修改）
  const story = useMemo(() => createDawn(world), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [title, setTitle] = useState('黎明');
  const [lines, setLines] = useState<Line[]>([]);
  const [choices, setChoices] = useState<Choice[]>([]);
  const [ended, setEnded] = useState(false);
  const started = useRef(false);
  const bottom = useRef<HTMLDivElement>(null);

  const pump = () => {
    if (!story) return;
    const out: Line[] = [];
    while (story.canContinue) {
      const text = (story.Continue() ?? '').trim();
      const t = parseTags(story.currentTags);
      if (t.title) setTitle(t.title);
      if (t.title && text === t.title) continue; // 标题行不重复显示
      const fxText = t.effects.map((fx) => { onEffect(fx); return describe(fx); }).filter(Boolean).join(' · ');
      if (text || fxText) out.push({ text, speaker: t.speaker, fx: fxText || undefined });
    }
    setLines((l) => [...l, ...out]);
    setChoices(story.currentChoices.map((c) => ({ index: c.index, text: c.text })));
    if (!story.currentChoices.length) setEnded(true);
  };

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (!story) { onDone(); return; }
    pump();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { bottom.current?.scrollIntoView({ behavior: 'smooth' }); }, [lines.length, ended]);

  const choose = (c: Choice) => {
    sfx.click();
    story!.ChooseChoiceIndex(c.index);
    setLines((l) => [...l, { text: `▸ ${c.text}` }]);
    setChoices([]);
    setTimeout(pump, 250);
  };

  if (!story) return null;
  return (
    <div className="flex justify-center px-3 py-6">
      <motion.div className="gold-frame w-full max-w-2xl rounded-lg bg-[#100d12]/95 p-6"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-center text-xs tracking-[0.6em] text-gold/60">第 {world.day} 日 · {T.dawnLabel}</p>
        <h2 className="gold-text mt-1 text-center text-2xl font-black tracking-widest">{title}</h2>
        <Ornament className="my-4 w-full" />
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {lines.map((l, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 * (i % 6) }}>
                {l.text && (l.speaker ? (
                  <div className="flex items-start gap-3">
                    <Portrait c={CHAR_MAP[l.speaker]} className="h-12 w-11 shrink-0 rounded border border-gold/30" />
                    <div><div className="text-xs text-gold/70">{CHAR_MAP[l.speaker].name}</div><div className="leading-relaxed">{l.text}</div></div>
                  </div>
                ) : (
                  <p className={`leading-relaxed ${l.text.startsWith('▸') ? 'text-gold' : 'text-parchment/85'}`}>{l.text}</p>
                ))}
                {l.fx && <p className="mt-1 text-xs font-semibold text-red-300">◆ {l.fx}</p>}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <div className="mt-5 flex flex-col gap-2">
          {choices.map((c) => (
            <button key={c.index} className="rounded border border-gold/40 bg-gold/5 px-4 py-2 text-left hover:bg-gold/15" onClick={() => choose(c)}>{c.text}</button>
          ))}
          {ended && <button className="btn-gold mx-auto mt-2 rounded px-10 py-2.5 tracking-[0.4em]" onClick={() => { sfx.click(); onDone(); }}>{T.nightfall}</button>}
        </div>
        <div ref={bottom} />
      </motion.div>
    </div>
  );
}
