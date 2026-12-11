import { useState } from 'react';
import { T, PACK } from '../data/active';
import type { World } from '../types';
import { CHARACTERS, CHAR_MAP } from '../data/characters';
import { CARD_META, RANK_META } from '../data/cards';
import { SultanCard } from '../art/SultanCard';
import { Portrait } from '../art/Portrait';
import { Drawer, STATE_LABEL } from './ui';

export function Codex({ world, open, onClose }: { world: World; open: boolean; onClose: () => void }) {
  const [sel, setSel] = useState<number | null>(null);
  const broken = world.chronicles.filter((c) => c.success);
  const byType = (['kill', 'lust', 'luxury', 'conquer'] as const).map((t) => ({ t, n: broken.filter((c) => c.card.type === t).length }));
  return (
    <Drawer open={open} onClose={onClose} title={T.codex}>
      <div className="mb-4 grid grid-cols-4 gap-2 text-center text-sm">
        {byType.map(({ t, n }) => (
          <div key={t} className="rounded border py-2" style={{ borderColor: CARD_META[t].frame }}>
            <div style={{ color: CARD_META[t].glow }}>{CARD_META[t].name}</div><div className="text-xl text-gold">{n}</div>
          </div>
        ))}
      </div>
      {!world.chronicles.length && <p className="text-center text-parchment/50">{T.noBroken}</p>}
      <div className="space-y-3">
        {[...world.chronicles].reverse().map((c, i) => (
          <button key={i} className={`flex w-full gap-3 rounded border p-2 text-left ${c.success ? 'border-gold/30 hover:bg-gold/5' : 'border-red-900/60 bg-red-950/20'}`} onClick={() => setSel(sel === i ? null : i)}>
            <div className={c.success ? '' : 'opacity-50 grayscale'}><SultanCard card={c.card} width={56} /></div>
            <div className="flex-1 text-sm">
              <div className={c.success ? 'text-gold' : 'text-red-400'}>{c.title}</div>
              <div className="text-xs text-parchment/60">{CHAR_MAP[c.target].name} · {RANK_META[c.card.rank].name} · {c.success ? (c.method === '正道' ? '正道' : `邪道「${c.method}」`) : '未能折断'}</div>
              <p className={`mt-1 whitespace-pre-line text-xs leading-relaxed text-parchment/75 ${sel === i ? '' : 'line-clamp-2'}`}>{c.text}</p>
            </div>
          </button>
        ))}
      </div>
    </Drawer>
  );
}

export function Ledger({ world, open, onClose }: { world: World; open: boolean; onClose: () => void }) {
  return (
    <Drawer open={open} onClose={onClose} title={T.ledger}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {CHARACTERS.map((c) => {
          const st = world.status[c.id];
          const dead = st.state === 'dead';
          return (
            <div key={c.id} className={`rounded border p-1.5 text-center ${dead ? 'border-stone-700 bg-black' : 'border-gold/25'}`}>
              <Portrait c={c} dead={dead} className="aspect-[200/220] w-full rounded" />
              <div className={`mt-1 font-bold ${dead ? 'text-stone-400 line-through decoration-red-700' : ''}`}>{c.name}</div>
              <div className="text-[11px] text-parchment/50">{c.title}</div>
              <div className="text-xs" style={{ color: STATE_LABEL[st.state].color }}>{STATE_LABEL[st.state].text}</div>
              {st.day && <div className="text-[10px] text-parchment/40">第{st.day}夜 · {st.cause}</div>}
            </div>
          );
        })}
      </div>
      <h3 className="mb-2 mt-6 border-b border-gold/20 pb-1 text-gold">编年</h3>
      {!world.events.length && <p className="text-sm text-parchment/50">{T.peace}</p>}
      <ol className="space-y-1 text-sm">
        {world.events.map((e, i) => (
          <li key={i} className={e.killed ? 'text-red-300' : e.success ? 'text-parchment/80' : 'text-parchment/45'}>
            第{e.day}夜 · {CARD_META[e.card].name}卡 → {CHAR_MAP[e.target].name}：{e.success ? (e.killed ? `身死（${e.method}）` : `达成（${e.method}）`) : `失败，${T.sovereign}震怒`}
          </li>
        ))}
      </ol>
    </Drawer>
  );
}
