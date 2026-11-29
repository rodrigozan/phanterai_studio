import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadLora } from "@remotion/google-fonts/Lora";

// Reel 29/11/2026 07:00 — "Como eu começaria um negócio de uma pessoa só com IA" (kit para vender sem funcionário).
// Fatos conferidos nas fontes primárias (cópias em fontes/):
// Mercatus (17/07/2026): pedidos de abertura tipo "sem funcionário" nos setores expostos à IA, EUA, 1º tri 2024 → 1º tri 2026:
//   221.996 → 281.480 (+26,8%); os tipo "empregador" caíram 6,4%. OpenAI dots: transcrição de entrevista → cortes, notas e
//   rascunho de posts para aprovar. Microsoft MAI Realtime 1: a partir de US$ 0,01 por minuto de áudio, lida com interrupções e
//   sabe esperar a pessoa terminar. OpenAI ChatGPT for Sales (17/11): rascunha o follow-up depois da reunião, apresentações com
//   Canva/Gamma, contratos e orçamentos com DocuSign/PandaDoc, +30 plugins de parceiros. OpenAI Businesses in ChatGPT (10/11,
//   update 19/11): Business Hub, perfil verificado com produtos e preços, Business Agent tira dúvidas, 1,2 bilhão de pessoas por
//   semana; e-commerce e serviços online fora dos EUA podem reivindicar e publicar agentes desde 19/11.
// Tudo é interface recriada em motion: nenhum print, nenhum logo oficial, nada gerado por IA, nenhum crédito na tela.


export const SNS_SLUG = "phanterai/episodes/shorts-reels-tiktok/reel-2026-11-29-0700-negocio-de-1-pessoa-com-ia";
export const SNS_FPS = 30;
const MUSIC = "phanterai/music/Coding_at_Night.mp3";
const SRM_SLUG = SNS_SLUG;
const SRM_FPS = SNS_FPS;
const inter = loadInter("normal", { weights: ["400", "800"] }).fontFamily;
const lora = loadLora("italic", { weights: ["500"] }).fontFamily;
const MONO = "'DejaVu Sans Mono', monospace";

const FPS = SRM_FPS;
const f = (p) => staticFile(`${SRM_SLUG}/${p}`);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const PINK = "rgb(222,64,200)";
const PINKA = (a) => `rgba(222,64,200,${a})`;
const BODY = "rgb(205,202,222)";
const GREY = "rgb(140,136,170)";
const GREEN = "#34D399";
const RED = "#ff5c7a";
const AMBER = "#fbbf24";
const VIOLET = "#b48cff";
const WIN = "rgba(20,14,40,0.94)";
const LINE = "rgba(190,160,255,0.28)";
const TAIL = 1.0;
let W = {};
const at = (i) => (W[i] ? Math.round(W[i].s * FPS) : 0);
const ease = (t) => 1 - Math.pow(1 - t, 3);
const pop = (fr, d, damping = 14) => spring({ frame: fr - d, fps: FPS, config: { damping } });
const lin = (fr, a, b) => interpolate(fr, [a, b], [0, 1], clamp);
const typed = (txt, fr, a, b) => txt.slice(0, Math.round(txt.length * lin(fr, a, b)));
const blink = (fr) => <span style={{ opacity: fr % 16 < 8 ? 1 : 0, color: PINK }}>▍</span>;
const shake = (fr, d, amp = 14) => (fr >= d ? Math.sin(fr * 2.3) * amp * Math.exp(-(fr - d) / 8) : 0);
const count = (fr, a, b, v0, v1) => Math.round(interpolate(fr, [a, b], [v0, v1], { ...clamp, easing: ease }));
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
  <div style={{ position: "absolute", top: 90, width: "100%", textAlign: "center", fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff", letterSpacing: -1, opacity: lin(fr, 160, 175) }}>
    Phanter<span style={{ color: PINK }}>AI</span>
  </div>
);

const Janela = ({ title = "", children, w = 900, h = 760, style = {}, glow }) => (
  <div style={{ width: w, height: h, borderRadius: 30, background: WIN, border: `2px solid ${glow ? PINK : LINE}`, boxShadow: `0 30px 90px rgba(0,0,0,0.6), 0 0 60px ${PINKA(glow ? 0.45 : 0.18)}`, overflow: "hidden", position: "relative", boxSizing: "border-box", ...style }}>
    <div style={{ height: 64, display: "flex", alignItems: "center", gap: 12, padding: "0 26px", borderBottom: "2px solid rgba(190,160,255,0.15)" }}>
      {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}
      <div style={{ fontFamily: MONO, fontSize: 24, color: GREY, marginLeft: 14, whiteSpace: "nowrap" }}>{title}</div>
    </div>
    <div style={{ padding: 28, position: "relative", height: h - 64, boxSizing: "border-box" }}>{children}</div>
  </div>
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
  <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center", zIndex: 5 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "16px 34px 16px 18px", borderRadius: 60, background: WIN, border: `2px solid ${PINKA(0.6)}`, transform: `scale(${0.6 + 0.4 * pop(fr, d, 10)})`, boxShadow: `0 0 50px ${PINKA(0.3)}` }}>
      <div style={{ width: 92, height: 92, borderRadius: 46, background: PINK, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: inter, fontWeight: 800, fontSize: 56, color: "#fff" }}>{n}</div>
      <div style={{ fontSize: 58 }}>{icon}</div>
      <div>
        <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 52, color: "#fff", lineHeight: 1 }}>{t}</div>
        <div style={{ fontFamily: lora, fontStyle: "italic", fontSize: 32, color: BODY, marginTop: 6 }}>{sub}</div>
      </div>
    </div>
  </div>
);

const Stamp = ({ fr, d, children, c = PINK, rot = -8, size = 90, style = {} }) => {
  if (fr < d) return null;
  const p = pop(fr, d, 8);
  return <div style={{ display: "inline-block", fontFamily: inter, fontWeight: 800, fontSize: size, color: c, border: `8px solid ${c}`, borderRadius: 24, padding: "4px 30px", transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: Math.min(1, p * 1.6), background: "rgba(10,6,24,0.85)", whiteSpace: "nowrap", ...style }}>{children}</div>;
};

