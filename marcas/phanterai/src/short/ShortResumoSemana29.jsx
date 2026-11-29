import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadLora } from "@remotion/google-fonts/Lora";

// Reel 29/11/2026 12:00 — "Resumo da semana no Universo da IA" (5 notícias em ~87 s).
// Fatos conferidos na fonte primária (texto capturado em fontes/ em 29/11/2026):
// 1. blog.google introducing-gemini-4-neon (18/11): "#3 overall with a score of 61 on the Artificial Analysis
//    Intelligence Index at its xhigh thinking level, landing just behind larger, slower models"; "#1 overall on the
//    Artificial Analysis Coding Agent Index (58.6)"; US$ 3/M tokens de entrada, US$ 15 saída, contexto de 1 milhão.
// 2. openai.com introducing-gpt-6-2-astra-sol: "In Cognition's FrontierCode 2.0, GPT-6.2 Sol comes within 0.5 points of
//    GPT-6.2 Astra at about one-fifth the cost (both at max)"; "Many employees at OpenAI use it as their default model".
// 3. microsoft.ai/news/introducing-mai-realtime-1 (17/11): "starting at $0.01 per audio minute"; "manages interruptions
//    ... and knows when to wait for someone to finish speaking".
// 4. blog.google computer-use-mac (19/11): clicking, typing, menus, forms; "isolated background window with a live
//    preview"; "main screen and cursor remain completely free"; "approve key actions"; "rolling out in English in the U.S.".
// 5. replit.com/blog/introducing-replit-missions (17/11): "win our first 10 paying enterprise customers"; swarm de agentes;
//    "cap the mission's spending at $1,000 and require approval before the Agent contacts prospects"; "You can close your
//    laptop and let the cloud agents work"; "An independent AI judge checks results against your agreed success criteria".
// Barras do FrontierCode e moedas de custo são ilustrativas da diferença (0,5 ponto, 1/5 do custo), sem nota absoluta.
// Tudo é interface recriada em motion no Remotion (estilo PhanterAI): nenhum print, nada gerado por IA,
// nenhum logo oficial, nenhuma fonte escrita na tela.

const inter = loadInter("normal", { weights: ["400", "800"] }).fontFamily;
const lora = loadLora("italic", { weights: ["500"] }).fontFamily;
const MONO = "'DejaVu Sans Mono', monospace";

export const SR29_SLUG = "phanterai/episodes/shorts-reels-tiktok/reel-2026-11-29-1200-resumo-da-semana";
export const SR29_FPS = 30;
const FPS = SR29_FPS;
const f = (p) => staticFile(`${SR29_SLUG}/${p}`);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const PINK = "rgb(222,64,200)";
const PINKA = (a) => `rgba(222,64,200,${a})`;
const BODY = "rgb(205,202,222)";
const GREY = "rgb(140,136,170)";
const GREEN = "#34D399";
const RED = "#ff5c7a";
const AMBER = "#fbbf24";
const BLUE = "#7ab8ff";
const WIN = "rgba(20,14,40,0.94)";
const MUSIC = "phanterai/music/CuriousFocus.mp3";
const TAIL = 0.9;

export const calculateResumoSemana29Metadata = async () => {
  const wj = await fetch(f("audio/words.json")).then((r) => r.json());
  const words = wj.words.map((w, i) => ({ ...w, i }));
  const end = words[words.length - 1].e;
  return { durationInFrames: Math.ceil((end + TAIL) * FPS), props: { words, endSec: end + TAIL } };
};

let W = {};
const at = (i) => (W[i] ? Math.round(W[i].s * FPS) : 0);
const ease = (t) => 1 - Math.pow(1 - t, 3);
const pop = (fr, d, damping = 14) => spring({ frame: fr - d, fps: FPS, config: { damping } });
const lin = (fr, a, b) => interpolate(fr, [a, b], [0, 1], clamp);
const typed = (txt, fr, a, b) => txt.slice(0, Math.round(txt.length * lin(fr, a, b)));
const blink = (fr) => <span style={{ opacity: fr % 16 < 8 ? 1 : 0, color: PINK }}>▍</span>;
const shake = (fr, d, amp = 14) => (fr >= d ? Math.sin(fr * 2.3) * amp * Math.exp(-(fr - d) / 8) : 0);
const bob = (fr, k = 0, a = 6) => Math.sin(fr / 14 + k) * a;
const swing = (fr, d, a = 10) => (fr >= d ? Math.sin((fr - d) / 5) * a * Math.exp(-(fr - d) / 40) + Math.sin(fr / 18) * 2 : 0);
const fmt = (n, dec = 0) => n.toLocaleString("pt-BR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
const In = ({ fr, d, children, dy = 50, dx = 0, style = {}, damping = 13 }) => {
  const p = pop(fr, d, damping);
  if (fr < d) return null;
  return <div style={{ opacity: Math.min(1, p * 1.4), transform: `translate(${(1 - p) * dx}px, ${(1 - p) * dy}px) scale(${0.85 + 0.15 * p})`, ...style }}>{children}</div>;
};

// ---------- base ----------
const Fundo = ({ fr }) => {
  const dots = Array.from({ length: 26 }, (_, k) => {
    const x = (k * 397) % 1080, y0 = (k * 613) % 1920;
    const y = (y0 - fr * (0.4 + (k % 5) * 0.15) + 1920 * 4) % 1920;
    return <div key={k} style={{ position: "absolute", left: x, top: y, width: 4 + (k % 3) * 2, height: 4 + (k % 3) * 2, borderRadius: 9, background: k % 4 ? "rgba(190,170,255,0.35)" : PINKA(0.5) }} />;
  });
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #1d0f3f 0%, #0b0618 60%, #05030c 100%)" }}>
      <div style={{ position: "absolute", left: -600, right: -600, top: 1050, height: 1100, transform: "perspective(700px) rotateX(62deg)", transformOrigin: "50% 0%",
        backgroundImage: "linear-gradient(rgba(170,130,255,0.18) 2px, transparent 2px), linear-gradient(90deg, rgba(170,130,255,0.18) 2px, transparent 2px)",
        backgroundSize: "90px 90px", backgroundPosition: `0px ${(fr * 1.5) % 90}px` }} />
      <div style={{ position: "absolute", left: 20, top: 300, width: 1040, height: 1040, borderRadius: "50%",
        background: `radial-gradient(circle, ${PINKA(0.22 + 0.05 * Math.sin(fr / 20))} 0%, transparent 65%)` }} />
      {dots}
    </AbsoluteFill>
  );
};

