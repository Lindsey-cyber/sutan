import { motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Card } from '../types';
import { CARD_META } from '../data/cards';
import { SultanCard } from '../art/SultanCard';
import { sfx } from '../audio/synth';

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

interface Pt { x: number; y: number }

/** 生成一条贯穿卡面的锯齿裂缝（百分比坐标） */
function makeFissure(): Pt[] {
  const pts: Pt[] = [];
  const n = 13;
  for (let i = 0; i <= n; i++) {
    const y = (i / n) * 100;
    const x = i === 0 || i === n ? 50 + rnd(-4, 4) : 50 + (i % 2 ? 1 : -1) * rnd(2, 8);
    pts.push({ x, y });
  }
  return pts;
}

function makeBranches(f: Pt[]) {
  return Array.from({ length: 12 }).map((_, i) => {
    const base = f[1 + Math.floor(Math.random() * (f.length - 2))];
    const dir = Math.random() < 0.5 ? -1 : 1;
    const pts: Pt[] = [base];
    let { x, y } = base;
    for (let k = 0; k < 3; k++) {
      x += dir * rnd(5, 14);
      y += rnd(-9, 9);
      pts.push({ x, y });
    }
    return { pts, at: 0.12 + i * 0.065 };
  });
}

const toPoly = (pts: Pt[]) => pts.map((p) => `${p.x},${p.y}`).join(' ');