const Bar = ({ label, v, c, w = 640, h = 70, right, glow, lw = 220 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
    <div style={{ width: lw, fontFamily: inter, fontWeight: 800, fontSize: 38, color: "#fff", textAlign: "right" }}>{label}</div>
    <div style={{ width: w, height: h, borderRadius: h / 2, background: "rgba(255,255,255,0.07)", border: "2px solid rgba(190,160,255,0.25)", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${Math.max(0, Math.min(1, v)) * 100}%`, borderRadius: h / 2, background: c, boxShadow: glow ? `0 0 40px ${c}` : "none" }} />
      {right && <div style={{ position: "absolute", right: 22, top: 0, bottom: 0, display: "flex", alignItems: "center", fontFamily: MONO, fontWeight: 800, fontSize: 34, color: "#fff" }}>{right}</div>}
    </div>
  </div>
);

const Spin = ({ fr, c = AMBER, s = 34 }) => (
  <div style={{ width: s, height: s, borderRadius: s, border: `5px solid rgba(255,255,255,0.15)`, borderTopColor: c, transform: `rotate(${fr * 18}deg)`, boxSizing: "border-box" }} />
);

const Cursor = ({ x, y, fr, click, c = "#fff", s = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, zIndex: 7, transform: `scale(${s})`, transformOrigin: "0 0" }}>
    {click != null && fr >= click && fr < click + 12 && <div style={{ position: "absolute", left: -30, top: -30, width: 60, height: 60, borderRadius: 30, border: `5px solid ${PINK}`, transform: `scale(${0.4 + (fr - click) / 8})`, opacity: 1 - (fr - click) / 12 }} />}
    <div style={{ width: 0, height: 0, borderLeft: "22px solid " + c, borderTop: "14px solid transparent", borderBottom: "14px solid transparent", transform: "rotate(-55deg) translate(-6px,-4px)", filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.7))" }} />
  </div>
);
const Bloco = ({ fr, a, b, children, first }) => {
  if (fr < a - 2 || fr > b + 10) return null;
  const pin = first ? 1 : ease(lin(fr, a - 2, a + 8)), pout = ease(lin(fr, b, b + 10));
  return <AbsoluteFill style={{ opacity: pin * (1 - pout), transform: `translate(${(1 - pin) * 160 - pout * 160}px, 200px) scale(1.04)`, transformOrigin: "50% 250px" }}>{children}</AbsoluteFill>;
};
const Reacao = ({ fr, a, b, pose, top = 1150, left }) => {
  if (fr < a || fr > b + 12) return null;
  const pin = pop(fr, a, 12), pout = ease(lin(fr, b, b + 12));
  const x = 10 - (1 - pin) * 420 - pout * 420;
  return <Img src={staticFile(`phanterai/pantera/${pose}.png`)} style={{ position: "absolute", height: 300, ...(left ? { left: x } : { right: x }), top, zIndex: 8 }} />;
};
export const calculateNegocioSoloMetadata = async () => {
  const wj = await fetch(f("audio/words.json")).then((r) => r.json());
  const words = wj.words.map((w, i) => ({ ...w, i }));
  const end = words[words.length - 1].e;
  return { durationInFrames: Math.ceil((end + TAIL) * FPS), props: { words, endSec: end + TAIL } };
};
const Term = ({ title = "terminal", cmd, fr, a, b, w = 940, h = 230, glow, out = [] }) => (
  <Janela title={title} w={w} h={h} glow={glow}>
    <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 36, color: "#fff", lineHeight: 1.35, wordBreak: "break-all" }}>
      <span style={{ color: GREEN }}>$ </span>{fr < a ? "" : typed(cmd, fr, a, b)}{fr < b + 4 && blink(fr)}
    </div>
    {out.map(([t, d, c = GREY]) => fr >= d && <div key={t} style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: c, marginTop: 8, opacity: lin(fr, d, d + 4) }}>{t}</div>)}
  </Janela>
);
const Slash = ({ fr, d, size = 300 }) => (
  <svg width={size} height={size} style={{ position: "absolute", left: 0, top: 0 }}>
    <line x1={size * 0.1} y1={size * 0.1} x2={size * 0.1 + size * 0.8 * ease(lin(fr, d, d + 6))} y2={size * 0.1 + size * 0.8 * ease(lin(fr, d, d + 6))} stroke={RED} strokeWidth={26} strokeLinecap="round" />
  </svg>
);
const Prog = ({ v, w = 880, c = PINK }) => (
  <div style={{ width: w, height: 44, borderRadius: 22, background: "rgba(255,255,255,0.07)", overflow: "hidden", position: "relative" }}>
    <div style={{ height: "100%", width: `${v * 100}%`, background: `linear-gradient(90deg,#8a2a86,${c})`, borderRadius: 22 }} />
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: 30, color: "#fff" }}>{Math.round(v * 100)}%</div>
  </div>
);

// ---------- peças ----------
const CYAN = "#5ee7ff";
const GOLD = "#ffd166";
// linha de ranking: posição animada (pos pode ser fracionária para "subir" na lista)
const RankRow = ({ pos, label, sub, v, c = "rgba(190,170,255,0.45)", hot, right, fr, w = 900, h = 96, top0 = 0, gap = 112 }) => (
  <div style={{ position: "absolute", left: 0, top: top0 + (pos - 1) * gap, width: w, height: h, display: "flex", alignItems: "center", gap: 18, transform: `scale(${hot ? 1.04 : 1})`, transformOrigin: "50% 50%" }}>
    <div style={{ width: 84, height: 84, borderRadius: 42, background: hot ? PINK : "rgba(255,255,255,0.08)", border: `3px solid ${hot ? PINK : LINE}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff", flexShrink: 0 }}>#{Math.round(pos)}</div>
    <div style={{ flex: 1, height: h, borderRadius: 24, background: hot ? PINKA(0.18) : WIN, border: `3px solid ${hot ? PINK : LINE}`, position: "relative", overflow: "hidden", boxShadow: hot ? `0 0 50px ${PINKA(0.5)}` : "none" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${Math.max(0, Math.min(1, v)) * 100}%`, background: hot ? `linear-gradient(90deg,#8a2a86,${PINK})` : c, opacity: hot ? 0.75 : 0.35 }} />
      {hot && <div style={{ position: "absolute", top: 0, bottom: 0, width: 160, left: ((fr * 14) % 1500) - 300, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)", transform: "skewX(-20deg)" }} />}
      <div style={{ position: "absolute", left: 24, top: 0, bottom: 0, display: "flex", alignItems: "center", gap: 14 }}>
        <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff", whiteSpace: "nowrap" }}>{label}</span>
        {sub && <span style={{ fontFamily: lora, fontStyle: "italic", fontSize: 32, color: BODY, whiteSpace: "nowrap" }}>{sub}</span>}
      </div>
      {right && <div style={{ position: "absolute", right: 24, top: 0, bottom: 0, display: "flex", alignItems: "center", fontFamily: MONO, fontWeight: 800, fontSize: 42, color: "#fff" }}>{right}</div>}
    </div>
  </div>
);
const Tag = ({ fr, d, price, label, c = PINK }) => {
  if (fr < d) return null;
  const p = pop(fr, d, 8);
  const sw = Math.sin((fr - d) / 6) * 10 * Math.exp(-(fr - d) / 50) + Math.sin(fr / 14) * 2;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${(1 - p) * -300}px)` }}>
      <div style={{ width: 4, height: 70, background: "rgba(255,255,255,0.5)" }} />
      <div style={{ transformOrigin: "50% -70px", transform: `rotate(${sw}deg)` }}>
        <div style={{ width: 360, height: 300, borderRadius: "30px 30px 40px 40px", background: c, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative", boxShadow: "0 25px 60px rgba(0,0,0,0.5)" }}>
          <div style={{ position: "absolute", top: 22, width: 30, height: 30, borderRadius: 15, background: "#0b0618" }} />
          <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 120, color: "#fff", lineHeight: 1, marginTop: 30 }}>{price}</div>
          <div style={{ fontFamily: lora, fontStyle: "italic", fontSize: 40, color: "#fff", marginTop: 8 }}>{label}</div>
        </div>
      </div>
    </div>
  );
};
const Confete = ({ fr, d, n = 18 }) => fr >= d && fr < d + 45 && (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    {Array.from({ length: n }, (_, k) => {
      const t = (fr - d) / 45, ang = (k / n) * Math.PI * 2;
      return <div key={k} style={{ position: "absolute", left: 540 + Math.cos(ang) * 520 * ease(t) - 9, top: 560 + Math.sin(ang) * 420 * ease(t) + 300 * t * t, width: 18, height: 28, borderRadius: 4, background: [PINK, GOLD, CYAN, GREEN][k % 4], transform: `rotate(${fr * 12 + k * 40}deg)`, opacity: 1 - t }} />;
    })}
  </AbsoluteFill>
);
const Navegador = ({ url = "cena-3d.html", w = 960, h = 700, glow, children }) => (
  <Janela title={url} w={w} h={h} glow={glow}>
    <div style={{ position: "absolute", left: 14, right: 14, top: 14, bottom: 14 }}>{children}</div>
  </Janela>
);
const Chat = ({ fr, a, b, txt, w = 960, h = 300, glow, enviado, title = "ChatGPT · seu dot", who = "Você" }) => (
  <Janela title={title} w={w} h={h} glow={glow}>
    <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 30, color: GREY, marginBottom: 12 }}>{who}</div>
    <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff", lineHeight: 1.25 }}>{fr < a ? "" : typed(txt, fr, a, b)}{fr < b + 6 && blink(fr)}</div>
    {enviado != null && fr >= enviado && <div style={{ position: "absolute", right: 26, bottom: 22 }}><Pill size={34} c={PINK} bg={PINKA(0.15)}>enviado ↑</Pill></div>}
  </Janela>
);
const Codigo = ({ fr, linhas, w = 960, h = 520, title = "cena-3d.html", glow }) => (
  <Janela title={title} w={w} h={h} glow={glow}>
    {linhas.map(([t, d, c = "#fff", ok], k) => fr >= d && (
      <div key={k} style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontWeight: 800, fontSize: 34, color: c, lineHeight: 1.55, whiteSpace: "nowrap" }}>
        <span style={{ color: GREY, width: 40 }}>{k + 1}</span>
        <span>{typed(t, fr, d, d + Math.max(6, t.length * 0.5))}</span>
        {ok != null && fr >= ok && <span style={{ marginLeft: "auto", width: 46, height: 46, borderRadius: 23, background: GREEN, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, transform: `scale(${pop(fr, ok, 9)})` }}>✓</span>}
      </div>
    ))}
  </Janela>
);
const Slider = ({ label, v, c = PINK, w = 860, right }) => (
  <div style={{ width: w }}>
    <div style={{ display: "flex", justifyContent: "space-between", fontFamily: inter, fontWeight: 800, fontSize: 38, color: "#fff", marginBottom: 14 }}><span>{label}</span><span style={{ fontFamily: MONO, color: c }}>{right}</span></div>
    <div style={{ position: "relative", height: 22, borderRadius: 11, background: "rgba(255,255,255,0.1)" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${v * 100}%`, borderRadius: 11, background: c }} />
      <div style={{ position: "absolute", left: `calc(${v * 100}% - 26px)`, top: -15, width: 52, height: 52, borderRadius: 26, background: "#fff", boxShadow: `0 0 24px ${c}` }} />
    </div>
  </div>
);

// ---------- peças deste reel ----------
// "seu dot": orbe brilhante desenhado em CSS (não é o personagem oficial).
const Orbe = ({ fr, s = 220, on = 1, hot }) => (
  <div style={{ position: "relative", width: s, height: s }}>
    {[0, 1, 2].map((k) => {
      const t = ((fr + k * 20) % 60) / 60;
      return <div key={k} style={{ position: "absolute", inset: -s * 0.5 * t, borderRadius: "50%", border: `${Math.max(3, s * 0.02)}px solid ${PINKA((1 - t) * 0.55 * on)}` }} />;
    })}
    <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `radial-gradient(circle at 35% 30%, #ffd6f6 0%, ${PINK} 38%, #6b2bd9 80%)`, boxShadow: `0 0 ${s * (hot ? 0.6 : 0.35)}px ${PINKA(0.7 * on)}`, transform: `scale(${1 + 0.04 * Math.sin(fr / 6)})`, opacity: 0.4 + 0.6 * on }}>
      {[0.34, 0.6].map((x) => <div key={x} style={{ position: "absolute", left: s * x, top: s * 0.4, width: s * 0.08, height: s * (fr % 90 < 4 ? 0.02 : 0.14), borderRadius: s, background: "#1a0b33" }} />)}
    </div>
  </div>
);
const Check = ({ t, ok, fr, d, size = 38, c = GREEN }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: inter, fontWeight: 800, fontSize: size, color: "#fff", opacity: fr >= d ? 1 : 0.3 }}>
    <div style={{ width: size * 1.3, height: size * 1.3, borderRadius: size, flexShrink: 0, border: `4px solid ${fr >= ok ? c : LINE}`, background: fr >= ok ? c : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.8, transform: `scale(${fr >= ok ? 0.8 + 0.2 * pop(fr, ok, 9) : 1})` }}>{fr >= ok ? "✓" : fr >= d ? <Spin fr={fr} s={size} /> : ""}</div>
    <span style={{ whiteSpace: "nowrap" }}>{t}</span>
  </div>
);
const Relogio = ({ fr, a, b, w = 520 }) => {
  const h = count(fr, a, b, 0, 24 * 60);
  const hh = String(Math.floor(h / 60) % 24).padStart(2, "0"), mm = String(h % 60).padStart(2, "0");
  return <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 120, color: "#fff", width: w, textAlign: "center" }}>{h >= 24 * 60 ? "24h" : `${hh}:${mm}`}</div>;
};


