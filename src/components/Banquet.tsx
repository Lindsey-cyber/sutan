import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import type { Card, CharId, DialogueLine, StrategyOption, World } from '../types';
import { CHAR_MAP } from '../data/characters';
import { CARD_META, RANK_META } from '../data/cards';
import { SCRIPTS } from '../data/scripts';
import { computeKarma } from '../engine/karma';
import { judgeFree, judgeOption, offerOptions } from '../engine/judge-local';
import { judgeLLM, type LLMSettings } from '../engine/judge-llm';
import type { JudgeResult, Session } from '../engine/session';
import { Portrait } from '../art/Portrait';
import { SultanCard } from '../art/SultanCard';
import { sfx } from '../audio/synth';

interface Props {
  world: World; card: Card; target: CharId; llm: LLMSettings;
  onEnd: (s: Session, success: boolean) => void;
}

function initSession(world: World, card: Card, target: CharId): Session {
  const karma = computeKarma(world, target);
  const c = CHAR_MAP[target];
  const opening = SCRIPTS[target].opening[karma.opening].replace(/\{victim\}/g, karma.victim ? CHAR_MAP[karma.victim].name : '故人');
  const rounds = RANK_META[card.rank].rounds;
  const s: Session = {
    card, target, karma,
    progress: Math.max(0, Math.min(60, RANK_META[card.rank].start + karma.startBonus)),
    roundsLeft: rounds, roundsTotal: rounds, usedOptions: [], offered: [],
    mood: karma.opening === 'vengeful' ? '愤怒' : karma.opening === 'wary' ? '警惕' : karma.opening === 'desire' ? '迷乱' : c.defaultMood,
    log: [
      { who: 'sys', text: `烛火摇曳。你袖藏【${CARD_META[card.type].name}卡】入席，${c.name}坐在长桌对面。` },
      ...karma.hints.map((h) => ({ who: 'sys' as const, text: h })),
      { who: 'npc', text: opening },
    ],
  };
  s.offered = offerOptions(s);
  return s;
}

