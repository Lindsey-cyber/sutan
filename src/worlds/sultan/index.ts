import type { WorldPack } from '../types';
import { SULTAN_CHARACTERS } from './characters';
import { SCRIPTS_A } from '../../data/script-a';
import { SCRIPTS_B } from '../../data/script-b';
import ink from '../../story/dynasty.ink?raw';

export const SULTAN: WorldPack = {
  id: 'sultan',
  storageKey: 'sultan-banquet-world-v1',
  sigil: 'west',
  titleFont: 'var(--font-serif)',
  gate: {
    emblem: 'arch', era: '波斯 · 一千零一夜',
    hook: '在苏丹厌倦之前，折断今夜的欲望。',
    tags: ['波斯', '宫廷', '塔罗', '一千零一夜'],
    blurb: '黄金穹顶下的夜宴。宠妃、宰相、断臂将军与禁欲祭司，围坐在苏丹的长桌边，等你递出今夜的密旨。',
    accent: '#D4AF37',
  },
  characters: SULTAN_CHARACTERS,
  scripts: { ...SCRIPTS_A, ...SCRIPTS_B },
  ink,
  cards: {
    kill: { name: '杀戮', numeral: 'XIII', frame: '#b91c1c', glow: '#ef4444', deep: '#2a0707',
      titles: { bronze: ['匕首的低语', '一杯冷酒'], silver: ['绞索与月光', '借来的刀'], gold: ['血染的金冠', '苏丹的裁决'] },
      example: '这杯毒酒，你自己喝，还是我请苏丹赏你？' },
    lust: { name: '纵欲', numeral: 'VI', frame: '#a855f7', glow: '#e9b8ff', deep: '#1d0a2a',
      titles: { bronze: ['帷幔后的呼吸', '蜜与盐'], silver: ['禁苑的钥匙', '丝绸的绳结'], gold: ['焚身之夜', '众神闭目时'] },
      example: '为我背叛他，今夜帷幔只为你落下' },
    luxury: { name: '奢靡', numeral: 'X', frame: '#eab308', glow: '#fde68a', deep: '#231904',
      titles: { bronze: ['金币雨', '一船胡椒'], silver: ['熔金之宴', '典当灵魂'], gold: ['倾国之价', '黄金坟墓'] },
      example: '我出你全部家产十倍的价，买你今夜破产' },
    conquer: { name: '征服', numeral: 'IV', frame: '#64748b', glow: '#cbd5e1', deep: '#0c1017',
      titles: { bronze: ['跪下', '靴底的尘'], silver: ['折断的权杖', '无神之夜'], gold: ['铁冠加冕', '万人之下'] },
      example: '当着全城的面，向你的奴隶跪下' },
  },
  terms: {
    gameTitle: '苏丹宴会', tagline: '睡前五分钟 · 一夜一卡，折断或被折断',
    sovereign: '苏丹', playerRole: '苏丹的宠臣',
    card: '苏丹卡', decree: '苏丹密旨', openDecree: '开启今日苏丹密旨', decreeWrite: '苏丹以朱砂写下',
    nightGate: '宫门落锁', summon: '召见今夜宾客', offer: '递上密旨',
    wrath: '苏丹的怒火', ritual: '折 卡 仪 式', ashes: '密旨已成灰',
    chronicle: '今日王朝秘闻录', codex: '断卡图鉴', ledger: '王朝生死簿', dawnLabel: '黎明幕间',
    sleep: '入睡，进入下一天', nightfall: '夜幕降临', progress: '苏丹卡折断进度', broken: '苏丹卡已折断',
    timeline: '王朝时间线', peace: '王朝尚且太平。', noBroken: '尚无断卡。今夜，去折断第一张吧。',
    trembling: '袖中的苏丹卡开始剧烈震颤——欲望已然达成。',
    timeout: '更漏滴尽。宴席散了，苏丹卡完好无损——苏丹在等你的交代。',
    firstLine: (card, npc) => `烛火摇曳。你袖藏【${card}卡】入席，${npc}坐在长桌对面。`,
    wrathMark: (n) => `苏丹的怒火印记 +1（${n} / 3）。满三道，你的头颅将挂上城门。`,
    executed: { title: '你的头颅挂上了城门', text: '第三道怒火落下。苏丹没有发怒，只是轻轻挥了挥手——就像赶走一只停在蜜酒上的苍蝇。第二天的宴会上，有人坐在了你的位置上。' },
    emptied: (n) => ({ title: '宫殿空了', text: `宫中只剩下 ${n} 个活人，不够摆一桌夜宴了。苏丹看着空荡荡的长桌，第一次感到了无聊——而无聊的苏丹，比愤怒的苏丹更可怕。` }),
    lore: '暗黑宫廷权谋游戏《苏丹宴会》。风格：波斯细密画式的暗黑宫廷、《一千零一夜》式的荒诞与残酷。',
  },
};
