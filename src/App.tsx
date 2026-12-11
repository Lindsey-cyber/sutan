import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useState } from 'react';
import type { Card, CharId, Chronicle } from './types';
import { aliveIds, useWorld } from './store/world';
import { pickCandidates } from './engine/karma';
import { buildOutcome } from './engine/chronicle';
import { drawCard } from './data/cards';
import { loadLLM, type LLMSettings } from './engine/judge-llm';
import type { Session } from './engine/session';
import { Header } from './components/Header';
import { DrawStage } from './components/DrawStage';
import { ChooseStage } from './components/ChooseStage';
import { Banquet } from './components/Banquet';
import { BreakRitual } from './components/BreakRitual';
import { ChronicleView } from './components/ChronicleView';
import { Dawn } from './components/Dawn';
import { Codex, Ledger } from './components/Books';
import { Settings } from './components/Settings';
import { Gate } from './components/Gate';
import { MobileTabs } from './components/MobileTabs';
import { installPack, rememberPack, savedPackId } from './worlds';
import { T } from './data/active';
import { GameOver } from './components/GameOver';

type Phase = 'draw' | 'choose' | 'banquet' | 'ritual' | 'chronicle' | 'dawn' | 'over';

/** ?ritual 直达折卡仪式，方便调试手感 */
function RitualDemo() {
  const [card, setCard] = useState(() => drawCard());
  return <BreakRitual key={card.uid} card={card} onDone={() => setCard(drawCard())} />;
}

export default function App() {
  const [packId, setPackId] = useState<string | null>(savedPackId);
  if (new URLSearchParams(location.search).has('ritual')) return <RitualDemo />;
  if (!packId) {
    return <Gate onPick={(id) => { installPack(id); rememberPack(id); setPackId(id); }} />;
  }
  return <Game key={packId} onGate={() => setPackId(null)} />;
}

function Game({ onGate }: { onGate: () => void }) {
  const { world, record, reset, applyOmen, consumeOmen } = useWorld();
  const isOver = world.wrath >= 3 || aliveIds(world).length < 3;
  const [phase, setPhase] = useState<Phase>(isOver ? 'over' : 'draw');
  const [card, setCard] = useState<Card | null>(null);
  const [candidates, setCandidates] = useState<CharId[]>([]);
  const [target, setTarget] = useState<CharId | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [chron, setChron] = useState<Chronicle | null>(null);
  const [llm, setLLM] = useState<LLMSettings>(loadLLM);
  const [panel, setPanel] = useState<'codex' | 'ledger' | 'settings' | null>(null);

  const finish = useCallback((s: Session, success: boolean) => {
    const out = buildOutcome(world, s, success);
    record(out.ev, out.chron, out.status);
    setChron(out.chron);
    setPhase('chronicle');
  }, [world, record]);

  const onBanquetEnd = (s: Session, success: boolean) => {
    consumeOmen(s.target);
    setSession(s);
    if (success) setPhase('ritual');
    else finish(s, false);
  };

  const onSleep = () => {
    setCard(null); setTarget(null); setSession(null);
    if (isOver) setPhase('over');
    else setPhase(world.events.length ? 'dawn' : 'draw');
  };

  const doReset = () => {
    if (!window.confirm(`确定要重置${T.timeline}吗？所有死者将复生，所有秘闻将被焚毁。`)) return;
    reset();
    setCard(null); setTarget(null); setSession(null); setChron(null);
    setPhase('draw');
  };

  return (
    <div className="relative z-10 flex min-h-full flex-col">
      <Header world={world} onGate={onGate} llmOn={llm.enabled && !!llm.apiKey}
        onCodex={() => setPanel('codex')} onLedger={() => setPanel('ledger')} onSettings={() => setPanel('settings')} onReset={doReset} />

      <main className="flex-1 pb-16 sm:pb-0">
        <AnimatePresence mode="wait">
          <motion.div key={phase + (phase === 'draw' ? world.day : '')} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
            {phase === 'draw' && (
              <DrawStage day={world.day} card={card} onDrawn={setCard}
                onProceed={() => { setCandidates(pickCandidates(world, aliveIds(world))); setPhase('choose'); }} />
            )}
            {phase === 'choose' && card && (
              <ChooseStage world={world} card={card} candidates={candidates} onPick={(id) => { setTarget(id); setPhase('banquet'); }} />
            )}
            {phase === 'banquet' && card && target && (
              <Banquet world={world} card={card} target={target} llm={llm} onEnd={onBanquetEnd} />
            )}
            {phase === 'chronicle' && chron && (
              <ChronicleView chron={chron} onSleep={onSleep} dead={world.status[chron.target].state === 'dead'} />
            )}
            {phase === 'dawn' && (
              <Dawn world={world} onEffect={applyOmen} onDone={() => setPhase(world.wrath >= 3 ? 'over' : 'draw')} />
            )}
            {phase === 'over' && <GameOver world={world} onReset={doReset} />}
          </motion.div>
        </AnimatePresence>
      </main>

      {phase === 'ritual' && card && session && (
        <BreakRitual card={card} onDone={() => finish(session, true)} />
      )}

      <footer className="relative z-10 hidden py-3 sm:block text-center text-[11px] tracking-widest text-parchment/30">
        {T.gameTitle} · {T.tagline}
      </footer>

      <Codex world={world} open={panel === 'codex'} onClose={() => setPanel(null)} />
      <Ledger world={world} open={panel === 'ledger'} onClose={() => setPanel(null)} />
      {panel === 'settings' && <Settings open value={llm} onChange={setLLM} onReset={doReset} onClose={() => setPanel(null)} />}
      {phase !== 'ritual' && <MobileTabs onGate={onGate} onCodex={() => setPanel('codex')} onLedger={() => setPanel('ledger')} onSettings={() => setPanel('settings')} />}
    </div>
  );
}
