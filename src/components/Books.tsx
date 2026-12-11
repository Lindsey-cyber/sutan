import { Fragment, useState } from 'react';
import { T, PACK } from '../data/active';
import type { World } from '../types';
import { CHARACTERS, CHAR_MAP } from '../data/characters';
import { CARD_META, RANK_META } from '../data/cards';
import { SultanCard } from '../art/SultanCard';
import { Portrait } from '../art/Portrait';
import { Drawer, STATE_LABEL } from './ui';

const TYPES = ['kill', 'lust', 'luxury', 'conquer'] as const;

export function Codex({ world, open, onClose }: { world: World; open: boolean; onClose: () => void }) {
  const [sel, setSel] = useState<string | null>(null);
  const won = world.chronicles.filter((c) => c.success);
  const unlocked = new Map(won.map((c) => [`${c.target}:${c.card.type}`, c]));
  const heresies = [...new Set(won.filter((c) => c.method !== '正道').map((c) => c.method))];
  const selected = sel ? unlocked.get(sel) : undefined;
  return (
    <Drawer open={open} onClose={onClose} title={T.codex}>
      <div className="mb-3 flex items-baseline justify-between">
        <p className="text-sm text-parchment/70">结局 <b className="text-xl text-gold">{unlocked.size}</b><span className="text-parchment/40"> / {CHARACTERS.length * 4}</span></p>
        <p className="text-xs text-red-300/80">邪道成就 {heresies.length}</p>
      </div>
      {/* 8 人 × 4 卡 结局矩阵 */}
      <div className="grid grid-cols-[auto_repeat(4,1fr)] gap-1.5 text-center">
        <div />
        {TYPES.map((t) => <div key={t} className="pb-1 text-xs" style={{ color: CARD_META[t].glow }}>{CARD_META[t].name}</div>)}
        {CHARACTERS.map((c) => (
          <Fragment key={c.id}>
            <div className="flex items-center gap-1.5 pr-1">
              <Portrait c={c} dead={world.status[c.id].state === 'dead'} className="h-8 w-7 shrink-0 rounded" />
              <span className="w-12 truncate text-left text-xs">{c.name}</span>
            </div>
            {TYPES.map((t) => {
              const k = `${c.id}:${t}`;
              const hit = unlocked.get(k);
              return hit ? (
                <button key={k} onClick={() => setSel(sel === k ? null : k)}
                  className={`rounded border px-1 py-1.5 text-[11px] leading-tight transition ${sel === k ? 'bg-gold/20' : 'hover:bg-gold/10'}`}
                  style={{ borderColor: CARD_META[t].frame }}>
                  <div className="truncate text-parchment">{hit.card.title}</div>
                  <div className={`truncate ${hit.method === '正道' ? 'text-parchment/50' : 'text-red-300'}`}>{hit.method}</div>
                </button>
              ) : (
                <div key={k} className="flex flex-col items-center justify-center rounded border border-dashed border-white/10 py-1.5 text-[11px] text-parchment/25" title={`需对${c.name}折断【${CARD_META[t].name}】`}>
                  <span>· · ·</span><span className="text-[9px]">未解锁</span>
                </div>
              );
            })}
          </Fragment>
        ))}
      </div>
      {selected && (
        <div className="mt-3 rounded border border-gold/30 bg-black/40 p-3">
          <div className="flex gap-3">
            <SultanCard card={selected.card} width={56} />
            <div className="text-sm">
              <div className="text-gold">{selected.title}</div>
              <div className="text-xs text-parchment/60">{CHAR_MAP[selected.target].name} · {RANK_META[selected.card.rank].name} · {selected.method === '正道' ? '正道' : `邪道「${selected.method}」`}</div>
            </div>
          </div>
          <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-parchment/80">{selected.text}</p>
        </div>
      )}
      {heresies.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {heresies.map((h) => <span key={h} className="rounded-full border border-red-800 bg-red-950/40 px-2.5 py-0.5 text-xs text-red-300">✦ {h}</span>)}
        </div>
      )}
      <h3 className="mb-2 mt-5 border-b border-gold/20 pb-1 text-sm text-gold">夜夜记录</h3>
      {!world.chronicles.length && <p className="text-center text-sm text-parchment/50">{T.noBroken}</p>}
      <div className="space-y-2">
        {[...world.chronicles].reverse().map((c, i) => (
          <div key={i} className={`flex gap-2 rounded border p-2 text-left ${c.success ? 'border-gold/20' : 'border-red-900/60 bg-red-950/20'}`}>
            <div className={c.success ? '' : 'opacity-50 grayscale'}><SultanCard card={c.card} width={40} /></div>
            <div className="flex-1 text-xs">
              <div className={c.success ? 'text-gold' : 'text-red-400'}>{c.title}</div>
              <div className="text-parchment/60">{CHAR_MAP[c.target].name} · {c.success ? (c.method === '正道' ? '正道' : `邪道「${c.method}」`) : '未能达成'}</div>
              <p className="mt-0.5 line-clamp-2 leading-relaxed text-parchment/70">{c.text}</p>
            </div>
          </div>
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
