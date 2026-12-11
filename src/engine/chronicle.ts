import type { CharStatus, Chronicle, World, WorldEvent } from '../types';
import { T } from '../data/active';
import { CHAR_MAP } from '../data/characters';
import { CARD_META, RANK_META } from '../data/cards';
import { SCRIPTS } from '../data/scripts';
import { relatedTo, REL_LABEL } from './karma';
import type { Session } from './session';

export function buildOutcome(world: World, s: Session, success: boolean) {
  const ch = CHAR_MAP[s.target];
  const meta = CARD_META[s.card.type];
  const script = SCRIPTS[s.target];
  const method = s.heretic?.tag ?? '正道';
  const killed = success && (s.card.type === 'kill' || !!s.heretic?.kills);
  const related = relatedTo(s.target).filter((r) => world.status[r.id].state !== 'dead');

  const ev: WorldEvent = {
    day: world.day, card: s.card.type, rank: s.card.rank, target: s.target, success, method, killed,
  };

  let text: string;
  const consequences: string[] = [];
  let status: CharStatus | null = null;

  if (success) {
    text = script.endings[s.card.type].replace(/\{method\}/g, method === '正道' ? '堂皇正道' : `邪道「${method}」`);
    if (killed && s.card.type !== 'kill') text += `\n\n${ch.name}没能看见第二天的日出。`;
    if (killed) {
      status = { state: 'dead', day: world.day, cause: `${meta.name}卡·${method}` };
      consequences.push(`☠ ${ch.name}之名被朱笔勾去，载入《${T.ledger}》。`);
      related.forEach((r) => {
        const lbl = REL_LABEL[r.kind];
        if (r.kind === 'enemy') consequences.push(`${CHAR_MAP[r.id].name}失去了政敌，暗自举杯，也开始畏惧你。`);
        else consequences.push(`${CHAR_MAP[r.id].name}失去了${lbl}，将永远记住这一夜的血。`);
      });
    } else {
      const map = { lust: 'seduced', conquer: 'broken', luxury: 'ruined', kill: 'dead' } as const;
      status = { state: map[s.card.type], day: world.day, cause: `${meta.name}卡·${method}` };
      const label = { lust: '沉沦', conquer: '尊严尽碎', luxury: '为金所噬', kill: '' }[s.card.type];
      consequences.push(`${ch.name}从此「${label}」，此事已被史官记下。`);
      related.filter((r) => ['spouse', 'lover', 'lord'].includes(r.kind)).forEach((r) => {
        consequences.push(`${CHAR_MAP[r.id].name}（${ch.name}的${REL_LABEL[r.kind]}）听闻了风声。`);
      });
    }
    if (s.heretic) consequences.push(`✦ 邪道成就：「${s.heretic.tag}」`);
  } else {
    text = script.wrath;
    consequences.push(T.wrathMark(world.wrath + 1));
    consequences.push(`${ch.name}知道了你今夜的图谋，往后更难对付。`);
  }

  const chron: Chronicle = {
    day: world.day, card: s.card, target: s.target, success, method,
    title: success ? `第${world.day}夜 · ${meta.name}·${s.card.title}` : `第${world.day}夜 · ${T.wrath}`,
    text, consequences,
  };
  return { ev, chron, status, rank: RANK_META[s.card.rank].name };
}
