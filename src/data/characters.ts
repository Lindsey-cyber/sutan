import type { Character } from '../types';

/** 当前世界的角色表：ESM 实时绑定，由 installPack 切换 */
export let CHARACTERS: Character[] = [];
export let CHAR_MAP: Record<string, Character> = {};

export function installCharacters(list: Character[]) {
  CHARACTERS = list;
  CHAR_MAP = Object.fromEntries(list.map((c) => [c.id, c]));
}
