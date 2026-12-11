import { useCallback, useState } from 'react';
import { PACK } from '../data/active';
import type { CharId, CharStatus, Chronicle, World, WorldEvent } from '../types';
import { CHARACTERS } from '../data/characters';


export function freshWorld(): World {
  return {
    day: 1,
    events: [],
    chronicles: [],
    wrath: 0,
    omens: {},
    status: Object.fromEntries(CHARACTERS.map((c) => [c.id, { state: 'normal' } as CharStatus])) as Record<CharId, CharStatus>,
  };
}

export function loadWorld(): World {
  try {
    const raw = localStorage.getItem(PACK.storageKey);
    if (!raw) return freshWorld();
    const w = JSON.parse(raw) as World;
    const base = freshWorld();
    return { ...base, ...w, status: { ...base.status, ...w.status } };
  } catch {
    return freshWorld();
  }
}

export function saveWorld(w: World) {
  localStorage.setItem(PACK.storageKey, JSON.stringify(w));
}

export const aliveIds = (w: World) => CHARACTERS.filter((c) => w.status[c.id].state !== 'dead').map((c) => c.id);

export function useWorld() {
  const [world, setWorld] = useState<World>(loadWorld);

  const commit = useCallback((fn: (w: World) => World) => {
    setWorld((prev) => {
      const next = fn(prev);
      saveWorld(next);
      return next;
    });
  }, []);

  const record = useCallback((ev: WorldEvent, chron: Chronicle, newStatus: CharStatus | null) => {
    commit((w) => ({
      ...w,
      day: w.day + 1,
      events: [...w.events, ev],
      chronicles: [...w.chronicles, chron],
      wrath: ev.success ? w.wrath : w.wrath + 1,
      status: newStatus ? { ...w.status, [ev.target]: newStatus } : w.status,
    }));
  }, [commit]);

  /** 应用幕间剧情的效果 */
  const applyOmen = useCallback((fx: { wrath?: number; bonus?: [CharId, number]; hint?: [CharId, string] }) => {
    commit((w) => {
      const omens = { ...w.omens };
      if (fx.bonus) { const [id, n] = fx.bonus; omens[id] = { ...omens[id], bonus: (omens[id]?.bonus ?? 0) + n }; }
      if (fx.hint) { const [id, t] = fx.hint; omens[id] = { ...omens[id], hint: t }; }
      return { ...w, omens, wrath: Math.max(0, Math.min(3, w.wrath + (fx.wrath ?? 0))) };
    });
  }, [commit]);

  /** 与某角色的夜宴开始后，消耗其伏笔 */
  const consumeOmen = useCallback((id: CharId) => {
    commit((w) => { const omens = { ...w.omens }; delete omens[id]; return { ...w, omens }; });
  }, [commit]);

  const reset = useCallback(() => commit(() => freshWorld()), [commit]);

  return { world, record, reset, applyOmen, consumeOmen };
}
