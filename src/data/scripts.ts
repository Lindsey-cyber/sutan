import type { CharacterScript } from '../types';

/** 当前世界的剧本：ESM 实时绑定，由 installPack 切换 */
export let SCRIPTS: Record<string, CharacterScript> = {};

export function installScripts(s: Record<string, CharacterScript>) {
  SCRIPTS = s;
}
