import type { Card, CharId, DialogueLine, Mood, StrategyOption } from '../types';
import type { Karma } from './karma';

export type Tier = 'miss' | 'hit' | 'crit' | 'backfire';

export interface Session {
  card: Card;
  target: CharId;
  karma: Karma;
  progress: number;
  roundsLeft: number;
  roundsTotal: number;
  usedOptions: string[];
  offered: StrategyOption[];
  heretic?: { tag: string; kills: boolean };
  log: DialogueLine[];
  mood: Mood;
}

export interface JudgeResult {
  reply: string;
  delta: number;
  mood: Mood;
  tier: Tier;
  heretic?: { tag: string; kills: boolean };
  source: 'local' | 'llm';
}