// ---------- peças do kit ----------
const KIT = [["🎬", "conteúdo"], ["☎️", "atendimento"], ["🤝", "vendas"], ["🏪", "vitrine"]];
const Slot = ({ fr, d, icon, label, n, hot, hidden, w = 220, h = 260 }) => (
  <In fr={fr} d={d} dy={140}>
    <div style={{ width: w, height: h, borderRadius: 28, background: hot ? PINKA(0.3) : WIN, border: `4px ${hidden === "vazio" ? "dashed" : "solid"} ${hot ? PINK : LINE}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, transform: `scale(${hot ? 1.12 : 1})`, boxShadow: hot ? `0 0 60px ${PINKA(0.6)}` : "none" }}>
      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 70, color: hidden === "vazio" ? GREY : "#fff", lineHeight: 1 }}>{n}</div>
      <div style={{ fontSize: 76, lineHeight: 1 }}>{hidden ? "❓" : icon}</div>
      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 28, color: hidden ? GREY : BODY }}>{hidden ? "???" : label}</div>
    </div>
  </In>
);
const Pessoas = ({ fr, a, b, n = 60, cols = 12, s = 40 }) => (
  <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${s}px)`, gap: 10 }}>
    {Array.from({ length: n }, (_, k) => {
      const on = lin(fr, a + (k / n) * (b - a), a + (k / n) * (b - a) + 3);
      return <div key={k} style={{ width: s, height: s, borderRadius: s, background: on ? (k % 7 === 3 ? PINK : "rgba(190,170,255,0.75)") : "rgba(255,255,255,0.08)", transform: `scale(${0.4 + 0.6 * on})` }} />;
    })}
  </div>
);
const Onda = ({ fr, on, c = PINK, w = 420, n = 22, h = 90 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 6, height: h, width: w }}>
    {Array.from({ length: n }, (_, k) => {
      const v = on ? 0.2 + 0.8 * Math.abs(Math.sin(fr / 3 + k * 0.9) * Math.cos(fr / 7 + k * 0.4)) : 0.08;
      return <div key={k} style={{ flex: 1, height: h * v, borderRadius: 6, background: c, opacity: on ? 1 : 0.4 }} />;
    })}
  </div>
);
const Balao = ({ fr, d, children, me, c }) => fr >= d && (
  <div style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: 700, fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff", background: c || (me ? PINKA(0.85) : "rgba(255,255,255,0.12)"), padding: "18px 28px", borderRadius: me ? "30px 30px 6px 30px" : "30px 30px 30px 6px", transform: `scale(${0.7 + 0.3 * pop(fr, d, 11)})`, transformOrigin: me ? "100% 100%" : "0 100%" }}>{children}</div>
);