export function BreakRitual({ card, onDone }: { card: Card; onDone: () => void }) {
  const meta = CARD_META[card.type];
  const W = Math.min(320, window.innerWidth * 0.68);
  const H = (W * 400) / 240;
  const fissure = useMemo(makeFissure, []);
  const branches = useMemo(() => makeBranches(fissure), [fissure]);

  const [charge, setCharge] = useState(0);
  const [broken, setBroken] = useState(false);
  const [trail, setTrail] = useState<Pt[]>([]);

  const chargeRef = useRef(0);
  const holding = useRef(false);
  const lastPt = useRef<Pt | null>(null);
  const moveBoost = useRef(0);
  const shakeRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const humRef = useRef<ReturnType<typeof sfx.hum> | null>(null);
  const lastVibe = useRef(0);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  // 主循环：蓄力、衰减、震屏、音效
  useEffect(() => {
    let raf = 0;
    let prev = performance.now();
    humRef.current = sfx.hum();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      let c = chargeRef.current;
      if (holding.current) c += dt * 0.4;
      else c -= dt * 0.1;
      c += moveBoost.current;
      const moving = moveBoost.current > 0;
      moveBoost.current = 0;
      c = Math.max(0, Math.min(1, c));
      chargeRef.current = c;
      setCharge(c);

      humRef.current?.set(holding.current || moving ? c : c * 0.4);
      if ((holding.current || moving) && Math.random() < 0.12 + c * 0.5) sfx.crackle(c);
      if ((holding.current || moving) && c > 0.45 && now - lastVibe.current > 260) {
        navigator.vibrate?.(Math.round(10 + c * 30));
        lastVibe.current = now;
      }

      const amp = c * c * 9;
      if (shakeRef.current) {
        shakeRef.current.style.transform = amp > 0.2
          ? `translate(${rnd(-amp, amp)}px, ${rnd(-amp, amp)}px) rotate(${rnd(-amp, amp) * 0.12}deg)`
          : '';
      }

      if (c >= 1) {
        holding.current = false;
        humRef.current?.stop();
        humRef.current = null;
        if (shakeRef.current) shakeRef.current.style.transform = '';
        setBroken(true);
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      humRef.current?.stop();
      humRef.current = null;
    };
  }, []);

  // 折断瞬间：音效、震动、灰烬粒子
  useEffect(() => {
    if (!broken) return;
    sfx.snap();
    navigator.vibrate?.([80, 40, 160]);
    const cv = canvasRef.current;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!cv || !rect) return;
    const dpr = window.devicePixelRatio || 1;
    cv.width = window.innerWidth * dpr;
    cv.height = window.innerHeight * dpr;
    const ctx = cv.getContext('2d')!;
    ctx.scale(dpr, dpr);
    type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; r: number; ember: boolean };
    const ps: P[] = [];
    const spawn = (n: number) => {
      for (let i = 0; i < n; i++) {
        const seg = Math.floor(Math.random() * (fissure.length - 1));
        const t = Math.random();
        const a = fissure[seg], b = fissure[seg + 1];
        const x = rect.left + ((a.x + (b.x - a.x) * t) / 100) * rect.width;
        const y = rect.top + ((a.y + (b.y - a.y) * t) / 100) * rect.height;
        const ember = Math.random() < 0.6;
        ps.push({
          x: x + rnd(-rect.width * 0.35, rect.width * 0.35) * (ember ? 0.3 : 1), y,
          vx: rnd(-3.2, 3.2), vy: rnd(-5, -0.5),
          life: 0, max: rnd(50, 140), r: ember ? rnd(1, 2.8) : rnd(1.5, 4), ember,
        });
      }
    };
    spawn(260);
    let raf = 0;
    let frame = 0;
    const loop = () => {
      frame++;
      if (frame < 70 && frame % 3 === 0) spawn(18);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.globalCompositeOperation = 'lighter';
      for (const p of ps) {
        p.life++;
        p.x += p.vx + Math.sin((p.life + p.y) * 0.05) * 0.4;
        p.y += p.vy;
        p.vy -= 0.025;
        p.vx *= 0.985;
        const k = 1 - p.life / p.max;
        if (k <= 0) continue;
        if (p.ember) {
          const hot = Math.max(0, k);
          ctx.fillStyle = `rgba(255, ${Math.round(120 + 120 * hot)}, ${Math.round(40 * hot)}, ${k})`;
          ctx.shadowColor = '#ff7a18';
          ctx.shadowBlur = 8;
        } else {
          ctx.fillStyle = `rgba(110, 100, 95, ${k * 0.8})`;
          ctx.shadowBlur = 0;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (0.5 + k * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
      if (frame < 200) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const t = setTimeout(() => doneRef.current(), 2900);
    return () => { cancelAnimationFrame(raf); clearTimeout(t); };
  }, [broken, fissure]);

  const local = (e: React.PointerEvent): Pt => {
    const r = cardRef.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  };

  const onDown = (e: React.PointerEvent) => {
    if (broken) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    holding.current = true;
    lastPt.current = local(e);
    setTrail([lastPt.current]);
    sfx.crackle(0.6);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!holding.current || broken) return;
    const p = local(e);
    const lp = lastPt.current;
    if (lp) {
      const d = Math.hypot(p.x - lp.x, p.y - lp.y);
      moveBoost.current += d / 260; // 划过卡面约 2~3 次即可折断
    }
    lastPt.current = p;
    setTrail((t) => [...t.slice(-30), p]);
  };
  const onUp = () => {
    holding.current = false;
    lastPt.current = null;
  };

  const leftClip = `polygon(0% 0%, ${fissure.map((p) => `${p.x}% ${p.y}%`).join(', ')}, 0% 100%)`;
  const rightClip = `polygon(100% 0%, ${fissure.map((p) => `${p.x}% ${p.y}%`).join(', ')}, 100% 100%)`;
  const glowPx = 20 + charge * 60;

  const crackOverlay = (
    <svg className="pointer-events-none absolute inset-0" viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%"
      style={{ filter: `drop-shadow(0 0 ${3 + charge * 8}px ${meta.glow}) drop-shadow(0 0 2px #fff)` }}>
      <polyline points={toPoly(fissure)} fill="none" stroke={meta.glow} strokeWidth={4 + charge * 4} vectorEffect="non-scaling-stroke"
        pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - charge} opacity={0.55} />
      <polyline points={toPoly(fissure)} fill="none" stroke="#fffbe8" strokeWidth={1.4 + charge * 1.6} vectorEffect="non-scaling-stroke"
        pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - charge} />
      {branches.map((b, i) => {
        const k = Math.max(0, Math.min(1, (charge - b.at) / 0.12));
        return k > 0 ? (
          <polyline key={i} points={toPoly(b.pts)} fill="none" stroke="#ffe9a8" strokeWidth={1.1} vectorEffect="non-scaling-stroke"
            pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} opacity={0.9} />
        ) : null;
      })}
      {trail.length > 1 && (
        <polyline points={toPoly(trail)} fill="none" stroke="#fff" strokeWidth={2} vectorEffect="non-scaling-stroke" opacity={0.75} strokeLinecap="round" />
      )}
    </svg>
  );

  return (
    <div className="fixed inset-0 z-40 flex flex-col items-center justify-center overflow-hidden bg-black/90 select-none" style={{ touchAction: 'none' }}>
      <motion.div className="absolute inset-0" style={{ background: `radial-gradient(circle at 50% 50%, ${meta.glow}${Math.round(10 + charge * 50).toString(16).padStart(2, '0')}, transparent 60%)` }} />
      <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-50 h-full w-full" />

      <motion.p className="relative z-10 mb-6 text-center text-lg tracking-[0.4em] text-gold"
        initial={{ opacity: 0, y: -10 }} animate={{ opacity: broken ? 0 : 1, y: 0 }}>
        折 卡 仪 式
      </motion.p>

      <div ref={shakeRef} className="relative z-10">
        <div ref={cardRef} className="relative" style={{ width: W, height: H }}>
          {!broken ? (
            <motion.div
              className="relative h-full w-full cursor-crosshair"
              initial={{ scale: 0.4, rotate: -8, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 120, damping: 12 }}
              style={{ filter: `brightness(${1 + charge * 0.7}) saturate(${1 + charge}) drop-shadow(0 0 ${glowPx}px ${meta.glow})` }}
              onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onPointerLeave={onUp}
            >
              <SultanCard card={card} width={W} />
              {crackOverlay}
            </motion.div>
          ) : (
            <>
              {[{ clip: leftClip, dir: -1 }, { clip: rightClip, dir: 1 }].map(({ clip, dir }) => (
                <motion.div key={dir} className="absolute inset-0" style={{ clipPath: clip, WebkitClipPath: clip }}
                  initial={{ x: 0, y: 0, rotate: 0, opacity: 1, filter: 'brightness(2) sepia(0)' }}
                  animate={{
                    x: dir * W * 1.1, y: [0, -30, H * 0.5], rotate: dir * 38, opacity: [1, 1, 0.8, 0],
                    filter: ['brightness(2.2) sepia(0)', 'brightness(1.1) sepia(0.6)', 'brightness(0.4) sepia(1) grayscale(0.6)', 'brightness(0.1) grayscale(1)'],
                  }}
                  transition={{ duration: 2.1, ease: [0.2, 0.7, 0.3, 1] }}>
                  <SultanCard card={card} width={W} />
                  <svg className="pointer-events-none absolute inset-0" viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%">
                    <polyline points={toPoly(fissure)} fill="none" stroke="#ff8a1e" strokeWidth={6} vectorEffect="non-scaling-stroke" />
                  </svg>
                </motion.div>
              ))}
              <motion.div className="pointer-events-none fixed inset-0 bg-white" initial={{ opacity: 0.95 }} animate={{ opacity: 0 }} transition={{ duration: 0.5 }} />
            </>
          )}
        </div>
      </div>

      <div className="relative z-10 mt-8 flex w-72 flex-col items-center gap-2">
        {!broken ? (
          <>
            <div className="h-1.5 w-full overflow-hidden rounded bg-white/10">
              <div className="h-full" style={{ width: `${charge * 100}%`, background: `linear-gradient(90deg, ${meta.frame}, #fff3c4)`, boxShadow: `0 0 12px ${meta.glow}` }} />
            </div>
            <p className="text-center text-sm text-parchment/70">
              {charge < 0.05 ? '按住卡牌蓄力掰断，或用力划过卡面切割' : charge < 0.6 ? '裂痕正在蔓延……别松手' : '就快了——折断它！'}
            </p>
          </>
        ) : (
          <motion.p className="gold-text text-2xl font-black tracking-[0.5em]" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 }}>
            密旨已成灰
          </motion.p>
        )}
      </div>
    </div>
  );
}
