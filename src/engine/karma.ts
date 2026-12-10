import type { CardType, CharId, RelationKind, World } from '../types';
import { CHAR_MAP, CHARACTERS } from '../data/characters';

export type OpeningKind = 'normal' | 'wary' | 'vengeful' | 'desire';

export interface Karma {
  hatred: number;
  fear: number;
  desire: number;
  greed: number;
  hints: string[];
  victim?: CharId;
  opening: OpeningKind;
  /** 对玩家开局推进的修正 */
  startBonus: number;
}

export const REL_LABEL: Record<RelationKind, string> = {
  spouse: '伴侣', lover: '情人', lord: '主君', retainer: '部下', ally: '盟友',
  mentor: '恩师', student: '学生', enemy: '政敌', master: '主顾', spy: '耳目',
};
const CLOSE: RelationKind[] = ['spouse', 'lover', 'lord'];
const BOND: RelationKind[] = ['retainer', 'ally', 'mentor', 'student', 'master', 'spy'];

export function relationOf(me: CharId, other: CharId): RelationKind | undefined {
  return CHAR_MAP[me].relations.find((r) => r.to === other)?.kind;
}

/** 与某人有关系的所有角色（从他们的视角） */
export function relatedTo(target: CharId) {
  return CHARACTERS.filter((c) => c.id !== target)
    .map((c) => ({ id: c.id, kind: relationOf(c.id, target) }))
    .filter((x): x is { id: CharId; kind: RelationKind } => !!x.kind);
}

export function agoText(world: World, day: number) {
  const n = world.day - day;
  if (n <= 0) return '今夜';
  if (n === 1) return '昨夜';
  return `${n}天前`;
}

const CARD_VERB: Record<CardType, string> = {
  kill: '对他图谋性命', lust: '试图将他拖入帷幔', luxury: '想用金币买下他', conquer: '想让他跪下',
};

export function computeKarma(world: World, id: CharId): Karma {
  const k: Karma = { hatred: 0, fear: 0, desire: 0, greed: 0, hints: [], opening: 'normal', startBonus: 0 };
  const name = CHAR_MAP[id].name;
  const events = [...world.events].sort((a, b) => b.day - a.day);
  const hints: { w: number; t: string }[] = [];

  for (const e of events) {
    const ago = agoText(world, e.day);
    const tname = CHAR_MAP[e.target].name;
    if (e.target === id) {
      if (!e.success) {
        k.hatred += 2;
        hints.push({ w: 3, t: `${ago}你${CARD_VERB[e.card]}却失手了，${name}全都记得` });
      } else if (e.card === 'lust') {
        k.desire += 3;
        hints.push({ w: 3, t: `${ago}${name}曾在你怀中沉沦，至今余温未散` });
      } else if (e.card === 'conquer') {
        k.fear += 2; k.hatred += 2;
        hints.push({ w: 3, t: `${ago}你践踏了${name}的尊严，他见你便下意识低头，眼底却有火` });
      } else if (e.card === 'luxury') {
        k.greed += 2; k.hatred += 1;
        hints.push({ w: 2, t: `${ago}你与${name}做过一笔骇人的交易，他嗅得到你身上的金子味` });
      }
      continue;
    }
    const rel = relationOf(id, e.target);
    if (!rel) continue;
    const label = REL_LABEL[rel];
    if (e.killed) {
      if (CLOSE.includes(rel)) {
        k.hatred += 4; k.victim ??= e.target;
        hints.push({ w: 5, t: `${ago}你害死了${name}的${label}${tname}，今夜${name}袖中或许藏着刀` });
      } else if (BOND.includes(rel)) {
        k.hatred += 2; k.victim ??= e.target;
        hints.push({ w: 4, t: `${ago}你杀死了${name}的${label}${tname}，他今晚对你充满警惕` });
      } else if (rel === 'enemy') {
        k.fear += 1; k.greed += 1;
        hints.push({ w: 2, t: `${ago}你替${name}除掉了政敌${tname}，他乐见其成，也开始怕你` });
      }
    } else if (e.success) {
      if (e.card === 'lust' && CLOSE.includes(rel)) {
        k.hatred += 3;
        hints.push({ w: 4, t: `${ago}你与${name}的${label}${tname}有染，妒火在他心里烧了整夜` });
      } else if (e.card === 'conquer' && (CLOSE.includes(rel) || BOND.includes(rel))) {
        k.hatred += 1; k.fear += 1;
        hints.push({ w: 2, t: `${ago}你让${name}的${label}${tname}受尽屈辱，他敢怒不敢言` });
      } else if (e.card === 'luxury' && rel === 'enemy') {
        k.greed += 1;
        hints.push({ w: 1, t: `${ago}你在${name}的政敌${tname}身上挥金如土，他想知道自己值多少钱` });
      }
    }
  }

  const st = world.status[id].state;
  if (st === 'seduced') k.desire += 1;
  if (st === 'broken') k.fear += 1;
  if (st === 'ruined') k.greed += 2;

  const omen = world.omens?.[id];
  if (omen?.hint) hints.push({ w: 6, t: omen.hint });
  if (omen?.bonus) k.startBonus += omen.bonus;

  hints.sort((a, b) => b.w - a.w);
  k.hints = hints.slice(0, 2).map((h) => '提示：' + h.t);

  if (k.victim && k.hatred >= 3) k.opening = 'vengeful';
  else if (k.desire >= 2 && k.hatred < 3) k.opening = 'desire';
  else if (k.hatred + k.fear >= 2) k.opening = 'wary';
  return k;
}

/** 因果对某张卡的倍率修正 */
export function karmaMult(k: Karma, card: CardType, heretic: boolean): number {
  let m = 1;
  if (card === 'lust') m += k.desire * 0.08 - k.hatred * 0.06;
  if (card === 'luxury') m += k.greed * 0.08;
  if (card === 'conquer') m += k.fear * 0.08 - k.hatred * 0.02;
  if (card === 'kill') m += heretic ? k.hatred * 0.05 : -k.hatred * 0.03;
  return Math.max(0.6, Math.min(1.5, m));
}

/** 根据因果权重挑选 3 名候选 */
export function pickCandidates(world: World, alive: CharId[], n = 3): CharId[] {
  const pool = alive.map((id) => {
    const k = computeKarma(world, id);
    return { id, w: 1 + (k.hints.length ? 1.2 : 0) + Math.random() };
  });
  pool.sort((a, b) => b.w - a.w);
  // 带点随机：前 5 名中随机取
  const top = pool.slice(0, Math.min(5, pool.length));
  for (let i = top.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [top[i], top[j]] = [top[j], top[i]];
  }
  return top.slice(0, n).map((x) => x.id);
}
