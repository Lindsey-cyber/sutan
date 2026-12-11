export type CardType = 'kill' | 'lust' | 'luxury' | 'conquer';
export type Rank = 'bronze' | 'silver' | 'gold';

export type Mood =
  | '冷漠' | '警惕' | '动摇' | '恐惧' | '愤怒'
  | '迷乱' | '贪婪' | '屈服' | '绝望' | '傲慢' | '戏谑' | '悲恸';

export const MOODS: Mood[] = ['冷漠', '警惕', '动摇', '恐惧', '愤怒', '迷乱', '贪婪', '屈服', '绝望', '傲慢', '戏谑', '悲恸'];

/** 角色 id：每个世界包各自定义（苏丹宴会：selena…；九重夜宴：zhaohua…） */
export type CharId = string;

export type RelationKind = 'spouse' | 'lover' | 'lord' | 'retainer' | 'ally' | 'mentor' | 'student' | 'enemy' | 'master' | 'spy';

export interface Relation { to: CharId; kind: RelationKind }

export interface Character {
  id: CharId;
  name: string;
  title: string;          // 身份
  epithet: string;        // 绰号
  desc: string;
  defaultMood: Mood;
  /** 软肋关键词：自由输入命中会暴击 */
  weakness: { keywords: string[]; text: string };
  /** 对四类卡的易感倍率 */
  affinity: Record<CardType, number>;
  relations: Relation[];
  palette: { main: string; accent: string };
  headwear: 'tiara' | 'turban' | 'helmet' | 'hood' | 'crown' | 'veil' | 'cap' | 'mask'
    | 'phoenix' | 'futou' | 'daoguan' | 'jadecrown'
    | 'kanzashi' | 'eboshi' | 'kabuto' | 'zukin' | 'chonmage' | 'hachigane';
}

/** 预设策略选项（剧本数据） */
export interface StrategyOption {
  id: string;
  /** 玩家说/做的事，按钮上显示，<= 40 字 */
  text: string;
  /** 是否为邪道解法 */
  heretic?: boolean;
  /** 邪道名目，例如「逼其自尽」，heretic 时必填 */
  tag?: string;
  /** 基础推进 12~45 */
  power: number;
  /** NPC 的回应（含动作描写），60~140 字 */
  reply: string;
  /** 回应后的情绪 */
  mood: Mood;
  /** 若以此法达成欲望，目标是否因此而死 */
  kills?: boolean;
}

export interface CharacterScript {
  opening: {
    /** 无因果时的开场 */
    normal: string;
    /** 对你心怀戒惧（你伤害过他身边的人或他本人） */
    wary: string;
    /** 血海深仇：你杀死了他的至亲/主君/恋人，用 {victim} 指代死者名字 */
    vengeful: string;
    /** 他曾被你诱惑沉沦/对你有欲望 */
    desire: string;
  };
  /** 每种卡 4 个选项：至少 2 个正道、至少 1 个邪道 */
  options: Record<CardType, StrategyOption[]>;
  /** 自由输入时的通用反应，各 3 条，40~100 字 */
  reactions: { miss: string[]; hit: string[]; crit: string[]; backfire: string[] };
  /** 欲望达成后的秘闻录结局（每种卡一段 80~160 字），{method} 为手段名 */
  endings: Record<CardType, string>;
  /** 回合耗尽未达成，君主降怒时这个角色的收场，60~120 字 */
  wrath: string;
}

export interface Card {
  uid: string;
  type: CardType;
  rank: Rank;
  title: string;
  decree: string;
}

export type CharState = 'normal' | 'broken' | 'seduced' | 'ruined' | 'dead';

export interface CharStatus {
  state: CharState;
  day?: number;
  cause?: string;
}

export interface WorldEvent {
  day: number;
  card: CardType;
  rank: Rank;
  target: CharId;
  success: boolean;
  method: string;   // 正道 / 邪道名目
  killed: boolean;
}

export interface Chronicle {
  day: number;
  card: Card;
  target: CharId;
  success: boolean;
  method: string;
  title: string;
  text: string;
  consequences: string[];
}

export interface World {
  day: number;
  events: WorldEvent[];
  status: Record<CharId, CharStatus>;
  chronicles: Chronicle[];
  wrath: number; // 君主怒火印记，满 3 即你被处决
  /** Ink 幕间剧情留下的伏笔：下次遇到该角色时生效 */
  omens: Partial<Record<CharId, { hint?: string; bonus?: number }>>;
}

export interface DialogueLine {
  who: 'you' | 'npc' | 'sys';
  text: string;
  delta?: number;
}
