import type { Card, CardType, Rank } from '../types';
import type { CardFlavor } from '../worlds/types';

export interface CardMeta extends CardFlavor {
  type: CardType;
  decree: string;
}

const DECREES: Record<CardType, string> = {
  kill: '必须用阴谋、处决或借刀杀人，夺走一人的性命。',
  lust: '必须征服，或沉沦于一段禁忌的肉体与情感。',
  luxury: '必须制造一场惊世骇俗的挥霍，或一桩骇人的金钱交易。',
  conquer: '必须彻底践踏某人的尊严、权力或信仰。',
};

/** 当前世界的卡牌风味：ESM 实时绑定，由 installPack 切换 */
export let CARD_META = {} as Record<CardType, CardMeta>;

export function installCards(flavors: Record<CardType, CardFlavor>) {
  CARD_META = Object.fromEntries((Object.keys(flavors) as CardType[]).map((t) => [t, { ...flavors[t], type: t, decree: DECREES[t] }])) as Record<CardType, CardMeta>;
}

export const RANK_META: Record<Rank, { name: string; rounds: number; mult: number; start: number; color: string }> = {
  bronze: { name: '青铜', rounds: 5, mult: 1.1, start: 8, color: '#b87333' },
  silver: { name: '白银', rounds: 4, mult: 1.0, start: 0, color: '#c0c7d0' },
  gold: { name: '黄金', rounds: 4, mult: 0.88, start: 0, color: '#D4AF37' },
};

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

export function drawCard(): Card {
  const type = pick<CardType>(['kill', 'lust', 'luxury', 'conquer']);
  const r = Math.random();
  const rank: Rank = r < 0.5 ? 'bronze' : r < 0.85 ? 'silver' : 'gold';
  const meta = CARD_META[type];
  return {
    uid: Math.random().toString(36).slice(2, 9),
    type, rank,
    title: pick(meta.titles[rank]),
    decree: meta.decree,
  };
}
