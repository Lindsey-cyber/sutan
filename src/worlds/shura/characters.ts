import type { Character } from '../../types';

/**
 * 《修羅の宴》· 架空大名鬼柳家 · 月隐城
 * relations[].kind 表示「to 对我而言是什么人」
 */
export const SHURA_CHARACTERS: Character[] = [
  {
    id: 'asagiri', name: '朝雾', title: '侧室·朝雾御前', epithet: '冰之椿',
    desc: '大殿最宠爱的侧室，笑起来像雪中坠地的山茶。她与次男鬼柳隼人暗通款曲，与首席家老堀江主膳在奥向与表向之间斗得你死我活；住持空觉曾当众称她为「蛇」。',
    defaultMood: '傲慢',
    weakness: { keywords: ['失宠', '色衰', '尼寺', '隼人', '密通', '无子', '出家'], text: '惧怕色衰失宠、被送进尼寺；与隼人的私情是她的命门' },
    affinity: { kill: 1.0, lust: 1.2, luxury: 1.15, conquer: 0.9 },
    relations: [{ to: 'hayato', kind: 'lover' }, { to: 'shuzen', kind: 'enemy' }, { to: 'kukaku', kind: 'enemy' }],
    palette: { main: '#8a1c2b', accent: '#fecdd3' }, headwear: 'kanzashi',
  },
  {
    id: 'shuzen', name: '堀江主膳', title: '首席家老', epithet: '算盘之鬼',
    desc: '掌管鬼柳家的米仓、金山与关钱二十年，领内每一石米都要从他的算盘上过。他豢养能乐师月弥当耳目，暗中替次男隼人筹措军资以留后路，与侍大将雾岛兵卫势同水火。',
    defaultMood: '戏谑',
    weakness: { keywords: ['改易', '账簿', '金山', '米仓', '贪墨', '查账', '没收', '隐田'], text: '假账与隐田是他的命，也是他的死穴' },
    affinity: { kill: 1.0, lust: 0.8, luxury: 1.35, conquer: 1.0 },
    relations: [{ to: 'hyoe', kind: 'enemy' }, { to: 'tsukiya', kind: 'spy' }, { to: 'hayato', kind: 'ally' }, { to: 'asagiri', kind: 'enemy' }],
    palette: { main: '#5c4413', accent: '#fcd34d' }, headwear: 'eboshi',
  },
  {
    id: 'hyoe', name: '雾岛兵卫', title: '侍大将', epithet: '隻腕之鬼',
    desc: '长筱川一战被铁炮打断了左臂，却单手持枪杀退了三倍于己的敌军。妻子小夜是他唯一的柔软，足轻出身的犬丸是他从人市上赎回来的刀。',
    defaultMood: '警惕',
    weakness: { keywords: ['小夜', '妻子', '断臂', '残废', '长筱', '败仗', '军配'], text: '断臂是他不愿提的耻，妻子小夜是他唯一的软肋' },
    affinity: { kill: 0.85, lust: 0.85, luxury: 0.8, conquer: 1.25 },
    relations: [{ to: 'sayo', kind: 'spouse' }, { to: 'inumaru', kind: 'retainer' }, { to: 'shuzen', kind: 'enemy' }],
    palette: { main: '#33363c', accent: '#e7e5e4' }, headwear: 'kabuto',
  },
  {
    id: 'kukaku', name: '空觉', title: '菩提寺住持·军师僧', epithet: '未破戒的活佛',
    desc: '鬼柳家菩提寺的住持，持戒四十年、过午不食，也替大殿占卜出阵吉凶。他是次男隼人的老师，也是城中唯一敢当面骂朝雾御前是「蛇」的人。',
    defaultMood: '冷漠',
    weakness: { keywords: ['佛法', '戒律', '破戒', '修行', '地狱', '欲念', '堕落', '佛'], text: '戒律是他的全部；一旦戒体破碎，他便一无所有' },
    affinity: { kill: 0.9, lust: 1.1, luxury: 0.7, conquer: 1.3 },
    relations: [{ to: 'hayato', kind: 'student' }, { to: 'asagiri', kind: 'enemy' }],
    palette: { main: '#3b2a1a', accent: '#fde68a' }, headwear: 'zukin',
  },
  {
    id: 'hayato', name: '鬼柳隼人', title: '次男·若殿', epithet: '饿狼若殿',
    desc: '侍女所生的次男，从小被嫡兄踩在脚下长大，却长了一副最锋利的獠牙。朝雾御前是他见不得光的情人，家老主膳替他筹钱，住持空觉是他的启蒙之师。',
    defaultMood: '傲慢',
    weakness: { keywords: ['家督', '嫡男', '兄长', '谋反', '父亲', '庶出', '继承', '侍女'], text: '对家督之位的渴望能让他做出任何事，包括出卖所有人' },
    affinity: { kill: 1.05, lust: 1.1, luxury: 1.0, conquer: 1.05 },
    relations: [{ to: 'asagiri', kind: 'lover' }, { to: 'kukaku', kind: 'mentor' }, { to: 'shuzen', kind: 'ally' }],
    palette: { main: '#6b1010', accent: '#fca5a5' }, headwear: 'chonmage',
  },
  {
    id: 'sayo', name: '小夜', title: '侍大将之妻', epithet: '刀下之花',
    desc: '雾岛兵卫的正室，出身已被灭门的小豪族。白绢下是一张温顺的脸，怀里却常年藏着一柄怀剑；犬丸敬她如主母。',
    defaultMood: '警惕',
    weakness: { keywords: ['兵卫', '夫君', '娘家', '家名', '贞节', '怀剑', '孩子', '灭门'], text: '夫君与早已覆灭的娘家家名，是她拼死守护的东西' },
    affinity: { kill: 1.0, lust: 1.15, luxury: 1.05, conquer: 0.95 },
    relations: [{ to: 'hyoe', kind: 'spouse' }, { to: 'inumaru', kind: 'ally' }],
    palette: { main: '#3f2a5c', accent: '#e9d5ff' }, headwear: 'veil',
  },
  {
    id: 'inumaru', name: '犬丸', title: '旗本·近侍', epithet: '无名之刃',
    desc: '人市上用一袋糙米换来的孤儿，额上缠着从不解下的钵卷。十年来寡言少语，一生只认雾岛兵卫一个主人，刀比话快。',
    defaultMood: '冷漠',
    weakness: { keywords: ['兵卫', '主人', '人市', '贱籍', '恩情', '背主', '糙米'], text: '人市出身的贱籍与对兵卫近乎愚忠的恩情' },
    affinity: { kill: 0.9, lust: 0.9, luxury: 0.75, conquer: 1.2 },
    relations: [{ to: 'hyoe', kind: 'lord' }, { to: 'sayo', kind: 'ally' }],
    palette: { main: '#26231f', accent: '#a8a29e' }, headwear: 'hachigane',
  },
  {
    id: 'tsukiya', name: '月弥', title: '能乐师', epithet: '能面之下',
    desc: '一曲《道成寺》能让满座武士落泪，摘下能面时却没人见过他的真脸。名义上受家老主膳供养，实则出身伊贺，谁出价高就为谁舞。',
    defaultMood: '戏谑',
    weakness: { keywords: ['秘密', '情报', '出卖', '双面', '伊贺', '能面', '忍', '卖主'], text: '伊贺忍者的身份一旦败露，他会死得比能剧里还凄惨' },
    affinity: { kill: 1.1, lust: 1.05, luxury: 1.2, conquer: 1.0 },
    relations: [{ to: 'shuzen', kind: 'master' }],
    palette: { main: '#13403d', accent: '#ccfbf1' }, headwear: 'mask',
  },
];