// ---------- 0: gancho ----------
const Hook = ({ fr }) => {
  const dFun = at(2), dPed = at(4), dAbe = at(6), dSub = at(7), d27 = at(9), dSe = at(14), dMinha = at(19), d4 = at(21), dQua = at(25), dLoja = at(28), dMais = at(32), dBi = at(35);
  let big, bigD, size = 140, bg = PINK, rot = -3;
  if (fr < dPed) { big = "sem funcionário?"; bigD = 0; size = 100; }
  else if (fr < dSe) { big = fr >= d27 ? "+26,8%" : "pedidos ↑"; bigD = fr >= d27 ? d27 : dPed; size = fr >= d27 ? 170 : 120; rot = 2; }
  else if (fr < d4) { big = "o meu kit"; bigD = dSe; size = 130; bg = "#5b4a8a"; }
  else if (fr < dQua) { big = "4 IAs"; bigD = d4; size = 170; }
  else if (fr < dMais) { big = "a 4ª…"; bigD = dQua; size = 150; rot = 2; }
  else { big = "+1 bilhão"; bigD = dMais; size = 150; }
  const flash = [dFun, dPed, d27, dSe, d4, dQua, dMais].reduce((s, d) => s + Math.max(0, 1 - Math.abs(fr - d) / 5) * 0.45, 0);
  const zoom0 = interpolate(fr, [0, 8], [1.15, 1], clamp);
  const pct = interpolate(fr, [d27, d27 + 22], [0, 26.8], { ...clamp, easing: ease });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: PINKA(Math.min(0.45, flash)) }} />
      <Big fr={fr} d={bigD} size={size} top={130} rot={rot} bg={bg}>{big}</Big>
      {fr < dPed && (
        <div style={{ position: "absolute", top: 400, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${zoom0}) translateX(${shake(fr, 0, 16) + shake(fr, dFun, 12)}px)` }}>
          <Janela title="sua-empresa · equipe" w={960} h={700} glow>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "16px 34px", borderRadius: 30, background: PINKA(0.2), border: `3px solid ${PINK}` }}>
                <span style={{ fontSize: 70 }}>🧑‍💻</span><span style={{ fontFamily: inter, fontWeight: 800, fontSize: 52, color: "#fff" }}>você</span>
              </div>
              <div style={{ width: 760, height: 4, background: LINE }} />
              <div style={{ display: "flex", gap: 22 }}>
                {["vendas", "suporte", "design", "social"].map((t, k) => {
                  const xd = 3 + k * 5, x = fr >= xd;
                  return (
                    <div key={t} style={{ width: 190, height: 190, borderRadius: 24, border: `4px dashed ${x ? RED : LINE}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, position: "relative", background: x ? "rgba(255,92,122,0.10)" : "transparent" }}>
                      <span style={{ fontSize: 64, opacity: x ? 0.3 : 0.8 }}>🪑</span>
                      <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 28, color: x ? RED : GREY }}>{t}</span>
                      {x && <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: inter, fontWeight: 800, fontSize: 130, color: RED, transform: `scale(${pop(fr, xd, 9)})` }}>✕</div>}
                    </div>
                  );
                })}
              </div>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 56, color: RED, transform: `scale(${1 + 0.25 * Math.max(0, 1 - Math.abs(fr - dFun) / 6)})` }}>funcionários: {fr < 20 ? 4 - Math.min(4, Math.floor((fr - 3) / 5) + 1 > 0 ? Math.floor((fr - 3) / 5) + 1 : 0) : 0}</div>
            </div>
          </Janela>
        </div>
      )}
      {fr >= dPed && fr < dSe && (
        <div style={{ position: "absolute", top: 400, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
          <Janela title="pedidos de abertura · EUA · sem funcionário" w={960} h={560} glow={fr >= d27}>
            <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-end", gap: 120, height: 330 }}>
              {[["2024", 222, dAbe - 6], ["2026", 281, dSub]].map(([y, v, d]) => {
                const g = ease(lin(fr, d, d + 14));
                return (
                  <div key={y} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                    <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 46, color: "#fff", opacity: g }}>{Math.round(v * g)} mil</div>
                    <div style={{ width: 190, height: 260 * (v / 281) * g, borderRadius: "20px 20px 0 0", background: y === "2026" ? `linear-gradient(180deg, ${PINK}, #8a2a86)` : "rgba(190,170,255,0.45)", boxShadow: y === "2026" && g > 0.5 ? `0 0 50px ${PINKA(0.6)}` : "none" }} />
                    <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: BODY }}>{y}</div>
                  </div>
                );
              })}
            </div>
            <div style={{ display: "flex", justifyContent: "center", marginTop: 14 }}>
              {fr >= d27 ? <Pill size={52} c={GREEN}>+{pct.toFixed(1).replace(".", ",")}% em 2 anos</Pill> : <Pill size={40} c={CYAN} bg="rgba(94,231,255,0.12)">setores expostos à IA</Pill>}
            </div>
          </Janela>
          {fr >= d27 + 4 && <Stamp fr={fr} d={d27 + 4} size={50} rot={-3} c={GOLD}>🧰 o kit: 4 IAs · a 4ª é absurda</Stamp>}
        </div>
      )}
      {fr >= dSe && (
        <div style={{ position: "absolute", top: 400, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
          <In fr={fr} d={dMinha}><Pill size={44} c={PINK} bg={PINKA(0.15)}>👤 empresa de 1 pessoa</Pill></In>
          <div style={{ display: "flex", gap: 18, height: 280, alignItems: "center" }}>
            {KIT.map(([ic, lb], n) => {
              const filled = fr >= d4 + n * 3, last = n === 3;
              return <Slot key={n} fr={fr} d={dSe + n * 2} n={n + 1} icon={ic} label={lb} hidden={!filled ? "vazio" : last && fr < dLoja ? "?" : null} hot={last && fr >= dQua} />;
            })}
          </div>
          {fr >= dMais - 4 && (
            <In fr={fr} d={dMais - 4}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, padding: "24px 40px", borderRadius: 30, background: WIN, border: `3px solid ${fr >= dBi ? PINK : LINE}` }}>
                <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 64, color: "#fff" }}>{fr >= dBi + 12 ? "+1 bilhão" : `${count(fr, dMais - 4, dBi + 12, 0, 999)} mi`} 👀</div>
                <Pessoas fr={fr} a={dMais - 4} b={dBi + 12} n={36} cols={12} s={42} />
              </div>
            </In>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 1: conteúdo (dot) ----------
const Etapas = ({ fr, itens }) => (
  <div style={{ display: "flex", gap: 14, justifyContent: "center" }}>
    {itens.map(([t, d, ok]) => (
      <div key={t} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 20px", borderRadius: 30, background: fr >= ok ? "rgba(52,211,153,0.16)" : WIN, border: `3px solid ${fr >= ok ? GREEN : fr >= d ? PINK : LINE}`, fontFamily: inter, fontWeight: 800, fontSize: 32, color: "#fff", transform: `scale(${fr >= ok ? 0.9 + 0.1 * pop(fr, ok, 9) : 1})` }}>
        <span style={{ color: fr >= ok ? GREEN : GREY }}>{fr >= ok ? "✓" : fr >= d ? "●" : "○"}</span>{t}
      </div>
    ))}
  </div>
);
const Item1 = ({ fr }) => {
  const d0 = at(38), dDot = at(42), dTr = at(47), dEnt = at(50), dCor = at(51), dEsc = at(54), dRas = at(58), dPos = at(60), dVoc = at(61), dApr = at(63);
  const fase = fr < dCor ? 0 : fr < dEsc ? 1 : fr < dRas ? 2 : fr < dVoc ? 3 : 4;
  const linhas = ["— Como você começou?", "— Comecei sozinho, com um notebook…", "— E qual foi o maior erro?", "— Demorar pra postar todo dia."];
  return (
    <AbsoluteFill>
      <Header fr={fr} d={d0} n="1" icon="🎬" t="Conteúdo" sub="o dot do ChatGPT" />
      <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        <Etapas fr={fr} itens={[["transcrição", dTr, dCor], ["cortes", dCor, dEsc], ["notas", dEsc, dRas], ["posts", dRas, dVoc]]} />
        <Janela title={["entrevista.txt → seu dot", "cortes.timeline", "notas.md", "posts · rascunho", "aguardando você"][fase]} w={960} h={600} glow={fase === 4}>
          {fase === 0 && (
            <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}><In fr={fr} d={d0 + 4} dy={-200}><div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 28, color: "#fff", background: "rgba(255,255,255,0.1)", border: `2px solid ${LINE}`, borderRadius: 14, padding: "10px 16px", transform: `translateY(${fr >= dTr ? -10 : Math.sin(fr / 5) * 8}px)` }}>📄 entrevista.txt</div></In><In fr={fr} d={d0 + 8}><Orbe fr={fr} s={170} hot={fr >= dDot} /></In></div>
              <div style={{ display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>
                {linhas.map((t, k) => fr >= dTr + k * 4 && <div key={k} style={{ fontFamily: MONO, fontWeight: 800, fontSize: 28, color: k % 2 ? "#fff" : BODY, opacity: lin(fr, dTr + k * 4, dTr + k * 4 + 4), transform: `translateX(${(1 - ease(lin(fr, dTr + k * 4, dTr + k * 4 + 6))) * 80}px)` }}>{t}</div>)}
                {fr >= dEnt && <Pill size={32} c={AMBER} bg="rgba(251,191,36,0.15)">📄 lendo a entrevista…</Pill>}
              </div>
            </div>
          )}
          {fase === 1 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 30, marginTop: 20 }}>
              <div style={{ position: "relative", height: 150, borderRadius: 20, background: "rgba(255,255,255,0.05)", padding: "0 20px", display: "flex", alignItems: "center" }}>
                <Onda fr={fr} on w={860} n={48} h={110} c="rgba(190,170,255,0.6)" />
                {[0.12, 0.45, 0.74].map((x, k) => fr >= dCor + 3 + k * 5 && <div key={k} style={{ position: "absolute", left: 20 + 860 * x, top: -10, width: 150, height: 170, borderRadius: 14, border: `5px solid ${PINK}`, background: PINKA(0.25), transform: `scaleY(${pop(fr, dCor + 3 + k * 5, 10)})` }} />)}
              </div>
              <div style={{ display: "flex", gap: 20, justifyContent: "center" }}>
                {["✂️ corte 1 · 0:42", "✂️ corte 2 · 3:10", "✂️ corte 3 · 7:55"].map((t, k) => fr >= dCor + 3 + k * 5 && <In key={t} fr={fr} d={dCor + 3 + k * 5}><Pill size={30} c={PINK} bg={PINKA(0.15)}>{t}</Pill></In>)}
              </div>
            </div>
          )}
          {fase === 2 && (
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 34, color: "#fff", lineHeight: 1.6 }}>
              {[["# Notas do episódio", dEsc, PINK], ["- como começou sozinho", dEsc + 6], ["- o maior erro: não postar", dEsc + 12], ["- 3 dicas pra quem tá começando", dEsc + 18]].map(([t, d, c = "#fff"]) => fr >= d && <div key={t} style={{ color: c }}>{typed(t, fr, d, d + 8)}</div>)}
            </div>
          )}
          {fase === 3 && (
            <div style={{ display: "flex", gap: 20, justifyContent: "center", marginTop: 10 }}>
              {[["📸", "reel"], ["💼", "post"], ["🧵", "thread"]].map(([ic, t], k) => (
                <In key={t} fr={fr} d={dRas + k * 4} dy={120}>
                  <div style={{ width: 270, height: 400, borderRadius: 24, background: "rgba(255,255,255,0.06)", border: `3px solid ${LINE}`, padding: 20, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 14 }}>
                    <div style={{ fontSize: 60 }}>{ic}</div>
                    {[0.9, 0.7, 0.8, 0.5].map((w, j) => <div key={j} style={{ height: 18, width: `${w * 100 * ease(lin(fr, dRas + k * 4 + j * 2, dRas + k * 4 + j * 2 + 6))}%`, borderRadius: 9, background: j ? "rgba(255,255,255,0.18)" : PINKA(0.7) }} />)}
                    <div style={{ marginTop: "auto" }}><Pill size={26} c={AMBER} bg="rgba(251,191,36,0.15)">rascunho · {t}</Pill></div>
                  </div>
                </In>
              ))}
            </div>
          )}
          {fase === 4 && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30, marginTop: 30, position: "relative" }}>
              <div style={{ display: "flex", gap: 16 }}>{["📸", "💼", "🧵"].map((ic) => <div key={ic} style={{ fontSize: 80, padding: 16, borderRadius: 20, background: fr >= dApr ? "rgba(52,211,153,0.2)" : "rgba(255,255,255,0.06)" }}>{ic}</div>)}</div>
              <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 52, color: "#fff", background: fr >= dApr ? GREEN : PINK, padding: "20px 50px", borderRadius: 22, transform: `scale(${fr >= dApr ? 1 + 0.1 * Math.max(0, 1 - (fr - dApr) / 8) : 1 + 0.04 * Math.sin(fr / 3)})` }}>{fr >= dApr ? "✓ aprovado" : "Aprovar"}</div>
              {fr < dApr + 8 && <Cursor x={560} y={250} fr={fr} click={dApr - 2} />}
              {fr >= dApr + 2 && <Stamp fr={fr} d={dApr + 2} size={50} rot={-4} c={GREEN} style={{ position: "absolute", top: -20, right: 20 }}>você só aprova</Stamp>}
            </div>
          )}
        </Janela>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2: atendimento (MAI Realtime 1) ----------
