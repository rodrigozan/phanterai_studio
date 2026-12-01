#!/usr/bin/env node
/**
 * long-clipe-canal.mjs - grava um clipe CURTO e MUDO de um vídeo público do YouTube, para citar um canal em um vídeo nosso.
 *
 *   node scripts/long-clipe-canal.mjs <videoId> <inicioSeg> <duracaoSeg> <saida.mp4> [--credito "Nome do canal"]
 *   ex.: node scripts/long-clipe-canal.mjs lnwq_q4bGn4 95 4 public/aprendayoutube/episodes/long-videos/<slug>/clipes/make-money-matt.mp4
 *
 * Como funciona: abre o player incorporado oficial (youtube-nocookie.com/embed), mudo e sem controles, grava a tela do navegador
 * (Playwright) durante a duração pedida e corta com ffmpeg. NÃO baixa o arquivo do vídeo e NÃO captura áudio: o vídeo sai
 * sem trilha de som (-an). Nenhum som do canal entra no nosso vídeo.
 *
 * Regras de uso (Rod, 01/12/2026): 2 a 5 s por clipe, sempre sem som, só quando a fala cita o canal ou o vídeo, com o nome
 * do canal escrito na tela (cena) e o link do vídeo na descrição. Sem trecho que mostre o criador falando por mais de 5 s.
 * Se o vídeo bloquear a incorporação (erro 101/150/153) ou o YouTube pedir confirmação anti-bot (o que acontece a partir do
 * servidor do OpenBot, testado em 01/12/2026), o script FALHA e NÃO tenta contornar (sem cookies, proxy ou disfarce). Nesse caso use
 * o modo "pagina" abaixo ou um clipe que o Rod mandar.
 *
 * MODO PÁGINA (funciona no servidor): grava N segundos de uma PÁGINA PÚBLICA rolando devagar (ex.: a aba Vídeos de um canal,
 * a página de um nicho do vidIQ), sem som:
 *   node scripts/long-clipe-canal.mjs pagina <url> <duracaoSeg> <saida.mp4> [--rolar 900]
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const HOME = os.homedir();
const { chromium } = require(path.join(HOME, "pw-tools/node_modules/playwright-core"));
const CHROME = process.env.CHROME_BIN || path.join(HOME, ".cache/ms-playwright/chromium-1248/chrome-linux64/chrome");

const MODO_PAGINA = process.argv[2] === "pagina";
if (MODO_PAGINA) {
  const [, urlPag, durP, saidaP] = process.argv.slice(2);
  const iR = process.argv.indexOf("--rolar");
  const rolar = iR > 0 ? +process.argv[iR + 1] : 900;
  if (!/^https:\/\//.test(urlPag || "") || !(+durP > 0 && +durP <= 12) || !saidaP) {
    console.error("uso: long-clipe-canal.mjs pagina <https://url> <duracaoSeg até 12> <saida.mp4> [--rolar px]"); process.exit(2);
  }
  const tmpP = fs.mkdtempSync(path.join(os.tmpdir(), "pagina-"));
  fs.mkdirSync(path.dirname(path.resolve(saidaP)), { recursive: true });
  const br = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
  const cx = await br.newContext({ viewport: { width: 1920, height: 1080 }, recordVideo: { dir: tmpP, size: { width: 1920, height: 1080 } }, locale: "en-US" });
  const pg = await cx.newPage();
  const ini = Date.now();
  await pg.goto(urlPag, { waitUntil: "domcontentloaded", timeout: 30000 });
  await pg.waitForTimeout(3500);
  const aberto = (Date.now() - ini) / 1000;
  const txt = await pg.evaluate(() => document.body.innerText.slice(0, 400)).catch(() => "");
  if (/confirm you.re not a bot|unusual traffic|captcha/i.test(txt)) { await cx.close(); await br.close(); console.error("a página pediu confirmação anti-bot; não contornamos"); process.exit(1); }
  for (const sel of ["button:has-text('I DECLINE')", "button:has-text('Decline')", "button:has-text('Reject all')", "button:has-text('Accept all')", "button:has-text('I AGREE')"]) { await pg.locator(sel).first().click({ timeout: 600 }).catch(() => {}); }
  await pg.evaluate(() => { for (const el of document.querySelectorAll("[aria-label=Close],[aria-label=Fechar],button.close")) try { el.click(); } catch {} });
  const passos = Math.max(8, Math.round(+durP * 6));
  for (let i = 0; i < passos; i++) { await pg.mouse.wheel(0, rolar / passos); await pg.waitForTimeout((+durP * 1000) / passos); }
  const vp = pg.video(); await cx.close(); const wp = await vp.path(); await br.close();
  const rp = spawnSync("ffmpeg", ["-y", "-v", "error", "-ss", String(aberto + 0.5), "-i", wp, "-t", String(+durP), "-an", "-vf", "scale=1920:1080,fps=30", "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", path.resolve(saidaP)], { encoding: "utf8" });
  fs.rmSync(tmpP, { recursive: true, force: true });
  if (rp.status !== 0) { console.error("ffmpeg falhou:", rp.stderr); process.exit(1); }
  const pr = JSON.parse(spawnSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type", "-show_entries", "format=duration", "-of", "json", path.resolve(saidaP)], { encoding: "utf8" }).stdout);
  console.log(JSON.stringify({ saida: saidaP, modo: "pagina", duracao: +(+pr.format.duration).toFixed(2), audio: pr.streams.some((x) => x.codec_type === "audio"), url: urlPag }));
  process.exit(0);
}

const args = process.argv.slice(2).filter((a) => !a.startsWith("--credito"));
const [id, inicio, dur, saida] = args;
if (!/^[\w-]{11}$/.test(id || "") || !(+inicio >= 0) || !(+dur > 0 && +dur <= 8) || !saida) {
  console.error("uso: long-clipe-canal.mjs <videoId 11 caracteres> <inicioSeg> <duracaoSeg até 8> <saida.mp4>");
  process.exit(2);
}
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "clipe-"));
fs.mkdirSync(path.dirname(path.resolve(saida)), { recursive: true });

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--autoplay-policy=no-user-gesture-required", "--mute-audio", "--no-sandbox", "--disable-dev-shm-usage"],
});
const ctx = await browser.newContext({
  viewport: { width: 1920, height: 1080 },
  recordVideo: { dir: tmp, size: { width: 1920, height: 1080 } },
  locale: "en-US",
});
const page = await ctx.newPage();
const t0 = Date.now();
const url = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&controls=0&start=${Math.floor(+inicio)}&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&disablekb=1&fs=0`;
let comecouEm = null;
try {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000, referer: "https://www.youtube.com/" });
  const fim = Date.now() + 30000;
  while (Date.now() < fim) {
    const st = await page.evaluate(() => {
      const v = document.querySelector("video");
      const err = document.querySelector(".ytp-error-content, .ytp-error");
      return { t: v ? v.currentTime : -1, paused: v ? v.paused : true, err: err ? err.textContent.trim().slice(0, 120) : "" };
    }).catch(() => ({ t: -1, paused: true, err: "" }));
    if (st.err) throw new Error("player recusou: " + st.err);
    const corpo = await page.evaluate(() => document.body.innerText.slice(0, 300)).catch(() => "");
    if (/Error 15\d|player configuration error/i.test(corpo)) throw new Error("o dono do vídeo bloqueou a incorporação (erro 15x)");
    if (/confirm you.re not a bot/i.test(corpo)) throw new Error("o YouTube pediu confirmação anti-bot para este servidor; não contornamos. Use o modo pagina ou um clipe enviado pelo Rod");
    if (st.t >= +inicio + 0.3 && !st.paused) { comecouEm = (Date.now() - t0) / 1000; break; }
    await page.waitForTimeout(250);
  }
  if (comecouEm === null) throw new Error("o vídeo não começou a tocar em 30 s (anúncio, bloqueio ou login do YouTube)");
  // esconde título e barra que o player mostra, e grava só a duração pedida
  await page.addStyleTag({ content: ".ytp-chrome-top,.ytp-gradient-top,.ytp-chrome-bottom,.ytp-pause-overlay,.ytp-watermark,.ytp-ce-element{display:none!important}" });
  await page.waitForTimeout(Math.round((+dur + 0.4) * 1000));
} catch (e) {
  await ctx.close(); await browser.close();
  console.error("falhou:", e.message);
  process.exit(1);
}
const vid = page.video();
await ctx.close();
const webm = await vid.path();
await browser.close();

const r = spawnSync("ffmpeg", ["-y", "-v", "error", "-ss", String(comecouEm + 0.15), "-i", webm, "-t", String(+dur), "-an",
  "-vf", "scale=1920:1080,fps=30", "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", path.resolve(saida)], { encoding: "utf8" });
fs.rmSync(tmp, { recursive: true, force: true });
if (r.status !== 0) { console.error("ffmpeg falhou:", r.stderr); process.exit(1); }
const p = spawnSync("ffprobe", ["-v", "error", "-show_entries", "stream=codec_type", "-show_entries", "format=duration", "-of", "json", path.resolve(saida)], { encoding: "utf8" });
const info = JSON.parse(p.stdout);
console.log(JSON.stringify({ saida, duracao: +(+info.format.duration).toFixed(2), audio: info.streams.some((s) => s.codec_type === "audio"), video_id: id, link: `https://www.youtube.com/watch?v=${id}` }));
