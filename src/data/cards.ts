import type { Card, CardType, Rank } from '../types';

export interface CardMeta {
  type: CardType;
  name: string;
  short: string;
  numeral: string;
  frame: string;    // 主边框色
  glow: string;     // 发光色
  deep: string;     // 底色
  decree: string;
  titles: Record<Rank, string[]>;
}

export const CARD_META: Record<CardType, CardMeta> = {
  kill: {
    type: 'kill', name: '杀戮', short: '杀', numeral: 'XIII',
    frame: '#b91c1c', glow: '#ef4444', deep: '#2a0707',
    decree: '必须用阴谋、处决或借刀杀人，夺走一人的性命。',
    titles: {
      bronze: ['匕首的低语', '一杯冷酒'],
      silver: ['绞索与月光', '借来的刀'],
      gold: ['血染的金冠', '苏丹的裁决'],
    },
  },
  lust: {
    type: 'lust', name: '纵欲', short: '欲', numeral: 'VI',
    frame: '#a855f7', glow: '#e9b8ff', deep: '#1d0a2a',
    decree: '必须征服，或沉沦于一段禁忌的肉体与情感。',
    titles: {
      bronze: ['帷幔后的呼吸', '蜜与盐'],
      silver: ['禁苑的钥匙', '丝绸的绳结'],
      gold: ['焚身之夜', '众神闭目时'],
    },
  },
  luxury: {
    type: 'luxury', name: '奢靡', short: '奢', numeral: 'X',
    frame: '#eab308', glow: '#fde68a', deep: '#231904',
    decree: '必须制造一场惊世骇俗的挥霍，或一桩骇人的金钱交易。',
    titles: {
      bronze: ['金币雨', '一船胡椒'],
      silver: ['熔金之宴', '典当灵魂'],
      gold: ['倾国之价', '黄金坟墓'],
    },
  },
  conquer: {
    type: 'conquer', name: '征服', short: '征', numeral: 'IV',
    frame: '#64748b', glow: '#cbd5e1', deep: '#0c1017',
    decree: '必须彻底践踏某人的尊严、权力或信仰。',
    titles: {
      bronze: ['跪下', '靴底的尘'],
      silver: ['折断的权杖', '无神之夜'],
      gold: ['铁冠加冕', '万人之下'],
    },
  },
};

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
