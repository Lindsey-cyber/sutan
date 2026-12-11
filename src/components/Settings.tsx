import { useState } from 'react';
import { DEFAULT_LLM, saveLLM, type LLMSettings } from '../engine/judge-llm';
import { Modal } from './ui';
import { isMuted, setMuted } from '../audio/synth';

const PRESETS = [
  { name: 'DeepSeek', baseURL: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
  { name: 'OpenAI', baseURL: 'https://api.openai.com/v1', model: 'gpt-4o-mini' },
];

export function Settings({ open, onClose, value, onChange, onReset }: { open: boolean; onClose: () => void; value: LLMSettings; onChange: (s: LLMSettings) => void; onReset: () => void }) {
  const [muted, setM] = useState(isMuted());
  const [v, setV] = useState(value);
  const [test, setTest] = useState('');
  const set = (p: Partial<LLMSettings>) => setV((x) => ({ ...x, ...p }));
  const save = () => { saveLLM(v); onChange(v); onClose(); };

  const ping = async () => {
    setTest('连接中……');
    const payload = { model: v.model, messages: [{ role: 'user', content: '只回复两个字：遵旨' }], max_tokens: 10 };
    try {
      const res = v.useProxy
        ? await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${v.apiKey}` }, body: JSON.stringify({ baseURL: v.baseURL, payload }) })
        : await fetch(v.baseURL.replace(/\/+$/, '') + '/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${v.apiKey}` }, body: JSON.stringify(payload) });
      const j = await res.json().catch(() => ({}));
      setTest(res.ok ? `成功：${j.choices?.[0]?.message?.content ?? 'OK'}` : `失败：HTTP ${res.status} ${JSON.stringify(j).slice(0, 120)}`);
    } catch (e) { setTest(`失败：${(e as Error).message}`); }
  };

  const field = 'w-full rounded border border-gold/30 bg-black/60 px-3 py-2 text-sm outline-none focus:border-gold';
  return (
    <Modal open={open} onClose={onClose}>
      <h2 className="gold-text mb-1 text-xl font-black tracking-widest">裁判设置</h2>
      <p className="mb-4 text-xs text-parchment/50">不填 Key 也能完整游玩（本地智能裁判）。启用 LLM 后，自由输入的话术交给大模型评判与扮演；预设选项仍走本地剧本。</p>
      <label className="mb-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={v.enabled} onChange={(e) => set({ enabled: e.target.checked })} /> 启用 LLM 裁判（OpenAI 兼容接口）</label>
      <div className="mb-3 flex gap-2">{PRESETS.map((p) => <button key={p.name} className="rounded border border-gold/30 px-2 py-1 text-xs hover:bg-gold/10" onClick={() => set({ baseURL: p.baseURL, model: p.model })}>{p.name}</button>)}</div>
      <div className="space-y-2">
        <label className="block text-xs text-parchment/60">Base URL<input className={field} value={v.baseURL} onChange={(e) => set({ baseURL: e.target.value })} placeholder={DEFAULT_LLM.baseURL} /></label>
        <label className="block text-xs text-parchment/60">API Key<input className={field} type="password" value={v.apiKey} onChange={(e) => set({ apiKey: e.target.value })} placeholder="sk-..." /></label>
        <label className="block text-xs text-parchment/60">Model<input className={field} value={v.model} onChange={(e) => set({ model: e.target.value })} /></label>
        <label className="flex items-center gap-2 text-xs text-parchment/70"><input type="checkbox" checked={v.useProxy} onChange={(e) => set({ useProxy: e.target.checked })} /> 经由站点 /api/chat 代理转发（解决浏览器跨域；本地 dev 与 Vercel 均可用）</label>
      </div>
      <p className="mt-3 text-[11px] text-parchment/40">Key 仅保存在你浏览器的 localStorage；代理只做透传，不落盘。</p>
      <div className="mt-4 flex items-center gap-2">
        <button className="rounded border border-gold/40 px-3 py-1.5 text-sm hover:bg-gold/10" onClick={ping} disabled={!v.apiKey}>测试连接</button>
        <span className="flex-1 truncate text-xs text-parchment/60">{test}</span>
        <button className="btn-gold rounded px-5 py-1.5 text-sm" onClick={save}>保存</button>
      </div>
      <div className="mt-5 flex gap-2 border-t border-gold/20 pt-4 sm:hidden">
        <button className="flex-1 rounded border border-gold/40 py-2 text-sm" onClick={() => { setMuted(!muted); setM(!muted); }}>{muted ? '开启音效' : '关闭音效'}</button>
        <button className="flex-1 rounded border border-red-800 py-2 text-sm text-red-300" onClick={() => { onClose(); onReset(); }}>重置时间线</button>
      </div>
    </Modal>
  );
}
