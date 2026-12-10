import type { CharacterScript, CharId } from '../types';
import { SCRIPTS_A } from './script-a';
import { SCRIPTS_B } from './script-b';

export const SCRIPTS: Record<CharId, CharacterScript> = { ...SCRIPTS_A, ...SCRIPTS_B };