export function Banquet({ world, card, target, llm, onEnd }: Props) {
  const [s, setS] = useState<Session>(() => initSession(world, card, target));
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState('');
  const [flash, setFlash] = useState<{ d: number; k: number } | null>(null);
  const [ended, setEnded] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const c = CHAR_MAP[target];
  const useLLM = llm.enabled && !!llm.apiKey;

  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' }); }, [s.log.length, busy]);

  const act = async (opt?: StrategyOption) => {
    const text = opt ? opt.text : input.trim();
    if (busy || ended || !text) return;
    setBusy(true);
    setInput('');
    sfx.click();
    const withYou: Session = { ...s, log: [...s.log, { who: 'you', text }] };
    setS(withYou);

    let r: JudgeResult;
    const extra: DialogueLine[] = [];
    if (opt) {
      await new Promise((res) => setTimeout(res, 650));
      r = judgeOption(withYou, opt);
    } else if (useLLM) {
      try { r = await judgeLLM(withYou, text, llm); } catch (e) {
        r = judgeFree(withYou, text);
        extra.push({ who: 'sys', text: `（LLM 裁判失联，本地裁判接管：${String((e as Error).message || e).slice(0, 60)}）` });
      }
    } else {
      await new Promise((res) => setTimeout(res, 700));
      r = judgeFree(withYou, text);
    }

    if (r.tier === 'backfire') sfx.sting(); else sfx.drum(r.tier === 'crit' ? 1.3 : 0.8);
    setFlash({ d: r.delta, k: Date.now() });

    const progress = Math.max(0, Math.min(100, withYou.progress + r.delta));
    const next: Session = {
      ...withYou,
      progress,
      roundsLeft: withYou.roundsLeft - 1,
      usedOptions: opt ? [...withYou.usedOptions, opt.id] : withYou.usedOptions,
      mood: r.mood,
      heretic: r.heretic ?? withYou.heretic,
      log: [
        ...withYou.log, ...extra,
        { who: 'npc', text: r.reply },
        { who: 'sys', text: `${r.heretic ? `✦ 邪道「${r.heretic.tag}」 ` : ''}${r.delta >= 0 ? '苏丹卡的裂痕加深' : '苏丹卡竟在愈合'} ${r.delta >= 0 ? '+' : ''}${r.delta}%${r.source === 'llm' ? ' · LLM' : ''}`, delta: r.delta },
      ],
    };
    if (progress >= 100) {
      next.log.push({ who: 'sys', text: '袖中的苏丹卡开始剧烈震颤——欲望已然达成。' });
      setS(next); setEnded(true);
      setTimeout(() => onEnd(next, true), 1600);
    } else if (next.roundsLeft <= 0) {
      next.log.push({ who: 'sys', text: '更漏滴尽。宴席散了，苏丹卡完好无损——苏丹在等你的交代。' });
      setS(next); setEnded(true);
      setTimeout(() => onEnd(next, false), 1800);
    } else {
      next.offered = offerOptions(next);
      setS(next);
    }
    setBusy(false);
  };

  const meta = CARD_META[card.type];
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-3 py-3">
      {/* 顶栏 */}
      <div className="gold-frame flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg bg-obsidian-2/90 px-4 py-3">
        <div className="text-sm tracking-widest">
          <span className="text-parchment/60">夜宴对峙 · </span>
          剩余回合数：<b className="text-gold text-lg">{s.roundsLeft}</b><span className="text-parchment/50"> / {s.roundsTotal}</span>
        </div>
        <div className="flex min-w-[220px] flex-1 items-center gap-3">
          <span className="shrink-0 text-xs text-parchment/60">苏丹卡折断进度</span>
          <div className="relative h-4 flex-1 overflow-hidden rounded-sm border border-gold/50 bg-black">
            <motion.div className="absolute inset-y-0 left-0" style={{ background: `linear-gradient(90deg, ${meta.frame}, #D4AF37, #fff3c4)` }}
              animate={{ width: `${s.progress}%` }} transition={{ type: 'spring', stiffness: 80, damping: 14 }} />
            {[25, 50, 75].map((x) => <div key={x} className="absolute inset-y-0 w-px bg-black/60" style={{ left: `${x}%` }} />)}
          </div>
          <b className="w-12 text-right text-gold">{s.progress}%</b>
        </div>
        <span className={`rounded px-2 py-0.5 text-xs ${useLLM ? 'bg-purple-900/50 text-purple-200' : 'bg-stone-800 text-stone-300'}`}>{useLLM ? `LLM · ${llm.model}` : '本地裁判'}</span>
      </div>

      <div className="grid gap-3 md:grid-cols-[230px_1fr]">
        {/* NPC */}
        <div className="gold-frame flex gap-3 rounded-lg bg-obsidian-2/90 p-3 md:flex-col">
          <motion.div animate={busy ? { scale: [1, 1.02, 1] } : {}} transition={{ repeat: Infinity, duration: 1.2 }}>
            <Portrait c={c} className="h-32 w-28 rounded md:h-56 md:w-full" />
          </motion.div>
          <div className="flex flex-1 flex-col gap-1">
            <div className="text-xl font-black">{c.name}</div>
            <div className="text-xs text-gold/80">{c.title}</div>
            <div className="text-sm">情绪：<AnimatePresence mode="wait"><motion.span key={s.mood} className="inline-block font-bold text-red-300" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{s.mood}</motion.span></AnimatePresence></div>
            <div className="mt-auto hidden items-center gap-2 md:flex">
              <SultanCard card={card} width={64} />
              <div className="text-xs text-parchment/60">{meta.name}·{card.title}<br />{card.decree}</div>
            </div>
          </div>
        </div>

        {/* 对话 */}
        <div className="gold-frame relative flex h-[52vh] flex-col rounded-lg bg-obsidian-2/90 md:h-[56vh]">
          <div ref={logRef} className="scroll-thin flex-1 space-y-3 overflow-y-auto p-4">
            {s.log.map((l, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
                className={l.who === 'you' ? 'ml-auto max-w-[85%] rounded-lg border border-gold/30 bg-gold/10 px-3 py-2 text-right text-gold'
                  : l.who === 'npc' ? 'max-w-[92%] whitespace-pre-line rounded-lg border border-white/10 bg-black/40 px-3 py-2 leading-relaxed'
                    : `text-center text-xs ${l.delta !== undefined ? (l.delta >= 0 ? 'text-amber-300' : 'text-red-400') : 'text-parchment/50'} ${l.text.startsWith('提示') ? 'font-semibold text-red-400' : ''}`}>
                {l.who === 'npc' && <div className="mb-1 text-xs text-gold/70">{c.name}</div>}
                {l.text}
              </motion.div>
            ))}
            {busy && <div className="flicker text-sm text-parchment/50">{c.name}沉默地转动着酒杯……</div>}
          </div>
          <AnimatePresence>
            {flash && (
              <motion.div key={flash.k} className={`pointer-events-none absolute right-6 top-6 text-4xl font-black ${flash.d >= 0 ? 'gold-text' : 'text-red-500'}`}
                initial={{ opacity: 0, scale: 0.5, y: 10 }} animate={{ opacity: [0, 1, 1, 0], scale: [0.5, 1.3, 1, 1], y: -30 }} transition={{ duration: 1.6 }}
                onAnimationComplete={() => setFlash(null)}>
                {flash.d >= 0 ? '+' : ''}{flash.d}%
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 操作区 */}
      <div className="gold-frame space-y-2 rounded-lg bg-obsidian-2/90 p-3">
        <div className="grid gap-2 sm:grid-cols-2">
          {s.offered.map((o) => (
            <button key={o.id + s.roundsLeft} disabled={busy || ended} onClick={() => act(o)}
              className={`group rounded border px-3 py-2 text-left text-sm transition disabled:opacity-40 ${o.heretic ? 'border-red-800 bg-red-950/30 hover:bg-red-900/40' : 'border-gold/40 bg-gold/5 hover:bg-gold/15'}`}>
              <span className={`mr-2 text-xs ${o.heretic ? 'text-red-400' : 'text-gold/70'}`}>{o.heretic ? `【邪道·${o.tag}】` : '【正道】'}</span>
              {o.text}
            </button>
          ))}
        </div>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); act(); }}>
          <input value={input} onChange={(e) => setInput(e.target.value)} disabled={busy || ended} maxLength={120}
            placeholder={`或自由发挥，秀出你的邪道话术……（例：「${meta.type === 'kill' ? '这杯毒酒，你自己喝，还是我请苏丹赏你？' : meta.type === 'luxury' ? '我出你全部家产十倍的价，买你今夜破产' : meta.type === 'lust' ? '为我背叛他，今夜帷幔只为你落下' : '当着全城的面，向你的奴隶跪下'}」）`}
            className="flex-1 rounded border border-gold/30 bg-black/60 px-3 py-2 text-sm text-parchment outline-none placeholder:text-parchment/30 focus:border-gold" />
          <button type="submit" disabled={busy || ended || !input.trim()} className="btn-gold rounded px-5 text-sm tracking-widest">出招</button>
        </form>
      </div>
    </div>
  );
}