const Logo = ({ fr }) => (
  <div style={{ position: "absolute", top: 90, width: "100%", textAlign: "center", fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff", letterSpacing: -1, opacity: lin(fr, 165, 180) }}>
    Phanter<span style={{ color: PINK }}>AI</span>
  </div>
);

const Card = ({ children, w = 900, style = {}, glow }) => (
  <div style={{ width: w, borderRadius: 30, background: WIN, border: `3px solid ${glow ? PINK : "rgba(190,160,255,0.28)"}`, boxShadow: `0 30px 90px rgba(0,0,0,0.6), 0 0 60px ${PINKA(glow ? 0.45 : 0.15)}`, padding: 30, boxSizing: "border-box", position: "relative", ...style }}>{children}</div>
);

const Big = ({ children, fr, d, top = 220, bg = PINK, rot = 0, size = 150 }) => (
  <div style={{ position: "absolute", top, width: "100%", textAlign: "center", zIndex: 6, transform: `scale(${d <= 0 ? interpolate(fr, [0, 8], [1.15, 1], clamp) : 0.55 + 0.45 * pop(fr, d, 9)})` }}>
    <span style={{ display: "inline-block", fontFamily: lora, fontStyle: "italic", fontSize: size, color: "#fff", background: bg, padding: "0 42px", borderRadius: 30, transform: `rotate(${rot}deg)`, whiteSpace: "nowrap", boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}>{children}</span>
  </div>
);

const Pill = ({ children, bg = "rgba(52,211,153,0.16)", c = GREEN, size = 40, style = {} }) => (
  <span style={{ display: "inline-block", fontFamily: inter, fontWeight: 800, fontSize: size, color: c, background: bg, border: `2px solid ${c}`, padding: "8px 26px", borderRadius: 40, whiteSpace: "nowrap", ...style }}>{children}</span>
);

const Header = ({ fr, d, n, icon, t, sub }) => (
  <div style={{ position: "absolute", top: 190, left: 0, right: 0, display: "flex", justifyContent: "center", zIndex: 5 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "16px 34px 16px 18px", borderRadius: 60, background: WIN, border: `2px solid ${PINKA(0.6)}`, transform: `scale(${0.6 + 0.4 * pop(fr, d, 10)})`, boxShadow: `0 0 50px ${PINKA(0.3)}` }}>
      <div style={{ width: 92, height: 92, borderRadius: 46, background: PINK, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: inter, fontWeight: 800, fontSize: 56, color: "#fff" }}>{n}</div>
      <div style={{ fontSize: 58 }}>{icon}</div>
      <div>
        <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 50, color: "#fff", lineHeight: 1, whiteSpace: "nowrap" }}>{t}</div>
        <div style={{ fontFamily: lora, fontStyle: "italic", fontSize: 32, color: BODY, marginTop: 6, whiteSpace: "nowrap" }}>{sub}</div>
      </div>
    </div>
  </div>
);

// barra que cresce até pct (0–100)
const Bar = ({ fr, d, pct, label, val, c = PINK, w = 820, dur = 18 }) => {
  const q = ease(lin(fr, d, d + dur));
  return (
    <div style={{ width: w }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: inter, fontWeight: 800, fontSize: 36, color: "#fff", marginBottom: 10 }}>
        <span>{label}</span><span style={{ color: c, opacity: lin(fr, d + dur - 6, d + dur) }}>{val}</span>
      </div>
      <div style={{ height: 46, borderRadius: 23, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
        <div style={{ width: `${Math.max(0.5, pct * q)}%`, height: "100%", borderRadius: 23, background: c, boxShadow: `0 0 30px ${c}` }} />
      </div>
    </div>
  );
};

// etiqueta de preço pendurada, balançando
const Tag = ({ fr, d, children, sub, c = PINK, size = 120 }) => {
  if (fr < d) return null;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transformOrigin: "50% 0%", transform: `rotate(${swing(fr, d, 12)}deg) scale(${0.5 + 0.5 * pop(fr, d, 9)})` }}>
      <div style={{ width: 6, height: 70, background: "rgba(255,255,255,0.5)" }} />
      <div style={{ padding: "18px 46px 22px", borderRadius: 26, background: c, boxShadow: `0 20px 60px rgba(0,0,0,0.5), 0 0 50px ${c}`, textAlign: "center", position: "relative" }}>
        <div style={{ position: "absolute", top: 14, left: "50%", width: 22, height: 22, marginLeft: -11, borderRadius: 11, background: "#0b0618" }} />
        <div style={{ fontFamily: inter, fontWeight: 800, fontSize: size, color: "#fff", lineHeight: 1.1, marginTop: 20, whiteSpace: "nowrap" }}>{children}</div>
        {sub && <div style={{ fontFamily: lora, fontStyle: "italic", fontSize: 38, color: "#fff", whiteSpace: "nowrap" }}>{sub}</div>}
      </div>
    </div>
  );
};

const Stamp = ({ fr, d, children, c = GREEN, rot = -10, size = 64 }) => {
  if (fr < d) return null;
  const p = pop(fr, d, 8);
  return <div style={{ display: "inline-block", fontFamily: inter, fontWeight: 800, fontSize: size, color: c, border: `7px solid ${c}`, borderRadius: 20, padding: "6px 28px", transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: Math.min(1, p * 1.5), background: "rgba(10,6,24,0.75)", whiteSpace: "nowrap" }}>{children}</div>;
};

// pódio / ranking: linha destacada sobe do fundo para o topo
const Rank = ({ fr, d, rise, title, hi, hiVal, others, w = 860 }) => {
  const q = ease(lin(fr, rise, rise + 16));
  const n = others.length + 1;
  const rowH = 104;
  return (
    <Card w={w} glow={fr >= rise + 16}>
      <div style={{ fontFamily: MONO, fontSize: 28, color: GREY, marginBottom: 18 }}>🏆 {title}</div>
      <div style={{ position: "relative", height: n * rowH }}>
        {others.map((o, k) => {
          const pos = q < 1 ? k + q * 1 - (k + 1 - 1) * 0 : k + 1;
          const y = (k + (fr >= rise ? q : 0)) * rowH;
          return (
            <div key={k} style={{ position: "absolute", top: y, left: 0, right: 0, height: rowH - 16, display: "flex", alignItems: "center", gap: 18, padding: "0 22px", borderRadius: 18, background: "rgba(255,255,255,0.05)", border: "2px solid rgba(190,160,255,0.2)" }}>
              <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 36, color: GREY, width: 60 }}>{Math.round(k + 1 + (fr >= rise ? q : 0))}º</span>
              <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 36, color: BODY }}>{o[0]}</span>
              <span style={{ marginLeft: "auto", fontFamily: MONO, fontWeight: 800, fontSize: 38, color: BODY }}>{o[1]}</span>
            </div>
          );
        })}
        {fr >= d && (() => {
          const y = (others.length * (1 - (fr >= rise ? q : 0))) * rowH;
          const top1 = fr >= rise + 16;
          return (
            <div style={{ position: "absolute", top: y, left: 0, right: 0, height: rowH - 16, display: "flex", alignItems: "center", gap: 18, padding: "0 22px", borderRadius: 18, background: PINKA(0.3), border: `3px solid ${PINK}`, boxShadow: `0 0 40px ${PINKA(0.5)}`, transform: `scale(${(0.7 + 0.3 * pop(fr, d, 11)) * (top1 ? 1 + 0.04 * Math.sin(fr / 4) : 1)})`, zIndex: 3 }}>
              <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff", width: 60 }}>{top1 ? "1º" : `${n}º`}</span>
              <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff", whiteSpace: "nowrap" }}>{hi}{top1 ? " 🥇" : ""}</span>
              <span style={{ marginLeft: "auto", fontFamily: MONO, fontWeight: 800, fontSize: 44, color: "#fff" }}>{hiVal}</span>
            </div>
          );
        })()}
      </div>
    </Card>
  );
};


// ---------- peças novas ----------
// notebook: lid 0 = aberto, 1 = fechado
const Laptop = ({ fr, close = 0, w = 620, children, glow = 0 }) => {
  const ang = -88 * close;
  return (
    <div style={{ position: "relative", width: w, height: w * 0.72, perspective: 1400 }}>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 40, height: w * 0.6, transformOrigin: "50% 100%", transform: `rotateX(${ang}deg)`, borderRadius: "22px 22px 6px 6px", background: close > 0.6 ? "linear-gradient(180deg,#3a2a66,#1d1440)" : "#120b26", border: "6px solid #4b3a80", boxSizing: "border-box", overflow: "hidden", boxShadow: `0 0 ${40 + 60 * glow}px ${PINKA(0.25 + 0.5 * glow)}` }}>
        {close < 0.6 && children}
      </div>
      <div style={{ position: "absolute", left: -40, right: -40, bottom: 0, height: 44, borderRadius: "6px 6px 28px 28px", background: "linear-gradient(180deg,#5a4794,#2e2160)", boxShadow: `0 20px 50px rgba(0,0,0,0.6), 0 0 ${30 + 70 * glow}px ${PINKA(0.2 + 0.5 * glow)}` }} />
      {close > 0.6 && <div style={{ position: "absolute", left: "50%", bottom: 60 + w * 0.06, width: 26, height: 26, marginLeft: -13, borderRadius: 13, background: PINK, opacity: 0.5 + 0.5 * Math.sin(fr / 3), boxShadow: `0 0 30px ${PINK}` }} />}
    </div>
  );
};

