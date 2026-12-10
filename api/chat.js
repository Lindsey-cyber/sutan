// Vercel Edge Function：把浏览器的 LLM 请求转发到 OpenAI 兼容接口，绕开 CORS。
// Key 由玩家在浏览器中填写，经 Authorization 头透传，服务端不保存。
export const config = { runtime: 'edge' };

export async function proxyChat(request) {
  if (request.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });
  let body;
  try { body = await request.json(); } catch { return new Response('Bad JSON', { status: 400 }); }
  const { baseURL, payload } = body || {};
  if (typeof baseURL !== 'string' || !/^https:\/\//.test(baseURL)) {
    return new Response('baseURL must be https', { status: 400 });
  }
  const auth = request.headers.get('authorization');
  if (!auth) return new Response('Missing API key', { status: 401 });
  const url = baseURL.replace(/\/+$/, '') + '/chat/completions';
  const upstream = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: auth },
    body: JSON.stringify(payload),
  });
  return new Response(upstream.body, {
    status: upstream.status,
    headers: { 'content-type': upstream.headers.get('content-type') || 'application/json' },
  });
}

export default proxyChat;
