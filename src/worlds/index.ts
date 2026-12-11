import type { WorldPack } from './types';
import { SULTAN } from './sultan';
import { JIUCHONG } from './jiuchong';
import { SHURA } from './shura';
import { installCharacters } from '../data/characters';
import { installScripts } from '../data/scripts';
import { installCards } from '../data/cards';
import { installActive } from '../data/active';

export const PACKS: WorldPack[] = [SULTAN, JIUCHONG, SHURA];
const KEY = 'sb-pack';

export function installPack(id: string) {
  const p = PACKS.find((x) => x.id === id) ?? SULTAN;
  installCharacters(p.characters);
  installScripts(p.scripts);
  installCards(p.cards);
  installActive(p);
  document.title = p.terms.gameTitle;
  return p;
}

/** 记住玩家的选择，下次直接进入 */
export const rememberPack = (id: string) => localStorage.setItem(KEY, id);

/** 已选择过的世界（首次进入为 null，展示选择门） */
export const savedPackId = () => localStorage.getItem(KEY);
