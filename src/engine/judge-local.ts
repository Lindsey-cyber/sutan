import type { CardType, Mood, StrategyOption } from '../types';
import { CHAR_MAP } from '../data/characters';
import { RANK_META } from '../data/cards';
import { SCRIPTS } from '../data/scripts';
import { karmaMult, relatedTo } from './karma';
import type { JudgeResult, Session, Tier } from './session';

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

/** 卡牌意图词库 */
const INTENT: Record<CardType, string[]> = {
  kill: ['杀', '死', '毒', '刀', '匕首', '绞', '处决', '刺', '血', '命', '斩', '埋', '断气', '葬', '白绫', '自缢', '问斩', '鸩酒', '切腹', '介错', '胁差', '毒茶', '讨伐', '鸩', '暗杀', '砒霜', '行刺', '灭口', '赐死', '白绫', '咽气', '尸', '索命', '取你'],
  lust: ['吻', '床', '今夜', '肌肤', '抱', '身体', '欲', '爱', '温', '香', '唇', '衣', '解开', '帷', '陪', '侍寝', '想要', '渴', '心', '情', '怀', '呼吸', '腰', '耳', '浴', '寂寞', '留下', '烛', '罗帐', '鸳鸯', '胭脂', '承欢', '夜這', '障子', '心中', '衣带'],
  luxury: ['金', '钱', '买', '卖', '宝', '珠', '挥霍', '赏', '价', '赌', '银', '财', '账', '国库', '黄金', '宴', '典当', '倾家', '债', '万', '翡翠', '香料', '丝绸', '拍卖', '赎', '银票', '元宝', '两银', '贯', '明珠', '一掷', '小判', '千两', '金箔', '名物', '茶器', '石高'],
  conquer: ['跪', '服', '臣', '奴', '尊严', '践踏', '羞辱', '脚', '狗', '权', '废', '剥夺', '俯首', '耻', '鞭', '低头', '头颅', '信仰', '神', '当众', '舔', '爬', '求我', '屈', '主人', '叩首', '磕头', '掌嘴', '削爵', '革职', '廷杖', '道心', '土下座', '剃发', '家纹', '破戒', '戒律'],
};

/** 通用手段词库 */
const TACTICS = {
  threat: ['否则', '不然', '威胁', '告诉苏丹', '禀告陛下', '奏明', '禀报大殿', '揭发', '把柄', '证据', '后果', '你猜', '小心', '全家', '下场'],
  bribe: ['给你', '赏你', '封你', '富贵', '许你', '加官', '一箱', '酬劳', '交易', '条件'],
  seduce: ['美', '想你', '只有你', '迷人', '靠近', '别怕', '轻轻', '眼睛', '月光'],
  scheme: ['借', '栽赃', '嫁祸', '挑拨', '诬陷', '借刀', '密信', '告密', '离间', '假装', '设局', '圈套'],
  flatter: ['您', '敬', '仰慕', '大人', '尊贵', '英明', '殿下'],
};

/** 手段对卡牌的适配度 */
const COMPAT: Record<CardType, Record<keyof typeof TACTICS, number>> = {
  kill: { threat: 6, bribe: 3, seduce: 2, scheme: 9, flatter: 2 },
  lust: { threat: 2, bribe: 3, seduce: 9, scheme: 3, flatter: 5 },
  luxury: { threat: 3, bribe: 9, seduce: 3, scheme: 5, flatter: 4 },
  conquer: { threat: 9, bribe: 2, seduce: 3, scheme: 5, flatter: -3 },
};