const Item2 = ({ fr }) => {
  const d0 = at(64), dMai = at(68), dMs = at(72), dConv = at(73), dCli = at(76), dCent = at(79), dMin = at(83), dEsp = at(85), dTer = at(87), dFal = at(89);
  const clienteFala = (fr >= d0 + 6 && fr < dMai) || (fr >= dCli - 4 && fr < dCent) || (fr >= dEsp - 2 && fr < dFal);
  const iaFala = (fr >= dMai && fr < dCli - 4) || (fr >= dCent && fr < dEsp - 2) || fr >= dFal;
  const seg = Math.max(0, fr - d0);
  const tempo = `${String(Math.floor(seg / 30 / 60)).padStart(2, "0")}:${String(Math.floor(seg / 30) % 60).padStart(2, "0")}`;
  const minutos = count(fr, dMin, dMin + 20, 1, 60);
  return (
    <AbsoluteFill>
      <Header fr={fr} d={d0} n="2" icon="☎️" t="Atendimento" sub="MAI Realtime 1 · Microsoft" />
      <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
        <In fr={fr} d={d0 + 4}>
          <Janela title={`ligação · cliente · ${tempo}`} w={960} h={480} glow={iaFala}>
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 32, color: GREY, width: 150 }}>cliente</span>
                <Onda fr={fr} on={clienteFala} c="rgba(190,170,255,0.85)" w={680} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 32, color: PINK, width: 150 }}>{fr >= dMai ? typed("MAI RT 1", fr, dMai, dMai + 8) : "IA"}</span>
                <Onda fr={fr} on={iaFala} c={PINK} w={680} />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 6 }}>
                {fr < dCli - 2 ? <>
                  <Balao fr={fr} d={d0 + 6}>Alô, é da loja? 📞</Balao>
                  <Balao fr={fr} d={dMai} me>Oi! Pode falar 😊</Balao>
                </> : fr < dEsp ? <>
                  <Balao fr={fr} d={dCli - 2}>Vocês entregam amanhã?</Balao>
                  <Balao fr={fr} d={dCent} me>Entregamos, sim! 📦</Balao>
                </> : <>
                  <Balao fr={fr} d={dEsp - 2}>Ah, e se eu não estiver em casa…</Balao>
                  {fr < dFal ? <div style={{ alignSelf: "flex-end" }}><Pill size={34} c={AMBER} bg="rgba(251,191,36,0.15)">⏸ esperando terminar…</Pill></div> : <Balao fr={fr} d={dFal} me>Sem problema, deixo na portaria!</Balao>}
                </>}
              </div>
            </div>
          </Janela>
        </In>
        <div style={{ display: "flex", gap: 30, alignItems: "flex-start", height: 420 }}>
          {fr >= dMs && fr < dCent && <In fr={fr} d={dMs}><Pill size={44} c={CYAN} bg="rgba(94,231,255,0.12)">🪟 Microsoft · fala em tempo real</Pill></In>}
          {fr >= dCent && <Tag fr={fr} d={dCent} price="1¢" label="de dólar/min" />}
          {fr >= dMin && (
            <In fr={fr} d={dMin}>
              <div style={{ marginTop: 90, padding: "24px 34px", borderRadius: 26, background: WIN, border: `3px solid ${fr >= dEsp ? LINE : PINK}`, display: "flex", flexDirection: "column", gap: 10 }}>
                <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 44, color: "#fff" }}>{minutos} min</div>
                <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 56, color: GREEN }}>US$ {(minutos * 0.01).toFixed(2).replace(".", ",")}</div>
              </div>
            </In>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 3: vendas (ChatGPT for Sales) ----------