// cartão de tarefa que sai voando do notebook
const Voa = ({ fr, d, k, txt }) => {
  if (fr < d) return null;
  const q = Math.min(1, (fr - d) / 26);
  const x = (k % 2 ? 1 : -1) * (120 + (k % 3) * 90) * ease(q);
  const y = -260 * ease(q) - (k % 3) * 40;
  return (
    <div style={{ position: "absolute", left: "50%", top: 300, transform: `translate(calc(-50% + ${x}px), ${y}px) scale(${0.6 + 0.4 * q})`, opacity: q < 0.9 ? 1 : 1 - (q - 0.9) * 4, zIndex: 4 }}>
      <Pill size={34} c="#fff" bg="rgba(52,211,153,0.3)" style={{ border: `2px solid ${GREEN}` }}>✓ {txt}</Pill>
    </div>
  );
};

const Counter = ({ fr, d, dur = 20, from = 0, to, dec = 0, pre = "", suf = "", size = 200, c = "#fff" }) => {
  const v = interpolate(fr, [d, d + dur], [from, to], clamp);
  return <div style={{ fontFamily: inter, fontWeight: 800, fontSize: size, color: c, lineHeight: 1, letterSpacing: -4, textShadow: `0 0 60px ${PINKA(0.6)}`, whiteSpace: "nowrap" }}>{pre}{fmt(ease(lin(fr, d, d + dur)) * (to - from) + from, dec)}{suf}</div>;
};

const Wave = ({ fr, n = 28, h = 120, c = PINK, on = 1, w = 760 }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, height: h, width: w }}>
    {Array.from({ length: n }, (_, k) => {
      const a = on * (0.25 + 0.75 * Math.abs(Math.sin(fr / 3 + k * 0.7) * Math.sin(fr / 7 + k * 0.3)));
      return <div key={k} style={{ width: 14, height: Math.max(8, h * a), borderRadius: 7, background: c, opacity: 0.6 + 0.4 * a }} />;
    })}
  </div>
);

const Bubble = ({ fr, d, me, children, c }) => (
  <In fr={fr} d={d} dx={me ? 80 : -80} dy={10} style={{ display: "flex", justifyContent: me ? "flex-end" : "flex-start" }}>
    <div style={{ maxWidth: 640, fontFamily: inter, fontWeight: 800, fontSize: 38, color: "#fff", background: me ? (c || "rgba(122,184,255,0.25)") : PINKA(0.3), border: `2px solid ${me ? (c ? c : BLUE) : PINK}`, padding: "16px 26px", borderRadius: me ? "26px 26px 6px 26px" : "26px 26px 26px 6px" }}>{children}</div>
  </In>
);

const Cursor = ({ x, y, label, c = "#fff" }) => (
  <div style={{ position: "absolute", left: x, top: y, zIndex: 7, pointerEvents: "none" }}>
    <svg width="54" height="64" viewBox="0 0 24 28"><path d="M2 2 L2 22 L8 17 L12 26 L16 24 L12 15 L20 15 Z" fill={c} stroke="#0b0618" strokeWidth="1.6" /></svg>
    {label && <span style={{ position: "absolute", left: 44, top: 44, fontFamily: inter, fontWeight: 800, fontSize: 28, color: "#0b0618", background: c, padding: "2px 12px", borderRadius: 10, whiteSpace: "nowrap" }}>{label}</span>}
  </div>
);

