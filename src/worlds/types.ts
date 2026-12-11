import type { CardType, Character, CharacterScript, Rank } from '../types';

/** 每个世界的卡牌风味：名称、标题、罗马/汉字序号、配色 */
export interface CardFlavor {
  name: string;
  numeral: string;
  frame: string;
  glow: string;
  deep: string;
  titles: Record<Rank, string[]>;
  /** 自由输入框的示例邪道话术 */
  example: string;
}

/** 界面与叙事用语：同一套引擎，换一套措辞 */
export interface Terms {
  gameTitle: string;
  tagline: string;
  sovereign: string;        // 苏丹 / 陛下
  playerRole: string;       // 宠臣 / 天子近臣
  card: string;             // 苏丹卡 / 密诏
  decree: string;           // 苏丹密旨 / 天子密诏
  openDecree: string;       // 开启今日苏丹密旨
  decreeWrite: string;      // 苏丹以朱砂写下 / 陛下以朱笔批下
  nightGate: string;        // 宫门落锁
  summon: string;           // 召见今夜宾客
  offer: string;            // 递上密旨
  wrath: string;            // 苏丹的怒火 / 天子之怒
  ritual: string;           // 折卡仪式
  ashes: string;            // 密旨已成灰
  chronicle: string;        // 今日王朝秘闻录
  codex: string;            // 断卡图鉴
  ledger: string;           // 王朝生死簿
  dawnLabel: string;        // 黎明幕间
  sleep: string;            // 入睡，进入下一天
  nightfall: string;        // 夜幕降临
  progress: string;         // 苏丹卡折断进度
  broken: string;           // 苏丹卡已折断
  timeline: string;         // 王朝时间线
  peace: string;            // 王朝尚且太平
  noBroken: string;
  trembling: string;
  timeout: string;
  firstLine: (cardName: string, npc: string) => string;
  wrathMark: (n: number) => string;
  executed: { title: string; text: string };
  emptied: (alive: number) => { title: string; text: string };
  /** 交给 LLM 的世界观与文风 */
  lore: string;
}

export interface WorldPack {
  id: string;
  storageKey: string;
  terms: Terms;
  characters: Character[];
  scripts: Record<string, CharacterScript>;
  cards: Record<CardType, CardFlavor>;
  ink: string;
  /** 徽记风格：west 塔罗 / east 东方 */
  sigil: 'west' | 'east' | 'japan';
  /** 标题字体 */
  titleFont: string;
  gate: {
    emblem: 'arch' | 'pavilion' | 'castle';
    /** 一句钩子文案 */
    hook: string;
    tags: string[];
    blurb: string; era: string; accent: string;
  };
}