const Passo = ({ fr, d, ok, icon, t, tool, children, h = 230, start = 0 }) => (
  <In fr={fr} d={d} dx={160} dy={0}>
    <div style={{ width: 960, height: h, borderRadius: 26, background: WIN, border: `3px solid ${fr >= ok ? GREEN : fr >= start ? PINK : LINE}`, boxSizing: "border-box", padding: "20px 28px", display: "flex", gap: 24, boxShadow: fr < ok && fr >= start ? `0 0 40px ${PINKA(0.35)}` : "none", opacity: fr >= start ? 1 : 0.55 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, width: 140 }}>
        <div style={{ fontSize: 70 }}>{icon}</div>
        <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 26, color: fr >= ok ? GREEN : GREY }}>{fr >= ok ? "✓ pronto" : fr >= start ? "fazendo…" : "na fila"}</div>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff" }}>{t}</span>
          {tool && <Pill size={26} c={CYAN} bg="rgba(94,231,255,0.12)">{tool}</Pill>}
        </div>
        {children}
      </div>
    </div>
  </In>
);
const Item3 = ({ fr }) => {
  const d0 = at(90), dGpt = at(94), dEsc = at(97), dFol = at(99), dReu = at(102), dMon = at(103), dCan = at(107), dPre = at(109), dCon = at(111), dDoc = at(113);
  const assin = ease(lin(fr, dDoc - 4, dDoc + 12));
  return (
    <AbsoluteFill>
      <Header fr={fr} d={d0} n="3" icon="🤝" t="Vendas" sub="ChatGPT for Sales" />
      <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        <In fr={fr} d={d0 + 2}><Pill size={36} c={fr >= dGpt ? GREEN : CYAN} bg={fr >= dGpt ? "rgba(52,211,153,0.16)" : "rgba(94,231,255,0.12)"}>{fr >= dGpt ? "🔌 plugin Sales ✓ · +30 parceiros" : "🔌 instalando plugin…"}</Pill></In>
        {(
          <Passo fr={fr} d={d0 + 4} ok={dMon} start={dEsc - 2} icon="✉️" t="follow-up" tool="depois da reunião">
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: BODY, lineHeight: 1.35 }}>{fr >= dEsc - 2 ? typed("Oi, Ana! Obrigado pela reunião. Seguem os próximos passos…", fr, dEsc - 2, dReu + 6) : ""}{fr < dMon && blink(fr)}</div>
          </Passo>
        )}
        {(
          <Passo fr={fr} d={d0 + 7} ok={dPre} start={dMon - 2} icon="🎨" t="apresentação" tool={fr >= dCan - 2 ? "Canva" : null}>
            <div style={{ display: "flex", gap: 14 }}>
              {[0, 1, 2, 3].map((k) => fr >= dMon + 2 + k * 4 && (
                <div key={k} style={{ width: 150, height: 94, borderRadius: 12, background: k === 0 ? `linear-gradient(135deg, ${PINK}, #6b2bd9)` : "rgba(255,255,255,0.10)", border: `2px solid ${LINE}`, transform: `scale(${pop(fr, dMon + 2 + k * 4, 10)})`, display: "flex", alignItems: "flex-end", padding: 10, boxSizing: "border-box" }}>
                  <div style={{ height: 12, width: "70%", borderRadius: 6, background: "rgba(255,255,255,0.6)" }} />
                </div>
              ))}
            </div>
          </Passo>
        )}
        {(
          <Passo fr={fr} d={d0 + 10} ok={dDoc + 12} start={dPre - 2} icon="📝" t="contrato" tool={fr >= dDoc - 4 ? "DocuSign" : null}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, width: 300 }}>
                {[0.9, 0.75, 0.85].map((w, j) => <div key={j} style={{ height: 14, width: `${w * 100 * ease(lin(fr, dPre + j * 3, dCon + j * 3))}%`, borderRadius: 7, background: "rgba(255,255,255,0.2)" }} />)}
              </div>
              <svg width={300} height={90}>
                <path d="M10 60 C 40 10, 60 90, 90 40 S 140 20, 160 55 S 220 70, 290 30" fill="none" stroke={PINK} strokeWidth={6} strokeLinecap="round" strokeDasharray={420} strokeDashoffset={420 * (1 - assin)} />
                <line x1={10} y1={80} x2={290} y2={80} stroke={LINE} strokeWidth={3} />
              </svg>
            </div>
          </Passo>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 4: vitrine (Businesses in ChatGPT) ----------
