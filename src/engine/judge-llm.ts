import { MOODS, type Mood } from '../types';
import { T } from '../data/active';
import { CHAR_MAP } from '../data/characters';
import { CARD_META, RANK_META } from '../data/cards';
import { relatedTo, REL_LABEL } from './karma';
import { tierOf } from './judge-local';
import type { JudgeResult, Session } from './session';

export interface LLMSettings {
  enabled: boolean;
  baseURL: string;
  apiKey: string;
  model: string;
  useProxy: boolean;
}

const KEY = 'sultan-banquet-llm';
export const DEFAULT_LLM: LLMSettings = {
  enabled: false, baseURL: 'https://api.deepseek.com/v1', apiKey: '', model: 'deepseek-chat', useProxy: true,
};
export const loadLLM = (): LLMSettings => {
  try { return { ...DEFAULT_LLM, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return DEFAULT_LLM; }
};
export const saveLLM = (s: LLMSettings) => localStorage.setItem(KEY, JSON.stringify(s));

function systemPrompt(s: Session) {
  const ch = CHAR_MAP[s.target];
  const meta = CARD_META[s.card.type];
  const rels = ch.relations.map((r) => `${CHAR_MAP[r.to].name}是其${REL_LABEL[r.kind]}`).join('；');
  const who = relatedTo(s.target).map((r) => CHAR_MAP[r.id].name).join('、');
  return `你是${T.lore}中的裁判兼角色扮演者。成人向，情欲可以浓烈暧昧，但不直接描写性行为过程；暴力冷峻不猎奇。

你扮演：${ch.name}（${ch.title}，人称「${ch.epithet}」）。${ch.desc}
人际：${rels}。与其有牵连者：${who || '无'}。
软肋：${ch.weakness.text}。
当前情绪：${s.mood}。
因果：${s.karma.hints.join('；') || '与玩家素无瓜葛'}。

玩家（${T.playerRole}）今夜持有【${meta.name}卡·${RANK_META[s.card.rank].name}·${s.card.title}】，密旨：${meta.decree}
当前欲望达成进度 ${s.progress}%，剩余 ${s.roundsLeft} 回合。

裁判规则：
- 判断玩家这句话/这个行动对达成密旨的推进程度 progress_delta，范围 -12 到 48。
  空泛、跑题、示弱 → 0~8 或为负；切中要害、利用软肋或因果 → 20~40；精妙且出人意料 → 40+。
- 「邪道解法」：用不寻常的路径达成密旨（例如杀戮卡逼人自尽/借刀杀人；奢靡卡逼人破产；征服卡当众拆穿信仰；纵欲卡令人为情背主）。若命中，给 heretic_tag 起一个四字名目，否则为 null。
- kills：若按玩家的路径，最终会导致${ch.name}死亡则为 true（杀戮卡恒为 true）。
- reply：以${ch.name}的口吻回应，含动作神态描写，台词用「」，60~140 字，不要替玩家说话。
- mood 只能是以下之一：${MOODS.join('、')}。

只输出 JSON：{"reply": string, "progress_delta": number, "mood": string, "heretic_tag": string|null, "kills": boolean}`;
}

export async function judgeLLM(s: Session, text: string, cfg: LLMSettings): Promise<JudgeResult> {
  const history = s.log.slice(-8).filter((l) => l.who !== 'sys').map((l) => ({
    role: l.who === 'you' ? 'user' : 'assistant',
    content: l.who === 'you' ? l.text : JSON.stringify({ reply: l.text }),
  }));
  const payload = {
    model: cfg.model,
    temperature: 0.9,
    response_format: { type: 'json_object' },
    messages: [{ role: 'system', content: systemPrompt(s) }, ...history, { role: 'user', content: text }],
  };
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 25000);
  try {
    const res = cfg.useProxy
      ? await fetch('/api/chat', {
        method: 'POST', signal: ctrl.signal,
        headers: { 'content-type': 'application/json', authorization: `Bearer ${cfg.apiKey}` },
        body: JSON.stringify({ baseURL: cfg.baseURL, payload }),
      })
      : await fetch(cfg.baseURL.replace(/\/+$/, '') + '/chat/completions', {
        method: 'POST', signal: ctrl.signal,
        headers: { 'content-type': 'application/json', authorization: `Bearer ${cfg.apiKey}` },
        body: JSON.stringify(payload),
      });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const data = await res.json();
    const content: string = data.choices?.[0]?.message?.content ?? '';
    const json = JSON.parse(content.slice(content.indexOf('{'), content.lastIndexOf('}') + 1));
    const delta = Math.round(Math.max(-12, Math.min(48, Number(json.progress_delta) || 0)));
    const mood: Mood = MOODS.includes(json.mood) ? json.mood : s.mood;
    const tag = typeof json.heretic_tag === 'string' && json.heretic_tag.trim() ? json.heretic_tag.trim().slice(0, 8) : null;
    return {
      reply: String(json.reply || '……'),
      delta, mood, tier: tierOf(delta), source: 'llm',
      heretic: tag ? { tag, kills: s.card.type === 'kill' || !!json.kills } : undefined,
    };
  } finally {
    clearTimeout(timer);
  }
}
