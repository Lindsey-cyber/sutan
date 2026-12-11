import type { WorldPack } from '../types';
import { SHURA_CHARACTERS } from './characters';
import { SHURA_SCRIPTS_A } from './script-a';
import { SHURA_SCRIPTS_B } from './script-b';
import ink from './dynasty.ink?raw';

export const SHURA: WorldPack = {
  id: 'shura',
  storageKey: 'shura-banquet-world-v1',
  sigil: 'japan',
  titleFont: '"Yuji Syuku", "Noto Serif SC", serif',
  gate: {
    emblem: 'castle', era: '战国 · 月隐城',
    hook: '樱落之前，让一个武士跪下。',
    tags: ['战国', '武家', '能面', '切腹'],
    blurb: '天守的纸灯一夜不灭。侧室、家老、独臂侍大将与持戒住持，跪坐在主公的矮案两侧，等你呈上今夜的密令。',
    accent: '#dc2626',
  },
  characters: SHURA_CHARACTERS,
  scripts: { ...SHURA_SCRIPTS_A, ...SHURA_SCRIPTS_B },
  ink,
  cards: {
    kill: { name: '杀戮', numeral: '十三', frame: '#b91c1c', glow: '#f87171', deep: '#250606',
      titles: { bronze: ['一服毒茶', '袖中胁差'], silver: ['借刀之计', '月下暗杀'], gold: ['赐死切腹', '天守之火'] },
      example: '这一服茶你自己饮，还是我请大殿赐你白布与短刀？' },
    lust: { name: '纵欲', numeral: '六', frame: '#db2777', glow: '#fbcfe8', deep: '#2a0a1a',
      titles: { bronze: ['夜這', '椿落'], silver: ['障子之影', '衣带之结'], gold: ['心中之约', '一夜千年'] },
      example: '为我背了你的主人，今夜障子只为你合上' },
    luxury: { name: '奢靡', numeral: '十', frame: '#ca8a04', glow: '#fde68a', deep: '#221804',
      titles: { bronze: ['金箔之茶', '千两一掷'], silver: ['名物茶器', '黄金茶室'], gold: ['倾城之价', '万石一笑'] },
      example: '我出千两黄金，买你今夜家财散尽' },
    conquer: { name: '征服', numeral: '四', frame: '#57534e', glow: '#d6d3d1', deep: '#0e0d0c',
      titles: { bronze: ['土下座', '剃发'], silver: ['夺其家纹', '折其太刀'], gold: ['跪拜敌纹', '修罗之下'] },
      example: '当着全城武士，向你的足轻土下座' },
  },
  terms: {
    gameTitle: '修羅の宴', tagline: '睡前五分钟 · 一夜一令，斩令或被斩',
    sovereign: '主公', playerRole: '主公的近侍',
    card: '密令', decree: '主公密令', openDecree: '拆开今夜主公密令', decreeWrite: '主公以朱印写下',
    nightGate: '城门落闩', summon: '召今夜宾客入座', offer: '呈上密令',
    wrath: '主公之怒', ritual: '斩 令 仪 式', ashes: '密令已成灰',
    chronicle: '城中秘闻帖', codex: '结局图鉴', ledger: '过去帐', dawnLabel: '破晓幕间',
    sleep: '就寝，迎接下一日', nightfall: '月上天守', progress: '密令斩断进度', broken: '密令已斩断',
    timeline: '城中时间线', peace: '城中尚且太平。', noBroken: '尚无斩断的密令。今夜，去斩第一道吧。',
    trembling: '怀中的密令开始剧烈震颤——欲望已然达成。',
    timeout: '烛芯燃尽。宴席散了，密令完好无损——主公在等你的交代。',
    firstLine: (card, npc) => `纸灯摇曳。你怀揣【${card}】密令入座，${npc}跪坐在矮案对面。`,
    wrathMark: (n) => `主公之怒 +1（${n} / 3）。满三道，你将被赐切腹。`,
    executed: { title: '主公赐你切腹', text: '第三道主公之怒落下。大殿连茶碗都没放下，只说了一句「准其体面」。翌日破晓，白布、短刀与三方台已在庭中备好，樱瓣落在刀刃上。当夜的宴席照旧，你的位置上换了一只新茶碗。' },
    emptied: (n) => ({ title: '天守空了', text: `月隐城只剩下 ${n} 个活人，摆不满一席夜宴。大殿望着满座空的榻榻米，第一次觉得这乱世无趣——而觉得无趣的主公，比震怒的主公更可怕。` }),
    lore: '暗黑战国权谋游戏《修羅の宴》，架空大名鬼柳家的居城月隐城，参照日本战国时代。风格：能面般的冷艳、物哀与修罗场、武家的荒诞与残酷；称谓器物用日式（殿、御前、家老、足轻、胁差、障子、茶室）。',
  },
};
