import type { WorldPack } from '../types';
import { JIUCHONG_CHARACTERS } from './characters';
import { JIUCHONG_SCRIPTS_A } from './script-a';
import { JIUCHONG_SCRIPTS_B } from './script-b';
import ink from './dynasty.ink?raw';

export const JIUCHONG: WorldPack = {
  id: 'jiuchong',
  storageKey: 'jiuchong-banquet-world-v1',
  sigil: 'east',
  titleFont: '"Ma Shan Zheng", var(--font-serif)',
  gate: {
    emblem: 'pavilion', era: '大胤 · 九重宫阙',
    hook: '更漏滴尽之前，撬开一个人的软肋。',
    tags: ['东方', '宫闱', '权谋', '唐宋'],
    blurb: '朱墙之内，宫灯彻夜。贵妃、权相、独臂将军与无欲国师，在天子的夜宴上各怀鬼胎，等你展开今夜的密诏。',
    accent: '#c2410c',
  },
  characters: JIUCHONG_CHARACTERS,
  scripts: { ...JIUCHONG_SCRIPTS_A, ...JIUCHONG_SCRIPTS_B },
  ink,
  cards: {
    kill: { name: '杀戮', numeral: '拾叁', frame: '#b91c1c', glow: '#f87171', deep: '#2a0707',
      titles: { bronze: ['一盏鸩酒', '袖中短刃'], silver: ['三尺白绫', '借刀之计'], gold: ['午门问斩', '血溅金銮'] },
      example: '这盏鸩酒，是你自己饮，还是我请陛下赐你白绫？' },
    lust: { name: '纵欲', numeral: '陆', frame: '#be185d', glow: '#f9a8d4', deep: '#2a0a1a',
      titles: { bronze: ['罗帐低垂', '胭脂劫'], silver: ['禁苑偷香', '解衣之约'], gold: ['倾城一夜', '鸳鸯冢'] },
      example: '为我背了他，今夜罗帐只为你垂落' },
    luxury: { name: '奢靡', numeral: '拾', frame: '#d97706', glow: '#fde68a', deep: '#231904',
      titles: { bronze: ['一斛明珠', '万钱一笑'], silver: ['金屋藏娇', '千金买骨'], gold: ['倾国之价', '烽火一笑'] },
      example: '我出你十倍家产的银票，买你今夜倾家荡产' },
    conquer: { name: '征服', numeral: '肆', frame: '#475569', glow: '#cbd5e1', deep: '#0c1017',
      titles: { bronze: ['跪', '掌嘴'], silver: ['削爵夺印', '焚经毁观'], gold: ['廷杖百下', '九叩伏阙'] },
      example: '当着满朝文武，向你的家奴叩首' },
  },
  terms: {
    gameTitle: '九重夜宴', tagline: '睡前五分钟 · 一夜一诏，断诏或被断',
    sovereign: '陛下', playerRole: '天子近臣',
    card: '密诏', decree: '天子密诏', openDecree: '启封今夜天子密诏', decreeWrite: '陛下以朱笔批下',
    nightGate: '宫门下钥', summon: '传今夜宾客入宴', offer: '递上密诏',
    wrath: '天子之怒', ritual: '断 诏 仪 式', ashes: '密诏已成灰',
    chronicle: '宫闱秘录', codex: '断诏图录', ledger: '宫闱生死簿', dawnLabel: '晨钟幕间',
    sleep: '就寝，迎接下一日', nightfall: '华灯初上', progress: '密诏断裂进度', broken: '密诏已断',
    timeline: '宫闱时间线', peace: '宫中尚且太平。', noBroken: '尚无断诏。今夜，去撕开第一道吧。',
    trembling: '袖中的密诏开始剧烈震颤——欲望已然达成。',
    timeout: '更漏滴尽。宴席散了，密诏完好无损——陛下在等你的交代。',
    firstLine: (card, npc) => `宫灯摇曳。你袖藏【${card}】密诏入席，${npc}坐在长案对面。`,
    wrathMark: (n) => `天子之怒 +1（${n} / 3）。满三道，你的人头将悬于午门。`,
    executed: { title: '你的人头悬于午门', text: '第三道天子之怒落下。陛下甚至没有抬眼，只在折子上批了一个「准」字，墨迹未干便去逗他的蛐蛐了。次日的夜宴上，你的席位换了一张新面孔，酒还是那壶酒。' },
    emptied: (n) => ({ title: '宫阙空了', text: `九重宫阙只剩下 ${n} 个活人，凑不齐一席夜宴。陛下望着满殿空案，第一次觉得这江山无趣——而觉得无趣的天子，比震怒的天子更可怕。` }),
    lore: '暗黑宫闱权谋游戏《九重夜宴》，架空王朝「大胤」，参照唐宋宫廷。风格：工笔重彩的宫闱、半文半白的古风、宫斗与朝堂的荒诞与残酷。',
  },
};