const PRODUTOS = [["☕", "Caneca personalizada", "R$ 49"], ["🎁", "Kit presente", "R$ 129"], ["👕", "Camiseta", "R$ 89"]];
const Item4 = ({ fr }) => {
  const d0 = at(114), dVit = at(117), dHub = at(119), dEmp = at(122), dEnt = at(123), dProd = at(127), dPre = at(129), dAge = at(132), dDuv = at(135), dCli = at(137), dSao = at(138), dBi = at(140), dSem = at(147);
  const verif = fr >= dEnt;
  return (
    <AbsoluteFill>
      <Header fr={fr} d={d0} n="4" icon="🏪" t="Vitrine" sub="Business Hub · ChatGPT" />
      <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
        {fr < dSao && (
          <In fr={fr} d={d0 + 3}>
            <Janela title={fr < dAge ? "ChatGPT · perfil da empresa" : "ChatGPT · agente da loja"} w={960} h={640} glow={verif}>
              {fr < dAge ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 22, position: "relative" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
                    <div style={{ width: 110, height: 110, borderRadius: 26, background: `linear-gradient(135deg, ${PINK}, #6b2bd9)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 60 }}>🏪</div>
                    <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 54, color: "#fff" }}>Sua Loja {verif && <span style={{ display: "inline-block", color: CYAN, transform: `scale(${pop(fr, dEnt, 8)})` }}>✓</span>}</div>
                    <div style={{ marginLeft: "auto" }}>
                      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 32, color: "#fff", background: verif ? GREEN : PINK, padding: "14px 26px", borderRadius: 18 }}>{verif ? "✓ verificada" : "Reivindicar perfil"}</div>
                    </div>
                  </div>
                  {fr >= dHub && fr < dEnt + 8 && <Cursor x={760} y={60} fr={fr} click={dEmp} />}
                  <div style={{ height: 3, background: LINE }} />
                  {PRODUTOS.map(([ic, n, p], k) => fr >= dProd + k * 3 && (
                    <In key={n} fr={fr} d={dProd + k * 3} dx={120} dy={0}>
                      <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "12px 20px", borderRadius: 18, background: "rgba(255,255,255,0.05)" }}>
                        <span style={{ fontSize: 50 }}>{ic}</span>
                        <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 38, color: "#fff" }}>{n}</span>
                        {fr >= dPre + k * 2 && <span style={{ marginLeft: "auto", fontFamily: MONO, fontWeight: 800, fontSize: 40, color: GREEN, transform: `scale(${pop(fr, dPre + k * 2, 9)})` }}>{p}</span>}
                      </div>
                    </In>
                  ))}
                  {fr < dProd && [0, 1, 2].map((k) => fr >= d0 + 8 + k * 3 && <div key={k} style={{ height: 70, borderRadius: 18, background: "rgba(255,255,255,0.05)", display: "flex", alignItems: "center", gap: 20, padding: "0 20px", opacity: lin(fr, d0 + 8 + k * 3, d0 + 12 + k * 3) }}><div style={{ width: 46, height: 46, borderRadius: 12, background: "rgba(255,255,255,0.1)" }} /><div style={{ width: `${30 + 20 * Math.abs(Math.sin(fr / 10 + k))}%`, height: 20, borderRadius: 10, background: "rgba(255,255,255,0.12)" }} /><span style={{ marginLeft: "auto", fontFamily: MONO, fontWeight: 800, fontSize: 30, color: GREY }}>R$ —</span></div>)}
                  {fr < dProd && fr >= dEnt && <In fr={fr} d={dEnt + 4}><Pill size={32} c={CYAN} bg="rgba(94,231,255,0.12)">🌎 lojas online também fora dos EUA</Pill></In>}
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                    <Orbe fr={fr} s={90} hot />
                    <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff" }}>Agente · Sua Loja ✓</span>
                  </div>
                  <Balao fr={fr} d={dAge + 2} me c="rgba(255,255,255,0.14)">Qual serve pra presente?</Balao>
                  {fr >= dDuv - 2 && <Balao fr={fr} d={dDuv - 2} c={PINKA(0.8)}>{typed("O Kit presente (R$ 129) já vem embalado! 🎁", fr, dDuv - 2, dCli + 8)}</Balao>}
                  {fr >= dCli + 4 && <div style={{ display: "flex", gap: 14 }}><Pill size={30} c={GREEN}>ver produto</Pill><Pill size={30} c={GREEN}>ir para o site</Pill></div>}
                </div>
              )}
            </Janela>
          </In>
        )}
        {fr >= dSao && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26, marginTop: 20, paddingLeft: 120 }}>
            <In fr={fr} d={dSao}>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 120, color: "#fff", textShadow: `0 0 40px ${PINKA(0.8)}` }}>{(count(fr, dSao, dSem, 0, 1200) / 1000).toFixed(1).replace(".", ",")} bi</div>
            </In>
            <In fr={fr} d={dBi}><Pill size={44} c={PINK} bg={PINKA(0.15)}>pessoas por semana no ChatGPT</Pill></In>
            <Pessoas fr={fr} a={dSao} b={dSem} n={60} cols={12} s={46} />
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------- CTA ----------
const Cta = ({ fr }) => {
  const d0 = at(148), dIas = at(150), dQual = at(152), dPri = at(155), dCom = at(156), dK = at(157), dSeg = at(160);
  const hl = fr >= dQual ? Math.floor((fr - dQual) / 7) % 4 : -1;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 230, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <In fr={fr} d={d0}><Pill size={52} c={PINK} bg={PINKA(0.15)}>👤 1 pessoa</Pill></In>
          {fr >= dIas && <In fr={fr} d={dIas}><Pill size={52} c={GREEN}>🤖 4 IAs</Pill></In>}
        </div>
        <div style={{ display: "flex", gap: 16 }}>
          {KIT.map(([ic, lb], n) => <Slot key={n} fr={fr} d={d0 + n * 3} n={n + 1} icon={ic} label={lb} hot={hl === n || (fr >= dPri && n === 0 && hl < 0)} w={200} h={230} />)}
        </div>
        <In fr={fr} d={dQual - 2}><div style={{ fontFamily: inter, fontWeight: 800, fontSize: 64, color: "#fff", textAlign: "center", lineHeight: 1.1 }}>Qual você usaria <span style={{ fontFamily: lora, fontStyle: "italic", background: PINK, padding: "0 18px", borderRadius: 16 }}>primeiro?</span></div></In>
        <In fr={fr} d={dCom - 2}>
          <Janela title="comentários" w={900} h={190} glow={fr >= dK}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ width: 76, height: 76, borderRadius: 38, background: "#5b4a8a" }} />
              <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 64, color: "#fff" }}>{fr >= dK - 2 ? typed("KIT", fr, dK - 2, dK + 4) : ""}{fr < dK + 10 && blink(fr)}</div>
              {fr >= dK + 8 && <span style={{ marginLeft: "auto", fontSize: 64, transform: `scale(${pop(fr, dK + 8, 9)})` }}>❤️</span>}
            </div>
          </Janela>
        </In>
        <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 46, color: "#fff", background: fr >= dSeg ? "rgba(255,255,255,0.15)" : PINK, padding: "22px 44px", borderRadius: 20, transform: `scale(${fr >= dSeg ? pop(fr, dSeg, 9) : 1 + 0.05 * Math.sin(fr / 4)})`, opacity: Math.max(0.35, lin(fr, dCom, dCom + 6)) }}>{fr >= dSeg ? "✓ Seguindo" : "Seguir @phanteraicreative"}</div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- legendas ----------
const KEY = new Set(["funcionario", "pedidos", "abertura", "subiram", "27%", "4 ias", "4ª", "loja", "1 bilhao", "nº 1", "nº 2", "nº 3", "nº 4", "conteudo", "dot", "chatgpt", "transcricao", "entrevista", "cortes", "notas", "posts", "aprova", "atendimento", "mai", "realtime", "microsoft", "1 centavo", "dolar", "espera", "terminar", "vendas", "sales", "follow-up", "reuniao", "apresentacao", "canva", "contrato", "docusign", "vitrine", "business", "hub", "produtos", "precos", "agente", "duvida", "1,2 bilhao", "semana", "1 pessoa", "primeiro", "comenta", "kit", "segue"]);
const norm = (w) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9/ºª%$, -]/g, "").replace(/,$/, "");
const NUMS = { um: "1", dois: "2", tres: "3", quatro: "4", cinco: "5" };
const SHOW = { mai: "MAI", riltaime: "Realtime", for: "for", seils: "Sales", "folou-ap": "follow-up", doquiussain: "DocuSign", biznes: "Business", rab: "Hub" };
const buildChunks = (words) => {
  const toks = [];
  const tail = (w) => (/\.\.\.$/.test(w.w) ? "..." : /[.,!?:;]$/.test(w.w) ? w.w.slice(-1) : "");
  const nn = (k) => (words[k] ? norm(words[k].w) : "");
  for (let k = 0; k < words.length; k++) {
    const x = words[k], n = norm(x.w);
    const push = (t, j, key = true) => { toks.push({ t: t + tail(words[j]), s: x.s, e: words[j].e, key }); k = j; };
    if (n === "numero" && NUMS[nn(k + 1)]) { push("Nº " + NUMS[nn(k + 1)], k + 1); continue; }
    if (n === "vinte" && nn(k + 1) === "e" && nn(k + 2) === "sete" && nn(k + 4) === "cento") { push("27%", k + 4); continue; }
    if (n === "quatro" && nn(k + 1) === "ias") { push("4 IAs", k + 1); continue; }
    if (n === "quarta") { push("4ª", k); continue; }
    if (n === "um" && nn(k + 1) === "bilhao" && nn(k + 2) === "e" && nn(k + 3) === "duzentos") { push("1,2 bilhão", k + 4); continue; }
    if (n === "um" && nn(k + 1) === "bilhao") { push("1 bilhão", k + 1); continue; }
    if (n === "um" && nn(k + 1) === "centavo") { push("1 centavo", k + 1); continue; }
    if (n === "uma" && nn(k + 1) === "pessoa") { push("1 pessoa", k + 1); continue; }
    if (n === "um" && nn(k - 1) === "riltaime") { toks.push({ t: "1" + tail(x), s: x.s, e: x.e, key: true }); continue; }
    if (SHOW[n]) { toks.push({ t: SHOW[n] + tail(x), s: x.s, e: x.e, key: n !== "for" }); continue; }
    toks.push({ t: x.w, s: x.s, e: x.e });
  }
  const chunks = []; let cur = [];
  toks.forEach((tk) => {
    cur.push(tk);
    const len = cur.map((c) => c.t).join(" ").length;
    if (cur.length >= 3 || len > 14 || /[.,!?:;]$/.test(tk.t)) { chunks.push(cur); cur = []; }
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
        const shown = w.t.replace(/\.\.\.$/, "").replace(/[!?:;…"]+$/g, "").replace(/,$/, "").replace(/^"/, "").replace(/\.$/, "");
        const key = w.key === undefined ? KEY.has(norm(shown).replace(/\./g, "")) : w.key;
        return key
          ? <span key={i} style={{ fontFamily: lora, fontStyle: "italic", fontWeight: 500, fontSize: 82, color: "#fff", background: PINK, padding: "0 18px", borderRadius: 14, lineHeight: 1.2 }}>{shown}</span>
          : <span key={i} style={{ fontFamily: inter, fontWeight: 800, fontSize: 78, color: "#fff", lineHeight: 1.2, textShadow: "0 4px 22px rgba(0,0,0,0.9)" }}>{shown}</span>;
      })}
    </div>
  );
};

export const ShortNegocioSolo = ({ words, endSec }) => {
  const fr = useCurrentFrame();
  W = {}; (words || []).forEach((x) => { W[x.i] = x; });
  if (!words || !words.length) return <AbsoluteFill style={{ background: "#0b0618" }} />;
  const end = Math.round(endSec * FPS);
  const B = [0, at(38), at(64), at(90), at(114), at(148), end];
  const scenes = [Hook, Item1, Item2, Item3, Item4, Cta];
  const chunks = buildChunks(words);
  const S = (from, src, v, d = 20) => <Sequence key={src + from} from={Math.max(0, from)} durationInFrames={d}><Audio src={staticFile(`sfx/${src}.mp3`)} volume={v} /></Sequence>;
  return (
    <AbsoluteFill>
      <Fundo fr={fr} />
      <Logo fr={fr} />
      {scenes.map((Sc, k) => <Bloco key={k} first={k === 0} fr={fr} a={B[k]} b={B[k + 1]}><Sc fr={fr} /></Bloco>)}
      <Reacao fr={fr} a={0} b={at(4)} pose="surpresa" top={1250} />
      <Reacao fr={fr} a={at(138)} b={at(146)} pose="apontando" top={1300} left />
      <Reacao fr={fr} a={at(156)} b={end} pose="comemorando" top={1290} />
      <Legendas chunks={chunks} fr={fr} />
      <Audio src={f("audio/narracao.mp3")} />
      <Audio src={staticFile(MUSIC)} loop volume={0.2} />
      {S(0, "whoosh", 1, 30)}
      {S(0, "error", 0.55, 15)}
      {[0, 3, 6, 9].map((o) => S(at(2) - 4 + o, "pop", 0.3, 15))}
      {S(at(4), "whoosh", 0.8, 30)}
      {S(at(7), "riser", 0.3, 30)}
      {S(at(9), "ding", 0.5)}
      {S(at(9) + 4, "pop", 0.4, 15)}
      {S(at(14), "whoosh", 0.6, 30)}
      {[0, 3, 6, 9].map((o) => S(at(21) + o, "pop", 0.3, 15))}
      {S(at(25), "error", 0.35, 15)}
      {S(at(28), "ding", 0.4)}
      {S(at(32), "riser", 0.25, 30)}
      {B.slice(1, -1).map((b) => S(b - 4, "whoosh", 0.35))}
      {S(at(47), "pop", 0.35, 15)}
      {[0, 5, 10].map((o) => S(at(51) + 3 + o, "pop", 0.3, 15))}
      {S(at(58), "pop", 0.35, 15)}
      {S(at(63), "ding", 0.45)}
      {S(at(76) - 2, "pop", 0.3, 15)}
      {S(at(79), "coin", 0.5, 15)}
      {S(at(85), "pop", 0.3, 15)}
      {S(at(89), "ding", 0.4)}
      {S(at(97), "pop", 0.3, 15)}
      {S(at(103), "pop", 0.3, 15)}
      {S(at(109), "pop", 0.3, 15)}
      {S(at(113) + 10, "ding", 0.45)}
      {S(at(123), "ding", 0.4)}
      {[0, 3, 6].map((o) => S(at(127) + o, "pop", 0.3, 15))}
      {S(at(132), "whoosh", 0.4, 20)}
      {S(at(138), "riser", 0.3, 30)}
      {S(at(147), "ding", 0.5)}
      {S(at(157) + 4, "pop", 0.4, 15)}
      {S(at(160), "ding", 0.45)}
    </AbsoluteFill>
  );
};

export const CapaNegocioSolo = () => (
  <AbsoluteFill>
    <Fundo fr={40} />
    <Logo fr={999} />
    <div style={{ position: "absolute", top: 300, left: 40, right: 40, textAlign: "center" }}>
      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 104, color: "#fff", lineHeight: 1.04, letterSpacing: -2 }}>Negócio de</div>
      <div style={{ display: "inline-block", fontFamily: lora, fontStyle: "italic", fontSize: 128, color: "#fff", background: PINK, padding: "0 40px", borderRadius: 26, transform: "rotate(-3deg)", margin: "16px 0" }}>1 pessoa só</div>
      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 104, color: "#fff", lineHeight: 1.04, letterSpacing: -2 }}>com 4 IAs</div>
    </div>
    <div style={{ position: "absolute", top: 900, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18 }}>
      {KIT.map(([ic, lb], n) => <Slot key={n} fr={99} d={0} n={n + 1} icon={ic} label={lb} hot={n === 3} />)}
    </div>
    <div style={{ position: "absolute", top: 1260, width: "100%", textAlign: "center" }}><Pill size={50} c={GREEN}>vender sem funcionário</Pill></div>
  </AbsoluteFill>
);