const Check = ({ fr, d, children, size = 40, w = 760 }) => {
  const on = fr >= d;
  return (
    <div style={{ width: w, display: "flex", alignItems: "center", gap: 20, padding: "16px 24px", borderRadius: 20, background: on ? "rgba(52,211,153,0.14)" : "rgba(255,255,255,0.05)", border: `2px solid ${on ? GREEN : "rgba(190,160,255,0.25)"}`, boxSizing: "border-box" }}>
      <div style={{ width: 52, height: 52, borderRadius: 14, background: on ? GREEN : "transparent", border: `3px solid ${on ? GREEN : GREY}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, color: "#0b0618", fontWeight: 800, transform: `scale(${on ? 0.6 + 0.4 * pop(fr, d, 8) : 1})` }}>{on ? "✓" : ""}</div>
      <span style={{ fontFamily: inter, fontWeight: 800, fontSize: size, color: on ? "#fff" : BODY }}>{children}</span>
    </div>
  );
};

// ---------- 0: gancho ----------
const Hook = ({ fr }) => {
  const dE = at(4), dTrab = at(8), dCinco = at(10), dMin = at(15), dN5 = at(19), dFaz = at(21), dFica = at(24);
  const flash = [0, dE, dTrab, dCinco, 135, dN5].reduce((s, d) => s + Math.max(0, 1 - Math.abs(fr - d) / 5) * 0.45, 0);
  const close = ease(lin(fr, 6, 30));
  let big, bigD = 0, size = 128, bg = PINK, rot = -3;
  if (fr < dE) { big = "fechou o notebook?"; size = 90; }
  else if (fr < dCinco) { big = "a IA continua 🔥"; bigD = dE; size = 116; bg = RED; rot = 2; }
  else if (fr < 135) { big = "5 notícias"; bigD = dCinco; size = 150; rot = -2; }
  else { big = "a nº 5 faz isso 🔒"; bigD = 135; size = 108; bg = RED; rot = 2; }
  const tasks = ["pesquisa", "e-mails", "código", "teste", "relatório", "proposta", "demo", "planilha"];
  const nTask = Math.max(0, Math.min(12, Math.floor((fr - dE) / 4)));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: PINKA(Math.min(0.5, flash)) }} />
      <Big fr={fr} d={bigD} size={size} top={230} rot={rot} bg={bg}>{big}</Big>
      {fr < dCinco + 6 && (
        <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${interpolate(fr, [0, 8], [1.15, 1], clamp) * (1 - 0.3 * lin(fr, dCinco - 4, dCinco + 6))}) translateX(${shake(fr, dE, 20)}px)`, opacity: 1 - lin(fr, dCinco, dCinco + 6) }}>
          {tasks.map((t, k) => <Voa key={k} fr={fr} d={dE + 2 + k * 4} k={k} txt={t} />)}
          <Laptop fr={fr} close={close} glow={fr >= dE ? 0.6 + 0.4 * Math.sin(fr / 4) : 0}>
            <div style={{ padding: 22, fontFamily: MONO, fontSize: 26, color: GREEN, lineHeight: 1.5 }}>
              <div>$ agentes rodando…</div>
              <div style={{ color: BODY }}>▸ tarefa {Math.floor(fr / 2) % 40}</div>
              <div style={{ height: 22, borderRadius: 11, background: "rgba(255,255,255,0.1)", marginTop: 10 }}><div style={{ width: `${(fr * 4) % 100}%`, height: "100%", borderRadius: 11, background: PINK }} /></div>
            </div>
          </Laptop>
          {fr >= dE && (
            <div style={{ marginTop: 40, display: "flex", alignItems: "center", gap: 20 }}>
              <Pill size={46} c="#fff" bg={PINKA(0.3)} style={{ border: `3px solid ${PINK}` }}>tarefas feitas: {nTask}</Pill>
              <span style={{ fontSize: 52, transform: `rotate(${fr * 8}deg)`, display: "inline-block" }}>⚙️</span>
            </div>
          )}
        </div>
      )}
      {fr >= dCinco && (
        <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 22 }}>
          {["💎", "☀️", "🎙️", "💻", "🔒"].map((ic, k) => {
            const d = dCinco + 2 + k * 3; if (fr < d) return null;
            const hot = k === 4 && fr >= 135;
            return (
              <div key={k} style={{ width: 170, height: 220, borderRadius: 28, background: hot ? PINKA(0.35) : WIN, border: `4px solid ${hot ? PINK : PINKA(0.45)}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `translateY(${(1 - pop(fr, d, 10)) * 200 + (hot ? -30 + bob(fr * 2, 0, 8) : bob(fr, k, 6))}px) scale(${hot ? 1.12 + 0.05 * Math.sin(fr / 3) : 1})`, boxShadow: hot ? `0 0 70px ${PINKA(0.8)}` : "none" }}>
                <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 84, color: "#fff", lineHeight: 1 }}>{k + 1}</div>
                <div style={{ fontSize: 60, marginTop: 8, transform: hot ? `rotate(${shake(fr, 135, 18)}deg)` : "none" }}>{ic}</div>
              </div>
            );
          })}
        </div>
      )}
      {fr >= dMin && (
        <div style={{ position: "absolute", top: 860, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
          <In fr={fr} d={dMin}><Pill size={50} c="#fff" bg="rgba(255,255,255,0.1)" style={{ border: "3px solid #fff" }}>⏱️ {fr < dFica ? "em 2 minutos" : "fica até o fim"}</Pill></In>
          {fr >= dFaz && (
            <div style={{ width: 760, height: 30, borderRadius: 15, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
              <div style={{ width: `${12 + 88 * lin(fr, dFaz, dFaz + 70)}%`, height: "100%", background: `linear-gradient(90deg, ${PINK}, ${AMBER})` }} />
            </div>
          )}
          {fr >= dFaz && <In fr={fr} d={dFaz}><span style={{ fontFamily: lora, fontStyle: "italic", fontSize: 50, color: "#fff" }}>a nº 5 trabalha sem você 👀</span></In>}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 1: Gemini 4 Neon ----------
const Item1 = ({ fr }) => {
  const d0 = at(28), dGem = at(28) + 5, dTop = at(41), dTres = at(42), d61 = at(45), dIdx = at(50), dPri = at(55), dCod = at(58), dCusta = at(61), d3 = at(62), dTok = at(67);
  const podio = [["2º", "modelo maior", 300, 0], ["1º", "modelo maior", 360, 1], ["3º", "Gemini 4 Neon", 240, 2]];
  const showPod = fr < dPri;
  return (
    <AbsoluteFill>
      <Header fr={fr} d={d0} n="1" icon="💎" t="Gemini 4 Neon" sub="Google" />
      {showPod && fr >= dGem && (
        <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <In fr={fr} d={dGem}><div style={{ fontFamily: MONO, fontSize: 32, color: GREY, marginBottom: 24 }}>🏆 Artificial Analysis · índice geral</div></In>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 30, height: 620 }}>
            {[podio[0], podio[1], podio[2]].map(([pos, nome, h, k]) => {
              const neon = k === 2;
              const dd = neon ? dTop : dGem + 6 + k * 5;
              const q = ease(lin(fr, dd, dd + 14));
              return (
                <div key={k} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
                  {neon && fr >= d61 && <div style={{ transform: `scale(${pop(fr, d61, 9)})` }}><Counter fr={fr} d={d61} dur={16} to={61} size={130} /></div>}
                  {neon && fr >= d61 && <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 34, color: BODY, marginTop: -6 }}>pontos</span>}
                  <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 32, color: neon ? "#fff" : GREY, opacity: q, whiteSpace: "nowrap" }}>{nome}</span>
                  <div style={{ width: 230, height: h * q, borderRadius: "22px 22px 0 0", background: neon ? `linear-gradient(180deg, ${PINK}, rgba(222,64,200,0.4))` : "rgba(190,160,255,0.2)", border: `3px solid ${neon ? PINK : "rgba(190,160,255,0.35)"}`, display: "flex", justifyContent: "center", paddingTop: 16, boxSizing: "border-box", boxShadow: neon ? `0 0 ${50 + 20 * Math.sin(fr / 4)}px ${PINKA(0.7)}` : "none" }}>
                    <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 70, color: "#fff", opacity: q }}>{pos}</span>
                  </div>
                </div>
              );
            })}
          </div>
          {fr >= dTres && <div style={{ marginTop: 30 }}><Stamp fr={fr} d={dTres} c={AMBER} rot={-6}>TOP 3 🔥</Stamp></div>}
          {fr >= dIdx && <In fr={fr} d={dIdx}><div style={{ marginTop: 26, fontFamily: lora, fontStyle: "italic", fontSize: 40, color: BODY }}>atrás só de modelos maiores e mais lentos</div></In>}
        </div>
      )}
      {!showPod && (
        <div style={{ position: "absolute", top: 430, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
          <In fr={fr} d={dPri}>
            <Card w={880} glow={fr >= dCod}>
              <div style={{ fontFamily: MONO, fontSize: 30, color: GREY }}>$ coding-agent-index --top 1</div>
              <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 22 }}>
                <span style={{ fontSize: 90, transform: `rotate(${swing(fr, dPri, 14)}deg)`, display: "inline-block" }}>🥇</span>
                <div>
                  <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 56, color: "#fff" }}>{typed("Gemini 4 Neon", fr, dPri, dPri + 12)}{fr < dPri + 14 && blink(fr)}</div>
                  <div style={{ fontFamily: MONO, fontSize: 40, color: GREEN, opacity: lin(fr, dCod, dCod + 6) }}>agentes de código · 58,6</div>
                </div>
              </div>
            </Card>
          </In>
          {fr >= dCusta && <Tag fr={fr} d={d3} sub="por milhão de tokens">US$ 3</Tag>}
          {fr >= dTok && <In fr={fr} d={dTok}><Pill size={40} c={BLUE} bg="rgba(122,184,255,0.15)">📥 de entrada · contexto de 1 milhão</Pill></In>}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 2: GPT-6.2 Sol ----------
const Item2 = ({ fr }) => {
  const d0 = at(70), dOAI = at(70) + 5, dSol = at(80), dBar = at(83), dTeste = at(84), dMeio = at(91), dAstra = at(94), dCust = at(98), dQuinto = at(100), dGente = at(101), dPad = at(110);
  const fase = fr < dCust ? 0 : fr < dGente ? 1 : 2;
  return (
    <AbsoluteFill>
      <Header fr={fr} d={d0} n="2" icon="☀️" t="GPT-6.2 Sol" sub="OpenAI" />
      {fase === 0 && (
        <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
          {fr < dTeste ? (
            <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
              <In fr={fr} d={dOAI}><Card w={380} style={{ textAlign: "center" }}><div style={{ fontSize: 90 }}>🌌</div><div style={{ fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff" }}>Astra</div><div style={{ fontFamily: lora, fontStyle: "italic", fontSize: 32, color: GREY }}>o topo</div></Card></In>
              <In fr={fr} d={dSol}><Card w={380} glow style={{ textAlign: "center" }}><div style={{ fontSize: 90, display: "inline-block", transform: `rotate(${fr * 3}deg)` }}>☀️</div><div style={{ fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff" }}>Sol</div><div style={{ fontFamily: lora, fontStyle: "italic", fontSize: 32, color: PINK, opacity: lin(fr, dBar, dBar + 6) }}>o barato 💸</div></Card></In>
            </div>
          ) : (
            <In fr={fr} d={dTeste}>
              <Card w={900} glow={fr >= dMeio}>
                <div style={{ fontFamily: MONO, fontSize: 30, color: GREY, marginBottom: 26 }}>⌨️ teste de programação · FrontierCode 2.0</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
                  <Bar fr={fr} d={dTeste + 4} pct={92} label="🌌 Astra" val="topo" c={BLUE} />
                  <Bar fr={fr} d={dTeste + 10} pct={91.3} label="☀️ Sol" val="−0,5 ponto" c={PINK} dur={dMeio - dTeste - 6} />
                </div>
                {fr >= dMeio && <div style={{ marginTop: 26, textAlign: "center" }}><Stamp fr={fr} d={dMeio} c={AMBER} rot={-4} size={54}>a meio ponto!</Stamp></div>}
              </Card>
            </In>
          )}
          {fr >= dAstra && fr < dCust && <In fr={fr} d={dAstra}><span style={{ fontFamily: lora, fontStyle: "italic", fontSize: 46, color: BODY }}>quase empatado com o modelo topo</span></In>}
        </div>
      )}
      {fase === 1 && (
        <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
          <div style={{ fontFamily: MONO, fontSize: 32, color: GREY }}>💰 custo por tarefa</div>
          {[["🌌 Astra", 5, BLUE], ["☀️ Sol", 1, PINK]].map(([nome, n, c], r) => (
            <div key={r} style={{ width: 880, display: "flex", alignItems: "center", gap: 20 }}>
              <span style={{ width: 220, fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff" }}>{nome}</span>
              {Array.from({ length: n }, (_, k) => {
                const d = dCust + r * 8 + k * 3; if (fr < d) return null;
                return <div key={k} style={{ width: 110, height: 110, borderRadius: 55, background: `radial-gradient(circle at 35% 35%, #ffe58a, ${AMBER})`, border: "5px solid #b8860b", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: inter, fontWeight: 800, fontSize: 50, color: "#7a5300", transform: `translateY(${(1 - pop(fr, d, 9)) * -200}px)` }}>$</div>;
              })}
            </div>
          ))}
          {fr >= dQuinto && <Stamp fr={fr} d={dQuinto} c={GREEN} rot={-6} size={90}>1/5 do custo</Stamp>}
        </div>
      )}
      {fase === 2 && (
        <div style={{ position: "absolute", top: 430, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
          <In fr={fr} d={dGente}>
            <Card w={820}>
              <div style={{ fontFamily: MONO, fontSize: 30, color: GREY, marginBottom: 18 }}>⚙️ modelo padrão</div>
              {["GPT-6.2 Astra", "GPT-6.2 Sol"].map((m, k) => {
                const sel = k === 1 && fr >= dPad - 18;
                return <div key={k} style={{ display: "flex", alignItems: "center", gap: 18, padding: "18px 22px", borderRadius: 18, marginTop: 12, background: sel ? PINKA(0.3) : "rgba(255,255,255,0.05)", border: `3px solid ${sel ? PINK : "rgba(190,160,255,0.2)"}`, transform: `scale(${sel ? 0.95 + 0.05 * pop(fr, dPad - 18, 9) : 1})` }}>
                  <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff" }}>{m}</span>
                  {sel && <span style={{ marginLeft: "auto", fontFamily: inter, fontWeight: 800, fontSize: 44, color: GREEN }}>✓ padrão</span>}
                </div>;
              })}
            </Card>
          </In>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14, width: 860 }}>
            {Array.from({ length: 14 }, (_, k) => {
              const d = dGente + 6 + k * 2; if (fr < d) return null;
              return <div key={k} style={{ fontSize: 66, transform: `scale(${pop(fr, d, 10)}) translateY(${bob(fr, k, 5)}px)` }}>{["👩‍💻", "👨‍💻", "🧑‍💻"][k % 3]}</div>;
            })}
          </div>
          {fr >= dGente + 10 && <In fr={fr} d={dGente + 10}><span style={{ fontFamily: lora, fontStyle: "italic", fontSize: 46, color: "#fff" }}>gente da própria OpenAI</span></In>}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 3: MAI Realtime 1 ----------
const Item3 = ({ fr }) => {
  const d0 = at(113), dMic = at(113) + 5, dMAI = at(116), dVoz = at(123), dConv = at(127), dCent = at(132), dMin = at(136), dInt = at(139), dEsp = at(142), dTerm = at(144);
  const custo = fr >= dCent ? Math.floor(lin(fr, dCent + 6, dInt) * 9) + 1 : 0;
  const falando = fr >= dInt && fr < dEsp;
  return (
    <AbsoluteFill>
      <Header fr={fr} d={d0} n="3" icon="🎙️" t="MAI Realtime 1" sub="Microsoft" />
      <div style={{ position: "absolute", top: 410, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
        <In fr={fr} d={dMic}>
          <Card w={880} glow={fr >= dVoz}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ width: 22, height: 22, borderRadius: 11, background: RED, opacity: 0.5 + 0.5 * Math.sin(fr / 3) }} />
              <span style={{ fontFamily: MONO, fontSize: 30, color: GREY }}>ligação ao vivo</span>
              <span style={{ marginLeft: "auto", fontFamily: MONO, fontSize: 34, color: "#fff" }}>{`0${Math.floor((fr - dMic) / 30 / 60)}:${String(Math.floor(Math.max(0, fr - dMic) / 30) % 60).padStart(2, "0")}`}</span>
            </div>
            <div style={{ marginTop: 18, display: "flex", justifyContent: "center" }}>
              <Wave fr={fr} on={fr < dMAI ? 0.2 : falando ? 0.15 : 1} c={falando ? BLUE : PINK} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 14, minHeight: 250 }}>
              {fr >= dConv && fr < dInt && <Bubble fr={fr} d={dConv}>🎙️ Oi! Quer remarcar a reserva?</Bubble>}
              {fr >= dConv + 14 && fr < dInt && <Bubble fr={fr} d={dConv + 14} me>Quero, pra sexta.</Bubble>}
              {fr >= dInt && <Bubble fr={fr} d={dInt}>🎙️ Perfeito, a sexta tem dois hor—</Bubble>}
              {fr >= dInt + 8 && <Bubble fr={fr} d={dInt + 8} me c="rgba(255,92,122,0.25)">✋ espera, na verdade…</Bubble>}
              {fr >= dTerm + 6 && <Bubble fr={fr} d={dTerm + 6}>🎙️ Claro, pode falar 🙂</Bubble>}
            </div>
            {fr >= dInt + 10 && fr < dTerm + 6 && <div style={{ position: "absolute", right: 40, bottom: 40 }}><Stamp fr={fr} d={dInt + 10} c={AMBER} rot={-8} size={44}>{fr < dEsp ? "⏸ parou" : "⏳ esperando…"}</Stamp></div>}
          </Card>
        </In>
        {fr >= dCent && fr < dInt && (
          <div style={{ display: "flex", alignItems: "flex-start", gap: 40 }}>
            <Tag fr={fr} d={dCent} sub="por minuto" size={130}>1¢</Tag>
            <In fr={fr} d={dMin}><div style={{ marginTop: 80 }}><Pill size={44} c="#fff" bg="rgba(52,211,153,0.25)" style={{ border: `3px solid ${GREEN}` }}>{custo} min = US$ 0,{String(custo).padStart(2, "0")}</Pill></div></In>
          </div>
        )}
        {fr >= dEsp && <In fr={fr} d={dEsp}><Pill size={44} c={GREEN}>✓ sabe esperar você terminar</Pill></In>}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 4: Gemini no Mac ----------
const Item4 = ({ fr }) => {
  const d0 = at(147), dMac = at(155), dDesc = at(157), dClica = at(162), dDig = at(163), dForm = at(166), dJan = at(170), dCur = at(172), dLiv = at(175), dApr = at(178), dImp = at(180), dPor = at(182), dIng = at(186), dEUA = at(188);
  const pedido = "monta a cotação de frete com esses PDFs";
  // cursor do Gemini dentro da janela
  const pts = [[80, 120], [420, 120], [80, 230], [80, 340], [380, 450]];
  const tc = Math.max(0, (fr - dClica) / 10);
  const i0 = Math.min(pts.length - 1, Math.floor(tc)), i1 = Math.min(pts.length - 1, i0 + 1), u = ease(tc - Math.floor(tc));
  const cx = pts[i0][0] + (pts[i1][0] - pts[i0][0]) * u, cy = pts[i0][1] + (pts[i1][1] - pts[i0][1]) * u;
  const campos = [["Peso", "48 kg", dDig + 2], ["Medidas", "60×40×40", dForm], ["Destino", "Rua das Flores, 120", dForm + 8]];
  return (
    <AbsoluteFill>
      <Header fr={fr} d={d0} n="4" icon="💻" t="Gemini no Mac" sub="Google" />
      <div style={{ position: "absolute", top: 410, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        <In fr={fr} d={d0 + 5}>
          <div style={{ width: 920, height: 720, borderRadius: 26, background: "linear-gradient(160deg,#2a1d55,#140c2c)", border: "4px solid #4b3a80", position: "relative", overflow: "hidden", boxShadow: `0 30px 90px rgba(0,0,0,0.6)` }}>
            <div style={{ height: 50, background: "rgba(255,255,255,0.06)", display: "flex", alignItems: "center", gap: 12, paddingLeft: 20 }}>
              {[RED, AMBER, GREEN].map((c) => <div key={c} style={{ width: 20, height: 20, borderRadius: 10, background: c }} />)}
              <span style={{ marginLeft: 20, fontFamily: MONO, fontSize: 24, color: GREY }}>seu Mac</span>
            </div>
            {/* chat do Gemini */}
            <div style={{ position: "absolute", left: 24, top: 74, width: fr >= dJan ? 330 : 872, transition: "none", bottom: 24, borderRadius: 18, background: WIN, border: `2px solid ${PINKA(0.5)}`, padding: 18, boxSizing: "border-box" }}>
              <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 30, color: PINK }}>✦ Gemini</div>
              <div style={{ marginTop: 14, fontFamily: inter, fontWeight: 800, fontSize: fr >= dJan ? 26 : 40, color: "#fff", background: "rgba(122,184,255,0.2)", border: `2px solid ${BLUE}`, borderRadius: 16, padding: "12px 16px" }}>{typed(pedido, fr, dDesc, dDesc + 22)}{fr < dDesc + 24 && blink(fr)}</div>
              {fr < dClica && <div style={{ display: "flex", gap: 14, marginTop: 18, flexWrap: "wrap" }}>{[["📁", "arquivos"], ["🖥️", "apps"], ["🌐", "web"], ["📝", "formulários"]].map(([ic, t], k) => fr >= d0 + 8 + k * 8 ? <span key={t} style={{ transform: `scale(${pop(fr, d0 + 8 + k * 8, 9)})`, display: "inline-block" }}><Pill size={34} c="#fff" bg={PINKA(0.25)} style={{ border: `2px solid ${PINK}` }}>{ic} {t}</Pill></span> : null)}</div>}
              {fr >= dClica && <div style={{ marginTop: 14, fontFamily: MONO, fontSize: fr >= dJan ? 22 : 30, color: GREEN, lineHeight: 1.5 }}>
                {["▸ abrindo PDFs", "▸ lendo peso", "▸ preenchendo", "▸ pronto p/ revisão"].slice(0, 1 + Math.floor((fr - dClica) / 14)).map((t) => <div key={t}>{t}</div>)}
              </div>}
            </div>
            {/* janela separada com preview ao vivo */}
            {fr >= dClica && (
              <div style={{ position: "absolute", left: fr >= dJan ? 374 : 300, top: fr >= dJan ? 74 : 150, width: 520, height: 600, borderRadius: 18, background: "#f4f1ff", border: `4px solid ${fr >= dJan ? PINK : "#c9c0ee"}`, boxShadow: fr >= dJan ? `0 0 50px ${PINKA(0.6)}` : "0 20px 50px rgba(0,0,0,0.5)", transform: `scale(${0.7 + 0.3 * pop(fr, dClica, 12)})`, transformOrigin: "50% 0%", overflow: "hidden" }}>
                <div style={{ height: 44, background: "#ddd6fb", fontFamily: MONO, fontSize: 22, color: "#4b3a80", display: "flex", alignItems: "center", paddingLeft: 16 }}>{fr >= dJan ? "🔴 ao vivo · janela separada" : "cotação de frete"}</div>
                <div style={{ padding: 22, display: "flex", flexDirection: "column", gap: 16 }}>
                  {campos.map(([l, v, d], k) => (
                    <div key={l}>
                      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 24, color: "#4b3a80" }}>{l}</div>
                      <div style={{ height: 62, borderRadius: 12, border: `3px solid ${fr >= d + 10 ? GREEN : "#bdb3e6"}`, background: "#fff", display: "flex", alignItems: "center", paddingLeft: 14, fontFamily: inter, fontWeight: 800, fontSize: 30, color: "#1d1440" }}>{typed(v, fr, d, d + 10)}{fr >= d + 10 && <span style={{ marginLeft: "auto", marginRight: 14, color: GREEN }}>✓</span>}</div>
                    </div>
                  ))}
                  <div style={{ marginTop: 10, alignSelf: "flex-start", fontFamily: inter, fontWeight: 800, fontSize: 30, color: "#fff", background: fr >= dApr + 6 ? GREEN : PINK, padding: "14px 30px", borderRadius: 14 }}>{fr >= dApr + 6 ? "✓ aprovado" : "Enviar cotação"}</div>
                </div>
                {fr < dApr && <Cursor x={cx} y={cy} label="Gemini" c={PINK} />}
              </div>
            )}
            {/* o cursor do usuário, livre */}
            {fr >= dCur && <Cursor x={140 + Math.sin((fr - dCur) / 9) * 90} y={560 + Math.cos((fr - dCur) / 11) * 50} label="você, livre" c={BLUE} />}
            {/* aprovação */}
            {fr >= dApr && fr < dPor + 4 && (
              <div style={{ position: "absolute", left: 160, right: 160, top: 250, zIndex: 8, transform: `scale(${pop(fr, dApr, 11)})` }}>
                <Card w={600} glow>
                  <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 38, color: "#fff" }}>🔐 Enviar a cotação?</div>
                  <div style={{ fontFamily: lora, fontStyle: "italic", fontSize: 30, color: BODY, marginTop: 8 }}>ação importante: precisa de você</div>
                  <div style={{ display: "flex", gap: 16, marginTop: 20 }}>
                    <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 34, color: "#fff", background: fr >= dImp ? GREEN : PINK, padding: "12px 28px", borderRadius: 14, transform: `scale(${fr >= dImp ? pop(fr, dImp, 8) : 1 + 0.04 * Math.sin(fr / 3)})` }}>{fr >= dImp ? "✓ Aprovado" : "Aprovar"}</span>
                    <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 34, color: GREY, border: `2px solid ${GREY}`, padding: "10px 26px", borderRadius: 14 }}>Pausar</span>
                  </div>
                </Card>
              </div>
            )}
          </div>
        </In>
        {fr >= dPor && (
          <div style={{ display: "flex", gap: 20 }}>
            <In fr={fr} d={dIng - 4}><Pill size={42} c={AMBER} bg="rgba(251,191,36,0.15)">🔤 só em inglês</Pill></In>
            <In fr={fr} d={dEUA}><Pill size={42} c={AMBER} bg="rgba(251,191,36,0.15)">🇺🇸 nos EUA</Pill></In>
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 5: Replit Missions ----------
const Item5 = ({ fr }) => {
  const d0 = at(190), dMis = at(196), dMeta = at(198), dDez = at(204), dTime = at(208), dTrab = at(212), dBat = at(214), dTeto = at(218), dApr = at(221), dCont = at(225), dFech = at(228), dJuiz = at(234), dConf = at(237), dBatida = at(242);
  const fase = fr < dTeto ? 0 : fr < dFech ? 1 : 2;
  const cli = Math.min(10, Math.floor(lin(fr, dTrab, dBatida) * 10));
  const meta = "conquistar os 10 primeiros clientes";
  const MetaCard = ({ small }) => (
    <Card w={small ? 760 : 880} glow={fr >= dDez}>
      <div style={{ fontFamily: MONO, fontSize: 28, color: GREY }}>🎯 missão</div>
      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: small ? 38 : 46, color: "#fff", marginTop: 10 }}>{fr < dMeta ? <span style={{ color: GREY }}>nova missão…</span> : typed(meta, fr, dMeta, dDez + 6)}{fr < dDez + 8 && blink(fr)}</div>
      {fr >= dTime && (
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 18 }}>
          <div style={{ flex: 1, height: 30, borderRadius: 15, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}><div style={{ width: `${cli * 10}%`, height: "100%", background: cli >= 10 ? GREEN : PINK }} /></div>
          <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: cli >= 10 ? GREEN : "#fff" }}>{cli}/10</span>
        </div>
      )}
    </Card>
  );
  return (
    <AbsoluteFill>
      <Header fr={fr} d={d0} n="5" icon="🎯" t="Replit Missions" sub="time de agentes" />
      <div style={{ position: "absolute", top: 410, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
        {fr >= d0 + 5 && <In fr={fr} d={d0 + 5}><MetaCard small={fase > 0} /></In>}
        {fase === 0 && fr >= dTime && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 190px)", gap: 20 }}>
            {["pesquisa", "demo", "e-mail", "teste", "planilha", "proposta", "código", "relatório"].map((t, k) => {
              const d = dTime + k * 2; if (fr < d) return null;
              const on = fr >= dTrab && (Math.floor((fr - dTrab) / 6) + k) % 3 === 0;
              return (
                <div key={k} style={{ height: 170, borderRadius: 22, background: on ? PINKA(0.3) : WIN, border: `3px solid ${on ? PINK : PINKA(0.35)}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${pop(fr, d, 10)}) translateY(${bob(fr * 1.5, k, 5)}px)` }}>
                  <div style={{ fontSize: 64 }}>🤖</div>
                  <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 28, color: on ? "#fff" : BODY }}>{t}{on ? " ⚡" : ""}</div>
                </div>
              );
            })}
          </div>
        )}
        {fase === 1 && (
          <>
            <In fr={fr} d={dTeto}>
              <Card w={760}>
                <div style={{ fontFamily: MONO, fontSize: 28, color: GREY }}>💳 teto de gasto</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginTop: 8 }}>
                  <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 64, color: "#fff" }}>US$ {fmt(interpolate(fr, [dTeto, dFech], [120, 410], clamp))}</span>
                  <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: GREY }}>/ US$ 1.000</span>
                </div>
                <div style={{ height: 26, borderRadius: 13, background: "rgba(255,255,255,0.08)", marginTop: 12, overflow: "hidden" }}><div style={{ width: `${interpolate(fr, [dTeto, dFech], [12, 41], clamp)}%`, height: "100%", background: AMBER }} /></div>
                <div style={{ fontFamily: lora, fontStyle: "italic", fontSize: 28, color: GREY, marginTop: 8 }}>exemplo do anúncio · acabou o dinheiro, para</div>
              </Card>
            </In>
            {fr >= dApr && (
              <In fr={fr} d={dApr}>
                <Card w={760} glow>
                  <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 38, color: "#fff" }}>✉️ Enviar proposta ao cliente?</div>
                  <div style={{ display: "flex", gap: 16, marginTop: 18 }}>
                    <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 34, color: "#fff", background: fr >= dCont ? GREEN : PINK, padding: "12px 28px", borderRadius: 14, transform: `scale(${fr >= dCont ? pop(fr, dCont, 8) : 1 + 0.04 * Math.sin(fr / 3)})` }}>{fr >= dCont ? "✓ Aprovado" : "Aprovar"}</span>
                    <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 30, color: BODY, alignSelf: "center" }}>só sai com o seu ok</span>
                  </div>
                </Card>
              </In>
            )}
          </>
        )}
        {fase === 2 && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
            {fr < dJuiz ? (
              <div style={{ position: "relative", transform: `scale(0.8)` }}>
                {["proposta", "demo", "e-mail", "teste"].map((t, k) => <Voa key={k} fr={fr} d={dFech + 4 + k * 5} k={k} txt={t} />)}
                <Laptop fr={fr} close={ease(lin(fr, dFech, dFech + 14))} glow={0.6 + 0.4 * Math.sin(fr / 4)} w={560}>
                  <div style={{ padding: 20, fontFamily: MONO, fontSize: 24, color: GREEN }}>agentes trabalhando…</div>
                </Laptop>
                <div style={{ textAlign: "center", marginTop: 16 }}><Pill size={40} c="#fff" bg={PINKA(0.3)} style={{ border: `3px solid ${PINK}` }}>💤 você fora · ⚡ agentes on</Pill></div>
              </div>
            ) : (
              <In fr={fr} d={dJuiz}>
                <Card w={820} glow={fr >= dBatida}>
                  <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                    <span style={{ fontSize: 80, display: "inline-block", transform: `rotate(${swing(fr, dJuiz, 12)}deg)` }}>⚖️</span>
                    <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 46, color: "#fff" }}>juiz de IA</span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 18 }}>
                    <Check fr={fr} d={dConf} w={760}>critério combinado</Check>
                    <Check fr={fr} d={dConf + 8} w={760}>10/10 clientes</Check>
                  </div>
                  {fr >= dBatida && <div style={{ position: "absolute", right: 30, top: 30 }}><Stamp fr={fr} d={dBatida} c={GREEN} rot={-10} size={56}>META BATIDA</Stamp></div>}
                </Card>
              </In>
            )}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------- CTA ----------