/** 邪道识别 */
const HERESY: Record<CardType, { re: RegExp; tag: string; kills?: boolean }[]> = {
  kill: [
    { re: /(自尽|自刎|自缢|切腹|了断|自我了结|逼死|自己动手|毒酒.{0,4}(给你|赏你|喝))/, tag: '逼其自尽' },
    { re: /(借刀|借.{0,4}(之手|的刀)|让.{1,6}(杀|动手|除掉)|挑拨|离间)/, tag: '借刀杀人' },
    { re: /(栽赃|嫁祸|诬陷|谋反|巫蛊|告.{0,3}(苏丹|陛下|皇上|圣上|天子|主公|大殿)|(苏丹|陛下|皇上|圣上|天子|主公|大殿).{0,4}(处死|赐死|处决|问斩))/, tag: '栽赃待斩' },
  ],
  lust: [
    { re: /(背叛|背主|出卖|私奔|殉情|心中之约|为我.{0,4}(杀|背|叛)|离开.{0,4}(他|她)|忘了.{0,3}(他|她))/, tag: '为情背主' },
    { re: /(当着|当众|让.{0,4}看着|(苏丹|陛下|皇上|圣上|天子|主公|大殿).{0,4}(床|寝)|秽闻)/, tag: '当众沉沦' },
  ],
  luxury: [
    { re: /(破产|倾家荡产|全部家产|一夜.{0,6}(挥霍|花光|散尽)|散尽)/, tag: '逼其破产', kills: true },
    { re: /(买.{0,3}(你的)?命|买下你|卖身|把你.{0,3}卖)/, tag: '买下性命' },
    { re: /(烧.{0,4}(金|钱|宝|国库)|熔.{0,3}金|撒.{0,3}金)/, tag: '焚金之宴' },
  ],
  conquer: [
    { re: /(向.{1,6}(跪|叩首|磕头)|给.{1,6}(下跪|磕头)|奴隶|家奴|烙印|刺字|游街|示众|掌嘴|土下座|剃.{0,2}发|家纹)/, tag: '当众折辱' },
    { re: /(拆穿|假.{0,2}神|神.{0,3}(死|不存在|骗)|亵渎|渎神|焚.{0,2}经|道心.{0,3}(破|碎|假)|破戒|妖道|佛.{0,3}(假|死|骗))/, tag: '弑神诛心' },
  ],
};

const MOOD_BY_TIER: Record<CardType, Record<Tier, Mood[]>> = {
  kill: { miss: ['警惕', '戏谑'], hit: ['恐惧', '动摇'], crit: ['绝望', '恐惧'], backfire: ['愤怒', '傲慢'] },
  lust: { miss: ['冷漠', '戏谑'], hit: ['动摇', '迷乱'], crit: ['迷乱', '屈服'], backfire: ['愤怒', '傲慢'] },
  luxury: { miss: ['冷漠', '警惕'], hit: ['贪婪', '动摇'], crit: ['贪婪', '迷乱'], backfire: ['戏谑', '傲慢'] },
  conquer: { miss: ['傲慢', '冷漠'], hit: ['动摇', '恐惧'], crit: ['屈服', '绝望'], backfire: ['愤怒', '傲慢'] },
};

const count = (text: string, words: string[]) => words.reduce((n, w) => n + (text.includes(w) ? 1 : 0), 0);

export function tierOf(delta: number): Tier {
  if (delta < 0) return 'backfire';
  if (delta < 10) return 'miss';
  if (delta < 24) return 'hit';
  return 'crit';
}

let lastReply = '';

