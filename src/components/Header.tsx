import type { World } from '../types';
import { T, PACK } from '../data/active';
import { aliveIds } from '../store/world';
import { isMuted, setMuted, sfx } from '../audio/synth';
import { useState } from 'react';

interface Props {
  world: World;
  llmOn: boolean;
  onGate: () => void;
  onCodex: () => void; onLedger: () => void; onSettings: () => void; onReset: () => void;
}

export function Header({ world, llmOn, onGate, onCodex, onLedger, onSettings, onReset }: Props) {
  const [muted, setM] = useState(isMuted());
  const btn = 'rounded border border-gold/40 px-2.5 py-1 text-xs text-gold/90 hover:bg-gold/10 sm:text-sm';
  return (
    <header className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-gold/20 px-4 py-3">
      <div className="flex items-baseline gap-3">
        <h1 className="gold-text text-2xl font-black tracking-[0.3em] sm:text-3xl" style={{ fontFamily: PACK.titleFont }}>{T.gameTitle}</h1>
        <span className="text-sm text-parchment/60">第 <b className="text-gold">{world.day}</b> 夜</span>
        <span className="flex items-center gap-1" title={`${T.wrath}：满三道即被处决`}>
          {[0, 1, 2].map((i) => (
            <svg key={i} width={16} height={18} viewBox="0 0 16 18">
              <path d="M 8 1 C 12 6 14 9 14 12 A 6 6 0 0 1 2 12 C 2 9 4 6 8 1 Z" fill={i < world.wrath ? '#dc2626' : 'none'} stroke={i < world.wrath ? '#f87171' : '#57534e'} strokeWidth={1.2} />
            </svg>
          ))}
        </span>
        <span className="hidden text-xs text-parchment/40 lg:inline">存活 {aliveIds(world).length}/8 · {llmOn ? 'LLM裁判' : '本地裁判'}</span>
      </div>
      <nav className="hidden flex-wrap gap-1.5 sm:flex">
        <button className={btn} onClick={() => { sfx.click(); onGate(); }}>换个故事</button>
        <button className={btn} onClick={() => { sfx.click(); onCodex(); }}>{T.codex}</button>
        <button className={btn} onClick={() => { sfx.click(); onLedger(); }}>{T.ledger}</button>
        <button className={btn} onClick={() => { sfx.click(); onSettings(); }}>裁判设置</button>
        <button className={btn} onClick={() => { setMuted(!muted); setM(!muted); }}>{muted ? '静音' : '音效'}</button>
        <button className={`${btn} border-blood/60 text-red-300 hover:bg-blood/20`} onClick={onReset}>重置时间线</button>
      </nav>
    </header>
  );
}
