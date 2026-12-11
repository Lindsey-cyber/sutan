import type { Terms, WorldPack } from '../worlds/types';

/** 当前世界包与用语：ESM 实时绑定 */
export let PACK: WorldPack;
export let T: Terms;

export function installActive(p: WorldPack) {
  PACK = p;
  T = p.terms;
}
