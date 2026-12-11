import { T } from '../data/active';
import { sfx } from '../audio/synth';

const ICONS = {
  gate: <path d="M4 20V10l8-6 8 6v10M9 20v-6h6v6" />,
  codex: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M12 7l2 4-2 4-2-4z" /></>,
  ledger: <><path d="M6 3h10l3 3v15H6z" /><path d="M9 9h7M9 13h7M9 17h4" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" /></>,
};

/** 手机底部标签栏（借鉴移动端阅读类产品的底部导航） */
export function MobileTabs({ onGate, onCodex, onLedger, onSettings }: { onGate: () => void; onCodex: () => void; onLedger: () => void; onSettings: () => void }) {
  const items: [keyof typeof ICONS, string, () => void][] = [
    ['gate', '换故事', onGate], ['codex', T.codex, onCodex], ['ledger', T.ledger, onLedger], ['settings', '设置', onSettings],
  ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t border-gold/25 bg-obsidian/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden">
      {items.map(([k, label, fn]) => (
        <button key={k} className="flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] text-parchment/70 active:text-gold" onClick={() => { sfx.click(); fn(); }}>
          <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">{ICONS[k]}</svg>
          {label}
        </button>
      ))}
    </nav>
  );
}
