import { Compiler, Story } from 'inkjs/full';
import { PACK } from '../data/active';
import type { CharId, World } from '../types';
import { CHARACTERS } from '../data/characters';

const compiled = new Map<string, string>();

/** 运行时编译一次 Ink 源码，之后复用 JSON */
function storyJson() {
  if (!compiled.has(PACK.id)) {
    const story = new Compiler(PACK.ink).Compile();
    compiled.set(PACK.id, story.ToJson() ?? '');
  }
  return compiled.get(PACK.id)!;
}

export interface InkEffect { wrath?: number; bonus?: [CharId, number]; hint?: [CharId, string] }


export function parseTags(tags: string[] | null) {
  const IDS = new Set<string>(CHARACTERS.map((c) => c.id));
  const out: { speaker?: CharId; title?: string; effects: InkEffect[] } = { effects: [] };
  for (const raw of tags ?? []) {
    const t = raw.trim();
    const [k, ...rest] = t.split(':');
    const v = rest.join(':').trim();
    if (k === 'speaker' && IDS.has(v)) out.speaker = v as CharId;
    else if (k === 'title') out.title = v;
    else if (k === 'wrath') out.effects.push({ wrath: parseInt(v, 10) || 0 });
    else if (k === 'bonus') {
      const [id, n] = v.split(':');
      if (IDS.has(id)) out.effects.push({ bonus: [id as CharId, Math.max(-15, Math.min(20, parseInt(n, 10) || 0))] });
    } else if (k === 'hint') {
      const i = v.indexOf(':');
      const id = v.slice(0, i);
      if (IDS.has(id)) out.effects.push({ hint: [id as CharId, v.slice(i + 1).trim()] });
    }
  }
  return out;
}

export function createDawn(world: World): Story | null {
  const last = world.events[world.events.length - 1];
  if (!last) return null;
  try {
    const story = new Story(storyJson());
    const vs = story.variablesState;
    const set = (k: string, val: unknown) => { vs.$(k, val as never); };
    set('day', world.day);
    set('wrath', world.wrath);
    set('alive_count', CHARACTERS.filter((c) => world.status[c.id].state !== 'dead').length);
    set('kills_total', world.events.filter((e) => e.killed).length);
    CHARACTERS.forEach((c) => set(`st_${c.id}`, world.status[c.id].state));
    set('last_target', last.target);
    set('last_card', last.card);
    set('last_success', last.success);
    set('last_method', last.method);
    story.ChoosePathString('dawn');
    return story;
  } catch (e) {
    console.error('Ink 幕间剧情加载失败', e);
    return null;
  }
}
