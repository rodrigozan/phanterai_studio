// Publica agora no @phanteraicreative pela API do Phantertools. Uso: publicar.mjs <pasta do post>.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = resolve(process.argv[2] ?? '') + '/';
if (!process.argv[2]) throw new Error('uso: publicar.mjs <pasta do post>');
// Comprovante versionado na própria pasta do post. out/ fica só como fallback de posts antigos.
const prova = `${dir}publicacao.json`;
const out = fileURLToPath(new URL('../../../out/phanterai/posts/', import.meta.url)) + basename(dir);
const provaAntiga = `${out}/publicacao.json`;
const png = existsSync(`${out}/post.png`) ? `${out}/post.png` : `${dir}post.png`;
const KEY_FILE = ['/root/.config/phantertools/operator.key', `${process.env.HOME}/.config/phantertools/operator.key`, '/var/lib/openbot/.config/phantertools/operator.key'].find((p) => existsSync(p));
const KEY = (process.env.PHANTERTOOLS_KEY ?? (KEY_FILE ? readFileSync(KEY_FILE, 'utf8') : '')).trim();
if (!KEY) throw new Error('sem chave do Phantertools: PHANTERTOOLS_KEY ou ~/.config/phantertools/operator.key');
const BASE = 'http://127.0.0.1:3930/api';
async function api(path, init = {}) {
  const r = await fetch(BASE + path, { ...init, headers: { ...(init.headers || {}), Authorization: `Bearer ${KEY}` } });
  const body = await r.json();
  if (!r.ok) throw new Error(`${path} ${r.status} ${JSON.stringify(body)}`);
  return body;
}
if (existsSync(prova)) throw new Error('já enviado: ver publicacao.json');
if (existsSync(provaAntiga)) throw new Error('já enviado: ver out/publicacao.json');
const account = (await api('/instagram/accounts')).find((a) => a.username === 'phanteraicreative');
if (account?.status !== 'connected') throw new Error('conta phanteraicreative não conectada');
const fd = new FormData();
fd.append('files', new Blob([readFileSync(png)], { type: 'image/png' }), `${basename(dir)}.png`);
const [media] = await api('/media', { method: 'POST', body: fd });
for (let i = 0; ; i++) {
  const list = await api('/media?limit=50');
  const m = (Array.isArray(list) ? list : list.items).find((x) => x.id === media.id);
  if (['done', 'not_needed'].includes(m?.conversionStatus)) break;
  if (m?.conversionStatus === 'failed' || i > 40) throw new Error('conversão: ' + m?.conversionStatus);
  await new Promise((r) => setTimeout(r, 3000));
}
const post = await api('/posts', {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ accountId: account.id, destination: 'instagram', type: 'post', mediaIds: [media.id], caption: readFileSync(`${dir}legenda.md`, 'utf8').trim(), publishNow: true }),
});
writeFileSync(prova, JSON.stringify({ postId: post.id, mediaId: media.id }));
for (let i = 0; i < 60; i++) {
  await new Promise((r) => setTimeout(r, 5000));
  const g = await api('/posts/' + post.id);
  if (['published', 'failed', 'cancelled'].includes(g.status)) {
    const { caption, ...rest } = g;
    writeFileSync(prova, JSON.stringify(rest, null, 2));
    console.log(JSON.stringify(rest));
    process.exit(g.status === 'published' ? 0 : 1);
  }
}
console.log('ainda publicando', post.id);
