import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode } from 'react';
import type { CharState } from '../types';

export function Modal({ open, onClose, children, wide }: { open: boolean; onClose?: () => void; children: ReactNode; wide?: boolean }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div className={`gold-frame relative max-h-[90vh] w-full overflow-y-auto scroll-thin rounded-lg bg-obsidian-2 p-6 ${wide ? 'max-w-4xl' : 'max-w-lg'}`}
            initial={{ y: 30, scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}>
            {onClose && <button className="absolute right-3 top-2 text-2xl text-gold/70 hover:text-gold" onClick={onClose}>×</button>}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Drawer({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-40 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.aside className="gold-frame absolute right-0 top-0 h-full w-full max-w-xl overflow-y-auto scroll-thin bg-obsidian p-5"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 26, stiffness: 220 }}
            onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between border-b border-gold/30 pb-3">
              <h2 className="gold-text text-2xl font-black tracking-widest">{title}</h2>
              <button className="text-2xl text-gold/70 hover:text-gold" onClick={onClose}>×</button>
            </div>
            {children}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export const STATE_LABEL: Record<CharState, { text: string; color: string }> = {
  normal: { text: '安好', color: '#a8a29e' },
  dead: { text: '已故', color: '#71717a' },
  seduced: { text: '沉沦', color: '#c084fc' },
  broken: { text: '尊严尽碎', color: '#94a3b8' },
  ruined: { text: '为金所噬', color: '#eab308' },
};

export function Ornament({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 12" preserveAspectRatio="none" height={12}>
      <path d="M 0 6 L 80 6 M 120 6 L 200 6" stroke="#D4AF37" strokeOpacity={0.5} strokeWidth={0.8} />
      <path d="M 100 0 L 106 6 L 100 12 L 94 6 Z" fill="#D4AF37" />
      <circle cx={86} cy={6} r={1.6} fill="#D4AF37" /><circle cx={114} cy={6} r={1.6} fill="#D4AF37" />
    </svg>
  );
}