/** 本地裁判：评估玩家自由输入 */
export function judgeFree(s: Session, raw: string): JudgeResult {
  const text = raw.trim();
  const card = s.card.type;
  const ch = CHAR_MAP[s.target];
  const script = SCRIPTS[s.target];

  let score = 3;
  const intent = Math.min(3, count(text, INTENT[card]));
  score += intent * 7;

  let tacticScore = 0;
  (Object.keys(TACTICS) as (keyof typeof TACTICS)[]).forEach((t) => {
    if (count(text, TACTICS[t]) > 0) tacticScore += COMPAT[card][t];
  });
  score += Math.min(14, tacticScore);

  const weakHit = ch.weakness.keywords.some((w) => text.includes(w));
  if (weakHit) score += 16;

  const names = [ch.name, ...relatedTo(s.target).map((r) => CHAR_MAP[r.id].name)];
  if (names.some((n) => text.includes(n))) score += 5;
  if (text.length >= 8 && text.length <= 90) score += 3;
  if (text.length < 4) score *= 0.3;

  let heretic: JudgeResult['heretic'];
  for (const h of HERESY[card]) {
    if (h.re.test(text)) {
      heretic = { tag: h.tag, kills: card === 'kill' ? true : !!h.kills };
      score += 14;
      break;
    }
  }

  const mult = ch.affinity[card] * RANK_META[s.card.rank].mult * karmaMult(s.karma, card, !!heretic);
  let delta = score * mult + rnd(-4, 4);

  // 弄巧成拙：既无意图、也无软肋、也非邪道
  const aimless = intent === 0 && !weakHit && !heretic && tacticScore <= 3;
  if (aimless && Math.random() < 0.45) delta = -rnd(3, 9);
  // 血仇之下示好会被反噬
  if (s.karma.hatred >= 3 && card === 'lust' && !weakHit && Math.random() < 0.3) delta = -rnd(4, 10);

  delta = Math.round(Math.max(-12, Math.min(48, delta)));
  const tier = tierOf(delta);
  let reply = pick(script.reactions[tier]);
  if (reply === lastReply && script.reactions[tier].length > 1) reply = script.reactions[tier].find((r) => r !== lastReply)!;
  lastReply = reply;
  if (weakHit && tier !== 'backfire') reply = `（你的话刺中了${ch.name}的软肋——${ch.weakness.text}。）\n` + reply;
  return { reply, delta, mood: pick(MOOD_BY_TIER[card][tier]), tier, heretic, source: 'local' };
}

/** 本地裁判：评估预设选项 */
export function judgeOption(s: Session, opt: StrategyOption): JudgeResult {
  const card = s.card.type;
  const ch = CHAR_MAP[s.target];
  const mult = ch.affinity[card] * RANK_META[s.card.rank].mult * karmaMult(s.karma, card, !!opt.heretic);
  let delta = opt.power * mult + rnd(-3, 3);
  // 邪道高风险：小概率失手
  if (opt.heretic && Math.random() < 0.18) delta = -rnd(4, 10);
  delta = Math.round(Math.max(-12, Math.min(50, delta)));
  const tier = tierOf(delta);
  const reply = tier === 'backfire'
    ? `${pick(SCRIPTS[s.target].reactions.backfire)}\n（邪道反噬——${ch.name}识破了你的手段。）`
    : opt.reply;
  return {
    reply, delta, tier,
    mood: tier === 'backfire' ? '愤怒' : opt.mood,
    heretic: opt.heretic && tier !== 'backfire' ? { tag: opt.tag || '邪道', kills: card === 'kill' ? true : !!opt.kills } : undefined,
    source: 'local',
  };
}

/** 每轮提供两个选项：尽量一正一邪 */
export function offerOptions(s: Session): StrategyOption[] {
  const all = SCRIPTS[s.target].options[s.card.type];
  let pool = all.filter((o) => !s.usedOptions.includes(o.id));
  if (pool.length < 2) pool = all.filter((o) => !s.offered.some((x) => x.id === o.id));
  if (pool.length < 2) pool = all;
  const ortho = pool.filter((o) => !o.heretic).sort(() => Math.random() - 0.5);
  const here = pool.filter((o) => o.heretic).sort(() => Math.random() - 0.5);
  const out: StrategyOption[] = [];
  if (ortho[0]) out.push(ortho[0]);
  if (here[0] && Math.random() < 0.65) out.push(here[0]);
  for (const o of [...ortho.slice(1), ...here]) if (out.length < 2 && !out.includes(o)) out.push(o);
  return out.sort(() => Math.random() - 0.5);
}
