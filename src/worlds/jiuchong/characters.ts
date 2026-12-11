import type { Character } from '../../types';

/**
 * 《九重夜宴》· 架空王朝「大胤」
 * relations[].kind 表示「to 对我而言是什么人」
 */
export const JIUCHONG_CHARACTERS: Character[] = [
  {
    id: 'zhaohua', name: '沈昭华', title: '贵妃', epithet: '血海棠',
    desc: '六宫之中最得圣宠的女人，笑起来像雪里开的海棠。她与三皇子景珩暗结私情，与宰相裴敬之在前朝后宫明争暗斗，国师玄微曾当殿斥她「妖妃祸国」。',
    defaultMood: '傲慢',
    weakness: { keywords: ['失宠', '色衰', '冷宫', '景珩', '私通', '无子', '年老'], text: '惧怕色衰失宠、打入冷宫；与景珩的私情是她的命门' },
    affinity: { kill: 1.0, lust: 1.2, luxury: 1.15, conquer: 0.9 },
    relations: [{ to: 'jingheng', kind: 'lover' }, { to: 'peijing', kind: 'enemy' }, { to: 'xuanwei', kind: 'enemy' }],
    palette: { main: '#8b1e3f', accent: '#fbcfe8' }, headwear: 'phoenix',
  },
  {
    id: 'peijing', name: '裴敬之', title: '中书令·当朝宰相', epithet: '金算盘',
    desc: '执掌户部与中书省二十年，天下的银子都要从他的算盘珠子上走一遭。他豢养教坊名伶云笙作耳目，暗中给三皇子输送钱粮以留后路，与镇北大将军萧烈势同水火。',
    defaultMood: '戏谑',
    weakness: { keywords: ['抄家', '账册', '国库', '贪墨', '银库', '查账', '盐引', '御史'], text: '贪墨的账册与地窖里的银山，是他的命也是他的死穴' },
    affinity: { kill: 1.0, lust: 0.8, luxury: 1.35, conquer: 1.0 },
    relations: [{ to: 'xiaolie', kind: 'enemy' }, { to: 'yunsheng', kind: 'spy' }, { to: 'jingheng', kind: 'ally' }, { to: 'zhaohua', kind: 'enemy' }],
    palette: { main: '#6b4a12', accent: '#fcd34d' }, headwear: 'futou',
  },
  {
    id: 'xiaolie', name: '萧烈', title: '镇北大将军', epithet: '独臂铁关',
    desc: '雁门关一战折了左臂，却从此再没让胡骑越过长城一步。夫人林婉是他唯一的软处，亲卫陈戈是他从奴市上赎回来的命。',
    defaultMood: '警惕',
    weakness: { keywords: ['林婉', '夫人', '断臂', '残废', '雁门', '败仗', '兵符'], text: '断臂是他不愿提的耻，夫人林婉是他唯一的软肋' },
    affinity: { kill: 0.85, lust: 0.85, luxury: 0.8, conquer: 1.25 },
    relations: [{ to: 'linwan', kind: 'spouse' }, { to: 'chenge', kind: 'retainer' }, { to: 'peijing', kind: 'enemy' }],
    palette: { main: '#3a3f47', accent: '#e7e5e4' }, headwear: 'helmet',
  },
  {
    id: 'xuanwei', name: '玄微', title: '护国国师', epithet: '无欲真人',
    desc: '紫霄观观主，辟谷三十年、不近女色，据说能观星断国运。他是三皇子景珩的授业恩师，也是满朝唯一敢当面骂贵妃「妖妃」的人。',
    defaultMood: '冷漠',
    weakness: { keywords: ['道心', '天道', '修行', '破戒', '丹药', '欲念', '天谴', '妖言'], text: '道心是他的全部；一旦道心崩塌，他便一无所有' },
    affinity: { kill: 0.9, lust: 1.1, luxury: 0.7, conquer: 1.3 },
    relations: [{ to: 'jingheng', kind: 'student' }, { to: 'zhaohua', kind: 'enemy' }],
    palette: { main: '#1e2f55', accent: '#c7d2fe' }, headwear: 'daoguan',
  },
  {
    id: 'jingheng', name: '景珩', title: '三皇子', epithet: '饿狼皇子',
    desc: '宫女所出，从小在冷眼里长大，却长了一副最锋利的牙。贵妃沈昭华是他见不得光的情人，宰相裴敬之替他筹钱，国师玄微是他的启蒙之师。',
    defaultMood: '傲慢',
    weakness: { keywords: ['储位', '太子', '东宫', '谋逆', '父皇', '庶出', '玉玺', '宫女'], text: '对东宫之位的渴望能让他做出任何事，包括出卖所有人' },
    affinity: { kill: 1.05, lust: 1.1, luxury: 1.0, conquer: 1.05 },
    relations: [{ to: 'zhaohua', kind: 'lover' }, { to: 'xuanwei', kind: 'mentor' }, { to: 'peijing', kind: 'ally' }],
    palette: { main: '#7a1212', accent: '#fca5a5' }, headwear: 'jadecrown',
  },
  {
    id: 'linwan', name: '林婉', title: '将军夫人', epithet: '帷帽下的刀',
    desc: '萧烈的发妻，出身败落的江南林氏。帷帽垂纱下是一张温婉的脸，和一颗比夫君更冷的心；亲卫陈戈敬她如主母。',
    defaultMood: '警惕',
    weakness: { keywords: ['萧烈', '夫君', '林家', '门楣', '名节', '贞节', '孩子', '寡妇'], text: '夫君与早已败落的林氏门楣，是她拼死守护的东西' },
    affinity: { kill: 1.0, lust: 1.15, luxury: 1.05, conquer: 0.95 },
    relations: [{ to: 'xiaolie', kind: 'spouse' }, { to: 'chenge', kind: 'ally' }],
    palette: { main: '#4a2c6e', accent: '#e9d5ff' }, headwear: 'veil',
  },
  {
    id: 'chenge', name: '陈戈', title: '亲卫统领', epithet: '哑犬',
    desc: '面上刺着奴字的少年，被萧烈从奴市上用一匹马换回来。十年来寡言少语，一生只认一个主人，刀比话快。',
    defaultMood: '冷漠',
    weakness: { keywords: ['将军', '萧烈', '奴籍', '刺字', '恩情', '背主', '主人'], text: '面上的奴字与对萧烈近乎愚忠的恩情' },
    affinity: { kill: 0.9, lust: 0.9, luxury: 0.75, conquer: 1.2 },
    relations: [{ to: 'xiaolie', kind: 'lord' }, { to: 'linwan', kind: 'ally' }],
    palette: { main: '#2a2622', accent: '#a8a29e' }, headwear: 'cap',
  },
  {
    id: 'yunsheng', name: '云笙', title: '教坊名伶', epithet: '戏台上的耳朵',
    desc: '一折《长生殿》唱得满城失魂，一出戏的工夫，也够他把三位大人的秘密卖给第四位。名义上受宰相裴敬之供养，实则谁出价高，就为谁唱。',
    defaultMood: '戏谑',
    weakness: { keywords: ['秘密', '消息', '出卖', '双面', '戏班', '嗓子', '皇城司', '卖主'], text: '两面三刀的耳目身份一旦败露，他会死得比戏文里还难看' },
    affinity: { kill: 1.1, lust: 1.05, luxury: 1.2, conquer: 1.0 },
    relations: [{ to: 'peijing', kind: 'master' }],
    palette: { main: '#0f4d47', accent: '#99f6e4' }, headwear: 'mask',
  },
];