const CTA = ({ fr }) => {
  const d0 = at(243), dTest = at(247), dCom = at(249), dNum = at(251), dSeg = at(253), dArr = at(255), dSem = at(263);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
        <In fr={fr} d={d0}><div style={{ fontFamily: lora, fontStyle: "italic", fontSize: 88, color: "#fff", background: PINK, padding: "0 40px", borderRadius: 26, transform: `rotate(-2deg) scale(${1 + 0.04 * Math.sin(fr / 5)})` }}>qual você testa?</div></In>
        <div style={{ display: "flex", gap: 20 }}>
          {[["1", "💎"], ["2", "☀️"], ["3", "🎙️"], ["4", "💻"], ["5", "🎯"]].map(([n, ic], k) => (
            <In key={n} fr={fr} d={d0 + 4 + k * 3}>
              <div style={{ width: 160, height: 190, borderRadius: 24, background: WIN, border: `3px solid ${fr >= dTest && k === Math.floor((fr - dTest) / 5) % 5 ? PINK : PINKA(0.4)}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `translateY(${bob(fr * 2, k, 10)}px)` }}>
                <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 70, color: "#fff" }}>{n}</div>
                <div style={{ fontSize: 50 }}>{ic}</div>
              </div>
            </In>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 26, alignItems: "center", marginTop: 20, position: "relative" }}>
          {fr >= dNum + 8 && [0, 1, 2, 3, 4, 5].map((k) => { const t0 = dNum + 8 + k * 5; if (fr < t0) return null; const q = (fr - t0) / 40; return <div key={k} style={{ position: "absolute", left: 600 + (k % 3) * 40 + Math.sin(fr / 5 + k) * 20, top: 20 - q * 220, fontSize: 56, opacity: Math.max(0, 1 - q) }}>{k % 2 ? "💜" : "🔥"}</div>; })}
          <div style={{ width: 760, display: "flex", alignItems: "center", gap: 18, padding: "22px 28px", borderRadius: 26, background: WIN, border: `2px solid ${fr >= dNum ? PINK : "rgba(190,160,255,0.28)"}`, opacity: lin(fr, dCom - 6, dCom), boxSizing: "border-box" }}>
            <span style={{ fontSize: 50 }}>💬</span>
            <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 56, color: "#fff" }}>{typed("o número 5!", fr, dCom, dNum + 6)}{blink(fr)}</span>
            {fr >= dNum + 10 && <span style={{ marginLeft: "auto", fontSize: 50, transform: `scale(${pop(fr, dNum + 10, 9)})` }}>❤️</span>}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 20, opacity: lin(fr, dSeg - 4, dSeg + 2) }}>
            <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff", opacity: lin(fr, dArr, dArr + 6) }}>@phanteraicreative</span>
            <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff", background: fr >= dSem ? "rgba(255,255,255,0.15)" : PINK, padding: "22px 40px", borderRadius: 20, transform: `scale(${fr >= dSem ? pop(fr, dSem, 9) : 1 + 0.05 * Math.sin(fr / 4)})` }}>{fr >= dSem ? "✓ Seguindo" : "Seguir"}</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Bloco = ({ fr, a, b, children, first }) => {
  if (fr < a - 2 || fr > b + 10) return null;
  const pin = first ? 1 : ease(lin(fr, a - 2, a + 8)), pout = ease(lin(fr, b, b + 10));
  return <AbsoluteFill style={{ opacity: pin * (1 - pout), transform: `translateX(${(1 - pin) * 160 - pout * 160}px)` }}>{children}</AbsoluteFill>;
};

const Reacao = ({ fr, a, b, pose, top = 1150, left }) => {
  if (fr < a || fr > b + 12) return null;
  const pin = pop(fr, a, 12), pout = ease(lin(fr, b, b + 12));
  const x = 10 - (1 - pin) * 420 - pout * 420;
  return <Img src={staticFile(`phanterai/pantera/${pose}.png`)} style={{ position: "absolute", height: 300, ...(left ? { left: x } : { right: x }), top, zIndex: 8 }} />;
};

// ---------- legendas ----------
const KEY = new Set(["notebook", "ia", "trabalhando", "5", "noticias", "2", "minutos", "fim", "google", "gemini", "neon", "top", "3", "61", "primeiro", "codigo", "us3", "openai", "gpt", "62", "sol", "barato", "astra", "topo", "15", "padrao", "microsoft", "mai", "realtime", "voz", "1centavo", "minuto", "interrupcao", "esperar", "mac", "clica", "digita", "formulario", "separada", "livre", "aprova", "ingles", "replit", "missions", "meta", "10", "agentes", "bater", "teto", "contato", "fechar", "juiz", "batida", "testar", "comenta", "numero", "segue", "1", "4", "no1", "no2", "no3", "no4", "no5"]);
const norm = (w) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const NUMS = { um: "1", dois: "2", tres: "3", quatro: "4", cinco: "5", dez: "10" };
const buildChunks = (words) => {
  const toks = [];
  const tail = (w) => (/[.,!?:;]$/.test(w.w) ? w.w.slice(-1) : "");
  const nn = (k) => (words[k] ? norm(words[k].w) : "");
  for (let k = 0; k < words.length; k++) {
    const x = words[k], n = norm(x.w);
    const push = (t, j, key = true) => { toks.push({ t: t + tail(words[j]), s: x.s, e: words[j].e, key }); k = j; };
    if (n === "sessenta" && nn(k + 1) === "e" && nn(k + 2) === "um") { push("61", k + 2); continue; }
    if (n === "seis" && nn(k + 1) === "ponto" && nn(k + 2) === "dois") { push("6.2", k + 2); continue; }
    if (n === "tres" && nn(k + 1) === "dolares") { push("US$ 3", k + 1); continue; }
    if (n === "um" && nn(k + 1) === "quinto") { push("1/5", k + 1); continue; }
    if (n === "um" && nn(k + 1) === "centavo") { push("1 centavo", k + 1); continue; }
    if (n === "realtime" && nn(k + 1) === "um") { push("Realtime 1", k + 1); continue; }
    if (n === "a" && nn(k + 1) === "i") { push("AI", k + 1); continue; }
    if (n === "arroba" && nn(k + 1) === "phanter") { let j = k + 1; while (j < words.length && nn(j) !== "creative") j++; push("@phanteraicreative", j); continue; }
    if (n === "numero" && NUMS[nn(k + 1)]) { push("Nº " + NUMS[nn(k + 1)], k + 1); continue; }
    if (n === "meio" && nn(k + 1) === "ponto") { push("meio ponto", k + 1); continue; }
    if (NUMS[n] && n !== "um") { push(NUMS[n], k); continue; }
    toks.push({ t: x.w, s: x.s, e: x.e });
  }
  const chunks = []; let cur = [];
  toks.forEach((tk) => {
    cur.push(tk);
    const len = cur.map((c) => c.t).join(" ").length;
    if (cur.length >= 3 || len > 14 || /[.,!?:;]$/.test(tk.t) || /\.\.\.$/.test(tk.t)) { chunks.push(cur); cur = []; }
  });
  if (cur.length) chunks.push(cur);
  return chunks;
};

const Legendas = ({ chunks, fr }) => {
  const t = fr / FPS;
  let ci = -1;
  chunks.forEach((c, i) => { if (c[0].s <= t + 0.02) ci = i; });
  if (ci < 0) return null;
  const chunk = chunks[ci];
  if (t > chunk[chunk.length - 1].e + 0.8) return null;
  const p = pop(fr, Math.round(chunk[0].s * FPS), 15);
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 1560, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 18, transform: `scale(${0.85 + 0.15 * p})`, zIndex: 9 }}>
      {chunk.map((w, i) => {
        const shown = w.t.replace(/\.\.\.$/, "").replace(/[,!?:;…"]+$/g, "").replace(/\.$/, "");
        const key = w.key || KEY.has(norm(shown));
        return key
          ? <span key={i} style={{ fontFamily: lora, fontStyle: "italic", fontWeight: 500, fontSize: 82, color: "#fff", background: PINK, padding: "0 18px", borderRadius: 14, lineHeight: 1.2, whiteSpace: "nowrap" }}>{shown}</span>
          : <span key={i} style={{ fontFamily: inter, fontWeight: 800, fontSize: 78, color: "#fff", lineHeight: 1.2, textShadow: "0 4px 22px rgba(0,0,0,0.9)", whiteSpace: "nowrap" }}>{shown}</span>;
      })}
    </div>
  );
};

export const ShortResumoSemana29 = ({ words, endSec }) => {
  const fr = useCurrentFrame();
  W = {}; (words || []).forEach((x) => { W[x.i] = x; });
  if (!words || !words.length) return <AbsoluteFill style={{ background: "#0b0618" }} />;
  const end = Math.round(endSec * FPS);
  const B = [0, at(28), at(70), at(113), at(147), at(190), at(243), end];
  const scenes = [Hook, Item1, Item2, Item3, Item4, Item5, CTA];
  const chunks = buildChunks(words);
  const S = (from, src, v, d = 20) => <Sequence key={src + from} from={Math.max(0, from)} durationInFrames={d}><Audio src={staticFile(`sfx/${src}.mp3`)} volume={v} /></Sequence>;
  return (
    <AbsoluteFill>
      <Fundo fr={fr} />
      <Logo fr={fr} />
      {scenes.map((Sc, k) => <Bloco key={k} first={k === 0} fr={fr} a={B[k]} b={B[k + 1]}><Sc fr={fr} /></Bloco>)}
      <Reacao fr={fr} a={0} b={at(9)} pose="surpresa" top={1250} />
      <Reacao fr={fr} a={at(226)} b={at(233)} pose="apontando" top={1230} left />
      <Reacao fr={fr} a={at(252)} b={end} pose="comemorando" top={1180} left />
      <Legendas chunks={chunks} fr={fr} />
      <Audio src={f("audio/narracao.mp3")} />
      <Audio src={staticFile(MUSIC)} loop volume={0.2} />
      {S(0, "whoosh", 1, 30)}
      {S(0, "error", 0.5, 15)}
      {S(0, "riser", 0.3)}
      {S(at(4), "pop", 0.8)}
      {S(at(8), "ding", 0.4, 15)}
      {S(at(10), "whoosh", 0.8, 30)}
      {S(135, "error", 0.45, 15)}
      {S(at(24), "pop", 0.5)}
      {B.slice(1, -1).map((b) => S(b - 4, "whoosh", 0.35))}
      {[at(41), at(45), at(55), at(80), at(91), at(119), at(139), at(162), at(166), at(196), at(204), at(208), at(218), at(221)].map((b) => S(b, "pop", 0.3, 15))}
      {[at(42), at(58) + 4, at(100), at(110), at(144) + 6, at(180), at(225), at(242)].map((b) => S(b, "ding", 0.32))}
      {[at(62), at(98), at(100) + 6, at(132)].map((b) => S(b, "coin", 0.3, 20))}
      {[at(170), at(228)].map((b) => S(b, "whoosh", 0.45))}
      {S(at(251) + 4, "ding", 0.45)}
    </AbsoluteFill>
  );
};

export const CapaResumoSemana29 = () => (
  <AbsoluteFill>
    <Fundo fr={40} />
    <Logo fr={999} />
    <div style={{ position: "absolute", top: 300, left: 40, right: 40, textAlign: "center" }}>
      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 96, color: "#fff", lineHeight: 1.05, letterSpacing: -2 }}>Fechou o notebook...</div>
      <div style={{ display: "inline-block", marginTop: 26, fontFamily: lora, fontStyle: "italic", fontSize: 118, color: "#fff", background: PINK, padding: "0 40px", borderRadius: 26, transform: "rotate(-3deg)" }}>a IA continua</div>
      <div style={{ fontFamily: lora, fontStyle: "italic", fontSize: 54, color: BODY, marginTop: 34 }}>5 notícias de IA em 2 minutos</div>
    </div>
    <div style={{ position: "absolute", top: 960, left: 0, right: 0, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 28, padding: "0 90px", boxSizing: "border-box" }}>
      {[["1", "💎"], ["2", "☀️"], ["3", "🎙️"], ["4", "💻"], ["5", "🔒"]].map(([n, ic], k) => (
        <div key={k} style={{ width: k < 3 ? 270 : 400, height: 250, borderRadius: 30, background: k === 4 ? PINKA(0.25) : WIN, border: `4px solid ${k === 4 ? PINK : PINKA(0.45)}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: k === 4 ? `0 0 80px ${PINKA(0.7)}` : "none" }}>
          <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 100, color: "#fff", lineHeight: 1 }}>{n}</div>
          <div style={{ fontSize: 70 }}>{ic}</div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);
