// 零外部文件的 Web Audio 合成音效
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = localStorage.getItem('sb-muted') === '1';

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.8;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp).connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return { ctx: ctx!, out: master! };
}

export const isMuted = () => muted;
export function setMuted(m: boolean) {
  muted = m;
  localStorage.setItem('sb-muted', m ? '1' : '0');
  if (master) master.gain.value = m ? 0 : 0.8;
}

function noiseBuffer(c: AudioContext, seconds: number, color: 'white' | 'brown' = 'white') {
  const len = Math.floor(c.sampleRate * seconds);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (color === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
  }
  return buf;
}

function noise(opts: { dur: number; type: BiquadFilterType; freq: number; freqEnd?: number; q?: number; gain: number; attack?: number; color?: 'white' | 'brown'; when?: number }) {
  const { ctx: c, out } = ac();
  const t = c.currentTime + (opts.when ?? 0);
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, opts.dur + 0.05, opts.color);
  const f = c.createBiquadFilter();
  f.type = opts.type; f.Q.value = opts.q ?? 1;
  f.frequency.setValueAtTime(opts.freq, t);
  if (opts.freqEnd) f.frequency.exponentialRampToValueAtTime(opts.freqEnd, t + opts.dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(opts.gain, t + (opts.attack ?? 0.005));
  g.gain.exponentialRampToValueAtTime(0.0001, t + opts.dur);
  src.connect(f).connect(g).connect(out);
  src.start(t); src.stop(t + opts.dur + 0.05);
}

function tone(opts: { freq: number; freqEnd?: number; dur: number; gain: number; type?: OscillatorType; when?: number; attack?: number }) {
  const { ctx: c, out } = ac();
  const t = c.currentTime + (opts.when ?? 0);
  const o = c.createOscillator();
  o.type = opts.type ?? 'sine';
  o.frequency.setValueAtTime(opts.freq, t);
  if (opts.freqEnd) o.frequency.exponentialRampToValueAtTime(opts.freqEnd, t + opts.dur);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(opts.gain, t + (opts.attack ?? 0.008));
  g.gain.exponentialRampToValueAtTime(0.0001, t + opts.dur);
  o.connect(g).connect(out);
  o.start(t); o.stop(t + opts.dur + 0.05);
}

