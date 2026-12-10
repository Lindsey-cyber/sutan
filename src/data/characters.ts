import type { Character, CharId } from '../types';

/** relations[].kind 表示「to 对我而言是什么人」 */
export const CHARACTERS: Character[] = [
  {
    id: 'selena', name: '塞琳娜', title: '苏丹宠妃', epithet: '冷艳的毒蔷薇',
    desc: '后宫最得宠的女人，笑容像冰镇的蜜酒。她与二王子凯尔暗通款曲，与宰相贾法尔明争暗斗。',
    defaultMood: '傲慢',
    weakness: { keywords: ['失宠', '年老', '色衰', '凯尔', '私通', '冷宫'], text: '惧怕失宠色衰，与凯尔的私情是她的命门' },
    affinity: { kill: 1.0, lust: 1.2, luxury: 1.15, conquer: 0.9 },
    relations: [{ to: 'kyle', kind: 'lover' }, { to: 'jafar', kind: 'enemy' }, { to: 'orion', kind: 'enemy' }],
    palette: { main: '#7c2d5a', accent: '#f0abfc' }, headwear: 'tiara',
  },
  {
    id: 'jafar', name: '贾法尔', title: '王朝宰相', epithet: '贪婪的金秤',
    desc: '掌管国库三十年，每一枚金币都要过他的手。他收买乐师米赫做耳目，资助二王子以图后路，与将军巴图势同水火。',
    defaultMood: '戏谑',
    weakness: { keywords: ['抄家', '账本', '国库', '贪污', '金库', '破产', '查账'], text: '贪墨的账本与满屋金子，是他的命也是他的死穴' },
    affinity: { kill: 1.0, lust: 0.8, luxury: 1.35, conquer: 1.0 },
    relations: [{ to: 'batu', kind: 'enemy' }, { to: 'mihr', kind: 'spy' }, { to: 'kyle', kind: 'ally' }, { to: 'selena', kind: 'enemy' }],
    palette: { main: '#78501a', accent: '#fcd34d' }, headwear: 'turban',
  },
  {
    id: 'batu', name: '巴图', title: '断臂大将军', epithet: '独臂的铁壁',
    desc: '在北境失去左臂，却从未失去一场战役。妻子蕾拉是他唯一的柔软，副将图兰愿为他赴死。',
    defaultMood: '警惕',
    weakness: { keywords: ['蕾拉', '妻子', '断臂', '残废', '北境', '败仗', '兵权'], text: '断臂是他的耻辱，妻子蕾拉是他唯一的软肋' },
    affinity: { kill: 0.85, lust: 0.85, luxury: 0.8, conquer: 1.25 },
    relations: [{ to: 'layla', kind: 'spouse' }, { to: 'turan', kind: 'retainer' }, { to: 'jafar', kind: 'enemy' }],
    palette: { main: '#3f3f46', accent: '#d6d3d1' }, headwear: 'helmet',
  },
  {
    id: 'orion', name: '奥利安', title: '禁欲大祭司', epithet: '灰烬中的圣火',
    desc: '星火神殿的主祭，三十年不近女色、不饮酒浆。他是二王子凯尔的老师，曾当众斥责宠妃塞琳娜为「妖孽」。',
    defaultMood: '冷漠',
    weakness: { keywords: ['神', '信仰', '亵渎', '神迹', '伪', '诸神', '圣火', '欲望'], text: '信仰是他的全部，一旦信仰崩塌，他便一无所有' },
    affinity: { kill: 0.9, lust: 1.1, luxury: 0.7, conquer: 1.3 },
    relations: [{ to: 'kyle', kind: 'student' }, { to: 'selena', kind: 'enemy' }],
    palette: { main: '#1e3a5f', accent: '#bae6fd' }, headwear: 'hood',
  },
  {
    id: 'kyle', name: '凯尔', title: '野心二王子', epithet: '饥饿的幼狮',
    desc: '苏丹最不受宠的儿子，却拥有最锋利的野心。宠妃塞琳娜是他的情人，宰相贾法尔替他筹钱，大祭司奥利安是他的启蒙之师。',
    defaultMood: '傲慢',
    weakness: { keywords: ['王位', '篡位', '谋反', '父王', '庶出', '继承', '太子'], text: '对王位的渴望能让他做出任何事，包括出卖所有人' },
    affinity: { kill: 1.05, lust: 1.1, luxury: 1.0, conquer: 1.05 },
    relations: [{ to: 'selena', kind: 'lover' }, { to: 'orion', kind: 'mentor' }, { to: 'jafar', kind: 'ally' }],
    palette: { main: '#7f1d1d', accent: '#fca5a5' }, headwear: 'crown',
  },
  {
    id: 'layla', name: '蕾拉', title: '将军夫人', epithet: '面纱下的刀',
    desc: '巴图将军的妻子，出身没落贵族。温柔的面纱下藏着比丈夫更冷的心思；副将图兰对她敬若主母。',
    defaultMood: '警惕',
    weakness: { keywords: ['巴图', '丈夫', '家族', '孩子', '名节', '贵族', '寡妇'], text: '丈夫与早已没落的家族荣光，是她拼死守护的东西' },
    affinity: { kill: 1.0, lust: 1.15, luxury: 1.05, conquer: 0.95 },
    relations: [{ to: 'batu', kind: 'spouse' }, { to: 'turan', kind: 'ally' }],
    palette: { main: '#4c1d95', accent: '#ddd6fe' }, headwear: 'veil',
  },
  {
    id: 'turan', name: '图兰', title: '近卫副将', epithet: '沉默的獒犬',
    desc: '巴图将军从奴隶市场买回的孤儿，一生只认一个主人。寡言、忠诚、致命。',
    defaultMood: '冷漠',
    weakness: { keywords: ['巴图', '将军', '主人', '奴隶', '背叛', '恩情', '烙印'], text: '奴隶出身的烙印与对巴图的愚忠' },
    affinity: { kill: 0.9, lust: 0.9, luxury: 0.75, conquer: 1.2 },
    relations: [{ to: 'batu', kind: 'lord' }, { to: 'layla', kind: 'ally' }],
    palette: { main: '#292524', accent: '#a8a29e' }, headwear: 'cap',
  },
  {
    id: 'mihr', name: '米赫', title: '宫廷乐师', epithet: '琴弦上的耳朵',
    desc: '弹得一手好乌德琴，也卖得一手好消息。名义上受宰相贾法尔供养，实际上谁出价高就为谁唱歌。',
    defaultMood: '戏谑',
    weakness: { keywords: ['秘密', '情报', '出卖', '双面', '琴', '舌头', '密探'], text: '两面三刀的密探身份一旦曝光，他会死得很难看' },
    affinity: { kill: 1.1, lust: 1.05, luxury: 1.2, conquer: 1.0 },
    relations: [{ to: 'jafar', kind: 'master' }],
    palette: { main: '#134e4a', accent: '#99f6e4' }, headwear: 'mask',
  },
];

export const CHAR_MAP = Object.fromEntries(CHARACTERS.map((c) => [c.id, c])) as Record<CharId, Character>;