export const sfx = {
  /** 纸张摩擦 / 抽卡 */
  draw() {
    noise({ dur: 0.35, type: 'bandpass', freq: 1800, freqEnd: 4200, q: 0.8, gain: 0.35, attack: 0.04 });
    noise({ dur: 0.25, type: 'bandpass', freq: 3000, freqEnd: 1400, q: 1.2, gain: 0.25, when: 0.18, attack: 0.03 });
    tone({ freq: 220, freqEnd: 440, dur: 0.6, gain: 0.08, type: 'triangle', when: 0.3 });
    tone({ freq: 330, freqEnd: 660, dur: 0.8, gain: 0.06, type: 'sine', when: 0.38 });
  },
  /** 卡牌翻开时的金属余韵 */
  reveal() {
    [523, 659, 784, 1046].forEach((f, i) => tone({ freq: f, dur: 1.6, gain: 0.05, type: 'sine', when: i * 0.06 }));
    tone({ freq: 65, freqEnd: 45, dur: 0.9, gain: 0.35 });
  },
  click() { noise({ dur: 0.05, type: 'highpass', freq: 2500, gain: 0.15 }); },
  /** 对话推进的低沉鼓点 */
  drum(strength = 1) {
    tone({ freq: 110, freqEnd: 42, dur: 0.45, gain: 0.55 * strength });
    noise({ dur: 0.12, type: 'lowpass', freq: 900, gain: 0.18 * strength });
    tone({ freq: 90, freqEnd: 40, dur: 0.35, gain: 0.3 * strength, when: 0.16 });
  },
  /** 失分 / 反噬 */
  sting() {
    tone({ freq: 233, dur: 0.9, gain: 0.08, type: 'sawtooth' });
    tone({ freq: 247, dur: 0.9, gain: 0.08, type: 'sawtooth' });
    tone({ freq: 58, freqEnd: 38, dur: 0.8, gain: 0.3 });
  },
  /** 蓄力时的细碎裂响 */
  crackle(intensity: number) {
    noise({ dur: 0.04 + Math.random() * 0.04, type: 'highpass', freq: 1800 + Math.random() * 3000, gain: 0.08 + 0.25 * intensity });
    if (Math.random() < intensity) tone({ freq: 60 + Math.random() * 40, freqEnd: 35, dur: 0.12, gain: 0.15 * intensity });
  },
  /** 持续嗡鸣，返回更新/停止函数 */
  hum() {
    const { ctx: c, out } = ac();
    const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 48;
    const o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = 96;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 200;
    const g = c.createGain(); g.gain.value = 0.0001;
    o.connect(f); o2.connect(f); f.connect(g).connect(out);
    o.start(); o2.start();
    return {
      set(p: number) {
        const t = c.currentTime;
        g.gain.setTargetAtTime(0.02 + p * 0.22, t, 0.05);
        o.frequency.setTargetAtTime(48 + p * 70, t, 0.05);
        o2.frequency.setTargetAtTime(96 + p * 160, t, 0.05);
        f.frequency.setTargetAtTime(200 + p * 1600, t, 0.05);
      },
      stop() {
        const t = c.currentTime;
        g.gain.setTargetAtTime(0.0001, t, 0.04);
        o.stop(t + 0.3); o2.stop(t + 0.3);
      },
    };
  },
  /** 折断：清脆断裂 + 低频冲击 + 火焰燃烧 */
  snap() {
    noise({ dur: 0.18, type: 'highpass', freq: 3500, gain: 0.9, attack: 0.001 });
    noise({ dur: 0.35, type: 'bandpass', freq: 1400, freqEnd: 400, q: 2, gain: 0.6, attack: 0.001 });
    tone({ freq: 1800, freqEnd: 300, dur: 0.15, gain: 0.25, type: 'square', attack: 0.001 });
    tone({ freq: 70, freqEnd: 28, dur: 1.1, gain: 0.9, attack: 0.002 });
    tone({ freq: 42, freqEnd: 24, dur: 1.4, gain: 0.6, attack: 0.002, when: 0.02 });
    for (let i = 0; i < 9; i++) noise({ dur: 0.03, type: 'highpass', freq: 2000 + Math.random() * 4000, gain: 0.2 + Math.random() * 0.3, when: 0.05 + Math.random() * 0.4 });
    // 火焰
    noise({ dur: 2.6, type: 'lowpass', freq: 700, freqEnd: 200, gain: 0.35, attack: 0.25, color: 'brown', when: 0.15 });
    noise({ dur: 2.2, type: 'bandpass', freq: 500, q: 0.6, gain: 0.12, attack: 0.3, when: 0.2 });
    for (let i = 0; i < 22; i++) noise({ dur: 0.02, type: 'highpass', freq: 1500 + Math.random() * 2500, gain: 0.05 + Math.random() * 0.12, when: 0.3 + Math.random() * 2.2 });
  },
  /** 苏丹的怒火 */
  wrath() {
    [55, 58.3, 82.4].forEach((f) => tone({ freq: f, dur: 3, gain: 0.25, type: 'sawtooth', attack: 0.4 }));
    tone({ freq: 40, freqEnd: 25, dur: 2.5, gain: 0.8, attack: 0.01 });
    noise({ dur: 2.5, type: 'lowpass', freq: 300, gain: 0.3, color: 'brown', attack: 0.3 });
  },
  /** 入睡 */
  sleep() {
    [392, 330, 262, 196].forEach((f, i) => tone({ freq: f, dur: 1.8, gain: 0.05, type: 'triangle', when: i * 0.25 }));
  },
};
