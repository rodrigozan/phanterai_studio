import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadLora } from "@remotion/google-fonts/Lora";

// Reel 03/12/2026 07:00 — tutorial "Claude Projects": instruções e arquivos em 4 passos.
// Fonte primária (conferida em 03/12/2026): support.claude.com/en/articles/9519177 (How can I create and manage projects?) e /9517075 (What are projects?).
// Fatos: Projects está em Menu > "Projects" (claude.ai/projects); "+ New Project" no canto superior direito; nome e descrição (o Claude NÃO tem acesso a eles);
// se aparecer "Project coordinator", desligar para criar o projeto clássico; "+" adiciona arquivos ao conhecimento do projeto; "Set project instructions" -> "Save instructions";
// o contexto não é compartilhado entre os chats do projeto, só o que está no conhecimento; grátis: até 5 projetos.
// Estrutura: erro e correção (campos que o Claude não lê -> onde o contexto realmente vai, em 4 passos -> a pegadinha do contexto entre chats).
// Tudo é interface recriada em motion (exemplo fictício "Loja da Lia"): nenhum print, nada gerado por IA, nenhum crédito na tela.

export const CP_SLUG = "phanterai/episodes/reel-2026-12-03-0700-claude-projects-instrucoes-e-arquivos";
export const CP_FPS = 30;
const MUSIC = "phanterai/music/Coding_at_Night.mp3";
const FPS = CP_FPS;
const f = (p) => staticFile(`${CP_SLUG}/${p}`);
const inter = loadInter("normal", { weights: ["400", "800"] }).fontFamily;
const lora = loadLora("italic", { weights: ["500"] }).fontFamily;
const MONO = "'DejaVu Sans Mono', monospace";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const PINK = "rgb(222,64,200)";
const PINKA = (a) => `rgba(222,64,200,${a})`;
const BODY = "rgb(205,202,222)";
const GREY = "rgb(140,136,170)";
const GREEN = "#34D399";
const RED = "#ff5c7a";
const AMBER = "#fbbf24";
const VIOLET = "#b48cff";
const CYAN = "#5ee7ff";
const WIN = "rgba(20,14,40,0.94)";
const LINE = "rgba(190,160,255,0.28)";
const TAIL = 1.0;
let W = {};
const at = (i) => (W[i] ? Math.round(W[i].s * FPS) : 0);
const ease = (t) => 1 - Math.pow(1 - t, 3);
const pop = (fr, d, damping = 14) => spring({ frame: fr - d, fps: FPS, config: { damping } });
const lin = (fr, a, b) => interpolate(fr, [a, b], [0, 1], clamp);
const typed = (txt, fr, a, b) => { const ch = Array.from(txt); return ch.slice(0, Math.round(ch.length * lin(fr, a, b))).join(""); };
const shake = (fr, d, amp = 14) => (fr >= d ? Math.sin(fr * 2.3) * amp * Math.exp(-(fr - d) / 8) : 0);
const In = ({ fr, d, children, dy = 50, dx = 0, style = {}, damping = 13 }) => {
  const p = pop(fr, d, damping);
  if (fr < d) return null;
  return <div style={{ opacity: Math.min(1, p * 1.4), transform: `translate(${(1 - p) * dx}px, ${(1 - p) * dy}px) scale(${0.85 + 0.15 * p})`, ...style }}>{children}</div>;
};
const flashAt = (fr, ds) => ds.reduce((s, d) => s + Math.max(0, 1 - Math.abs(fr - d) / 5) * 0.45, 0);
const Caret = ({ fr }) => <span style={{ opacity: fr % 16 < 8 ? 1 : 0, color: PINK }}>▍</span>;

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
const Card = ({ children, w = 960, h, glow, c, style = {} }) => {
  const fr = useCurrentFrame();
  return (
    <div style={{ width: w, height: h, borderRadius: 28, background: WIN, border: `3px solid ${c || (glow ? PINK : LINE)}`, boxShadow: glow ? `0 0 50px ${PINKA(0.4)}` : "none", boxSizing: "border-box", padding: "22px 30px", position: "relative", overflow: "hidden", ...style }}>
      {glow && <div style={{ position: "absolute", top: 0, bottom: 0, left: ((fr * 22) % (w + 300)) - 200, width: 140, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.10), transparent)", transform: "skewX(-18deg)", pointerEvents: "none" }} />}
      {children}
    </div>
  );
};
const Big = ({ children, fr, d, top = 220, bg = PINK, rot = 0, size = 150 }) => (
  <div style={{ position: "absolute", top, width: "100%", textAlign: "center", zIndex: 6, transform: `scale(${d <= 0 ? interpolate(fr, [0, 8], [1.15, 1], clamp) : 0.55 + 0.45 * pop(fr, d, 9)})` }}>
    <span style={{ display: "inline-block", fontFamily: lora, fontStyle: "italic", fontSize: size, color: "#fff", background: bg, padding: "0 42px", borderRadius: 30, transform: `rotate(${rot}deg)`, whiteSpace: "nowrap", boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}>{children}</span>
  </div>
);
const Pill = ({ children, bg = "rgba(52,211,153,0.16)", c = GREEN, size = 40, style = {} }) => (
  <span style={{ display: "inline-block", fontFamily: inter, fontWeight: 800, fontSize: size, color: c, background: bg, border: `2px solid ${c}`, padding: "8px 26px", borderRadius: 40, whiteSpace: "nowrap", ...style }}>{children}</span>
);
const Header = ({ fr, d, icon, t, sub, c = PINK }) => (
  <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center", zIndex: 5 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "16px 38px 16px 22px", borderRadius: 60, background: WIN, border: `2px solid ${c}`, transform: `scale(${0.6 + 0.4 * pop(fr, d, 10)})`, boxShadow: `0 0 50px ${c}55` }}>
      <div style={{ fontSize: 64 }}>{icon}</div>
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


export const calculateClaudeProjetosMetadata = async () => {
  const wj = await fetch(f("audio/words.json")).then((r) => r.json());
  const words = wj.words.map((w, i) => ({ ...w, i }));
  const end = words[words.length - 1].e;
  return { durationInFrames: Math.ceil((end + TAIL) * FPS), props: { words, endSec: end + TAIL } };
};

// ---------- peças de interface ----------
const Cursor = ({ fr, pts, clicks = [] }) => {
  if (fr < pts[0][0]) return null;
  const xs = pts.map((p) => p[0]);
  const x = interpolate(fr, xs, pts.map((p) => p[1]), clamp), y = interpolate(fr, xs, pts.map((p) => p[2]), clamp);
  const down = clicks.some((c) => fr >= c && fr < c + 4);
  return (
    <div style={{ position: "absolute", left: x, top: y, zIndex: 30, pointerEvents: "none", transform: `scale(${down ? 0.82 : 1})` }}>
      {clicks.map((c) => (fr >= c && fr < c + 12 ? <div key={c} style={{ position: "absolute", left: -34, top: -34, width: 68, height: 68, borderRadius: 34, border: `7px solid ${PINK}`, transform: `scale(${0.3 + ((fr - c) / 12) * 1.5})`, opacity: 1 - (fr - c) / 12 }} /> : null))}
      <svg width={74} height={74} viewBox="0 0 24 24" style={{ filter: "drop-shadow(0 6px 10px rgba(0,0,0,.6))" }}><path d="M3 2 L3 19 L8 14.5 L11.5 22 L14.5 20.5 L11 13.5 L18 13.5 Z" fill="#fff" stroke="#111" strokeWidth={1.2} strokeLinejoin="round" /></svg>
    </div>
  );
};
const Btn = ({ children, c = PINK, w, h = 92, fill = true, pressed, size = 38, style = {} }) => (
  <div style={{ width: w, height: h, borderRadius: 24, background: fill ? c : "transparent", border: `4px solid ${c}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: inter, fontWeight: 800, fontSize: size, color: "#fff", whiteSpace: "nowrap", boxSizing: "border-box", transform: `scale(${pressed ? 0.94 : 1})`, boxShadow: `0 0 ${pressed ? 50 : 22}px ${c}66`, ...style }}>{children}</div>
);
const Passo = ({ fr, d, n, t, c = PINK }) => (
  <div style={{ position: "absolute", top: 120, left: 0, right: 0, display: "flex", justifyContent: "center", zIndex: 6 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "12px 40px 12px 14px", borderRadius: 60, background: WIN, border: `3px solid ${c}`, boxShadow: `0 0 40px ${c}55`, transform: `scale(${0.6 + 0.4 * pop(fr, d, 10)})` }}>
      <div style={{ width: 84, height: 84, borderRadius: 42, background: c, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: inter, fontWeight: 800, fontSize: 56, color: "#fff" }}>{n}</div>
      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 54, color: "#fff" }}>{t}</div>
    </div>
  </div>
);
const Field = ({ label, text, fr, a, b, glow, blocked, bd, h = 100, sub, eye }) => {
  const txt = a == null ? (text || "") : typed(text || "", fr, a, b);
  const bk = blocked && fr >= bd;
  return (
    <div style={{ position: "relative" }}>
      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 36, color: BODY, marginBottom: 10 }}>{label}{sub && <span style={{ fontWeight: 400, color: GREY }}> {sub}</span>}</div>
      <div style={{ height: h, borderRadius: 22, background: "rgba(255,255,255,0.06)", border: `4px solid ${bk ? RED : glow ? PINK : LINE}`, boxShadow: glow || bk ? `0 0 ${bk ? 40 : 30}px ${bk ? "rgba(255,92,122,0.5)" : PINKA(0.5)}` : "none", display: "flex", alignItems: "flex-start", padding: "22px 26px", boxSizing: "border-box", fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff", transform: `translateX(${bk ? shake(fr, bd, 12) : 0}px)` }}>
        {txt}{a != null && fr >= a && fr < (b ?? 0) + 4 && <Caret fr={fr} />}
        <div style={{ position: "absolute", right: 22, top: 62, fontSize: 56 }}>{bk ? <span style={{ filter: "grayscale(0.2)" }}>🙈</span> : eye ? <span style={{ opacity: Math.floor(fr / 4) % 2 ? 1 : 0.55, transform: "scale(1.05)" }}>👀</span> : ""}</div>
      </div>
    </div>
  );
};
const Bubble = ({ who, children, fr, d, w = 760, c, style = {} }) => {
  if (fr < d) return null;
  const me = who === "eu";
  return (
    <In fr={fr} d={d} dy={30} style={{ alignSelf: me ? "flex-end" : "flex-start", ...style }}>
      <div style={{ maxWidth: w, borderRadius: 30, borderTopRightRadius: me ? 6 : 30, borderTopLeftRadius: me ? 30 : 6, background: me ? PINKA(0.22) : "rgba(255,255,255,0.08)", border: `3px solid ${c || (me ? PINK : LINE)}`, padding: "18px 26px", fontFamily: inter, fontWeight: 800, fontSize: 42, color: "#fff", lineHeight: 1.18 }}>{children}</div>
    </In>
  );
};
const Tag = ({ fr, d, children, c = GREEN, size = 38 }) => (fr >= d ? <In fr={fr} d={d} dy={24}><Pill size={size} c={c} bg={`${c}26`}>{children}</Pill></In> : null);
const FileRow = ({ fr, d, ic, name, kb, c }) => {
  if (fr < d) return null;
  const ok = fr >= d + 9;
  return (
    <In fr={fr} d={d} dx={-200} dy={0}>
      <div style={{ height: 120, borderRadius: 26, background: WIN, border: `4px solid ${ok ? GREEN : LINE}`, display: "flex", alignItems: "center", gap: 22, padding: "0 28px", boxSizing: "border-box", boxShadow: ok ? "0 0 36px rgba(52,211,153,0.35)" : "none" }}>
        <div style={{ width: 70, height: 70, borderRadius: 18, background: `${c}33`, border: `3px solid ${c}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40 }}>{ic}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 36, color: "#fff" }}>{name}</div>
          <div style={{ marginTop: 8, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.1)" }}><div style={{ width: `${lin(fr, d, d + 9) * 100}%`, height: "100%", borderRadius: 5, background: GREEN }} /></div>
        </div>
        <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 46, color: GREEN, opacity: ok ? 1 : 0 }}>✓</div>
      </div>
    </In>
  );
};
const ReplyBrand = "Oi, gente! 💅 Hoje tem esmaltação em gel por R$ 50. Chama no direct!";

// ---------- 0: gancho ----------
const Hook = ({ fr }) => {
  const d1 = at(1), d3 = at(3), d5 = at(5), d7 = at(7), d11 = at(11), d14 = at(14), d15 = at(15), d17 = at(17), d19 = at(19), d20 = at(20), d24 = at(24), d26 = at(26), d27 = at(27);
  let big = "2 campos", bigD = 0, size = 190, bg = PINK, rot = -3;
  if (fr >= at(4) && fr < d5) { big = "Claude"; bigD = at(4); size = 190; rot = 2; bg = "#5b4a8a"; }
  else if (fr >= d5 && fr < d7) { big = "nunca lê!"; bigD = d5; size = 190; rot = 2; }
  else if (fr >= d7 && fr < d19) { big = ""; }
  else if (fr >= d19 && fr < d20 + 4) { big = "de graça"; bigD = d19; size = 150; rot = -2; bg = "#2a9d78"; }
  else if (fr >= d20 + 4) { big = "quais?"; bigD = d24 - 2; size = 190; rot = 2; }
  const flash = flashAt(fr, [0, d1 + 4, at(4), d5, d7, d19, d24, d26]);
  const zoom0 = interpolate(fr, [0, 8], [1.15, 1], clamp);
  const blocked = fr >= d5;
  const tw = fr >= d19 ? Math.sin((fr - d19) / 3) * 10 * Math.exp(-(fr - d19) / 40) : 0;
  const bld = fr >= d24 ? (Math.floor(fr / 5) % 2 === 0) : false;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: PINKA(Math.min(0.45, flash)) }} />
      {big && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 400, transformOrigin: "50% 300px", transform: `scale(${1 + 0.09 * [d1, d3, d5 + 0].reduce((m, d) => Math.max(m, fr >= d && fr < d + 14 ? Math.exp(-(fr - d) / 4) : 0), 0)})` }}>
          <Big fr={fr} d={bigD} size={size} top={130} rot={rot} bg={bg}>{big}</Big>
        </div>
      )}
      {fr < d7 && (
        <div style={{ position: "absolute", top: 430, left: 60, transform: `scale(${zoom0}) translateX(${shake(fr, 0, 14)}px)` }}>
          <Janela title="New project" w={960} h={760} glow>
            <Field label="Nome" text="Loja da Lia" fr={fr} glow={fr >= d1} blocked bd={d5} eye />
            <div style={{ height: 22 }} />
            <Field label="Descrição" text="posts do Instagram" fr={fr} glow={fr >= d3} blocked bd={d5 + 6} h={170} eye />
            {fr < d5 && <div style={{ position: "absolute", left: 0, right: 0, top: (fr * 38) % 600, height: 90, background: "linear-gradient(180deg, transparent, rgba(222,64,200,0.32), transparent)" }} />}
            <div style={{ position: "absolute", left: 28, right: 28, bottom: 24, display: "flex", justifyContent: "center" }}>
              {fr >= d5 + 4 ? <Stamp fr={fr} d={d5 + 4} c={RED} size={56} rot={-3}>Claude não lê</Stamp> : <Pill size={44} c={VIOLET} bg="rgba(180,140,255,0.14)">✍️ você escreve aqui</Pill>}
            </div>
          </Janela>
        </div>
      )}
      {fr >= d7 && fr < d20 + 4 && (
        <div style={{ position: "absolute", top: 400, left: 60, transform: `translateX(${shake(fr, d7, 14)}px) scale(${interpolate(fr, [d7, d7 + 6], [1.08, 1], clamp)})` }}>
          <Janela title="Loja da Lia · chat novo" w={960} h={700} glow>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <Bubble who="eu" fr={fr} d={d7 + 2}>legenda do post de hoje</Bubble>
              {fr >= d7 + 8 && (
                <In fr={fr} d={d7 + 8} dy={30} style={{ alignSelf: "flex-start" }}>
                  <div style={{ width: 860, borderRadius: 30, borderTopLeftRadius: 6, background: "rgba(52,211,153,0.12)", border: `3px solid ${GREEN}`, padding: "20px 28px", fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff", lineHeight: 1.2, minHeight: 190, boxSizing: "border-box" }}>
                    {typed(ReplyBrand, fr, d7 + 10, d14)}{fr < d14 + 3 && <Caret fr={fr} />}
                  </div>
                </In>
              )}
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 8 }}>
                <Tag fr={fr} d={d14} c={CYAN} size={34}>📎 3 arquivos</Tag>
                <Tag fr={fr} d={d15} c={VIOLET} size={34}>📋 instruções</Tag>
                <Tag fr={fr} d={d17} c={GREEN} size={34}>sem repetir nada ✓</Tag>
              </div>
            </div>
            {fr >= d19 && (
              <div style={{ position: "absolute", right: 30, bottom: 28, transformOrigin: "50% 0%", transform: `rotate(${tw}deg)` }}>
                <div style={{ width: 4, height: 40, background: GREY, margin: "0 auto" }} />
                <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 64, color: GREEN, background: "rgba(52,211,153,0.16)", border: `4px solid ${GREEN}`, borderRadius: 22, padding: "6px 30px" }}>R$ 0</div>
              </div>
            )}
          </Janela>
        </div>
      )}
      {fr >= d20 + 4 && (
        <div style={{ position: "absolute", top: 430, left: 60, transform: `translateX(${shake(fr, d24, 10)}px)` }}>
          <Janela title="New project" w={960} h={760} glow>
            <Field label="Nome" text="Loja da Lia" fr={fr} glow={bld} />
            <div style={{ height: 22 }} />
            <Field label="Descrição" text="posts do Instagram" fr={fr} glow={!bld} h={170} />
            <div style={{ position: "absolute", left: 28, right: 28, bottom: 24, display: "flex", justifyContent: "center" }}>
              <In fr={fr} d={d24} dy={30}><Pill size={48} c={AMBER} bg="rgba(251,191,36,0.15)">🔍 quais são os dois?</Pill></In>
            </div>
          </Janela>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 1: passo 1 ----------
const Passo1 = ({ fr }) => {
  const d28 = at(28), d31 = at(31), d36 = at(36);
  const onProj = fr >= d31 + 2;
  const clickNew = fr >= d36;
  return (
    <AbsoluteFill>
      <Passo fr={fr} d={d28} n="1" t="abra Projects" />
      <div style={{ position: "absolute", top: 260, left: 60 }}>
        <In fr={fr} d={d28} dy={70}>
          <Janela title="claude.ai/projects" w={960} h={820} glow>
            <div style={{ position: "relative", width: 904, height: 700 }}>
              {["💬 Chats", "📁 Projects", "🧩 Artifacts"].map((t, k) => (
                <div key={t} style={{ position: "absolute", left: 0, top: k * 100, width: 230, height: 80, borderRadius: 20, background: k === 1 && onProj ? PINKA(0.3) : "rgba(255,255,255,0.05)", border: `3px solid ${k === 1 && onProj ? PINK : "transparent"}`, display: "flex", alignItems: "center", paddingLeft: 20, fontFamily: inter, fontWeight: 800, fontSize: 32, color: "#fff", boxSizing: "border-box", boxShadow: k === 1 && onProj ? `0 0 30px ${PINKA(0.5)}` : "none" }}>{t}</div>
              ))}
              <div style={{ position: "absolute", left: 260, top: 0, width: 640 }}>
                <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 56, color: "#fff", lineHeight: "84px" }}>Projects</div>
                <div style={{ position: "absolute", left: 340, top: 0, opacity: onProj ? 1 : 0.35 }}><Btn w={300} h={84} pressed={clickNew} size={32}>+ New Project</Btn></div>
                {[0, 1].map((k) => (
                  <div key={k} style={{ position: "absolute", left: 0, top: 130 + k * 210, width: 640, height: 180, borderRadius: 26, background: "rgba(255,255,255,0.05)", border: `3px dashed ${LINE}`, opacity: onProj ? 1 : 0.4 }}>
                    <div style={{ margin: "36px 30px 0", height: 22, width: 300 - k * 80, borderRadius: 11, background: "rgba(255,255,255,0.14)" }} />
                    <div style={{ margin: "24px 30px 0", height: 16, width: 460, borderRadius: 8, background: "rgba(255,255,255,0.08)" }} />
                  </div>
                ))}
              </div>
            </div>
          </Janela>
        </In>
        <Cursor fr={fr} pts={[[d28, 700, 760], [d31 - 1, 143, 232], [d31 + 12, 143, 232], [d36 - 3, 778, 134]]} clicks={[d31 + 2, d36]} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2: passo 2 (os dois campos) ----------
const Passo2 = ({ fr }) => {
  const d37 = at(37), d39 = at(39), d40 = at(40), d41 = at(41), d42 = at(42), d46 = at(46), d47 = at(47), d51 = at(51), d53 = at(53), d55 = at(55), d57 = at(57);
  const tgl = ease(lin(fr, d57, d57 + 6));
  const on = tgl < 0.5;
  return (
    <AbsoluteFill>
      <Passo fr={fr} d={d37} n="2" t="nome e descrição" />
      <div style={{ position: "absolute", top: 260, left: 60 }}>
        <In fr={fr} d={d37} dy={70}>
          <Janela title="New project" w={960} h={860} glow>
            <Field label="Nome" text="Loja da Lia" fr={fr} a={d39} b={d40 + 6} glow={fr >= d42} blocked bd={d47} />
            <div style={{ height: 24 }} />
            <Field label="Descrição" text="posts do Instagram" fr={fr} a={d41} b={d41 + 22} glow={fr >= d42} blocked bd={d47 + 4} h={150} />
            {fr >= d47 && <div style={{ position: "absolute", left: 28, right: 28, top: 430, display: "flex", justifyContent: "center" }}><Stamp fr={fr} d={d47 + 2} c={RED} size={58} rot={-3}>Claude NÃO vê</Stamp></div>}
            {fr >= d53 && (
              <In fr={fr} d={d53} dy={40} style={{ position: "absolute", left: 28, right: 28, top: 540 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 26px", height: 110, borderRadius: 26, border: `4px solid ${on ? AMBER : GREEN}`, background: on ? "rgba(251,191,36,0.12)" : "rgba(52,211,153,0.12)", boxSizing: "border-box" }}>
                  <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff" }}>Project coordinator</div>
                  <div style={{ width: 120, height: 60, borderRadius: 30, background: on ? AMBER : "#2a2148", border: `4px solid ${on ? AMBER : LINE}`, position: "relative" }}><div style={{ position: "absolute", top: 4, left: 4 + (1 - tgl) * 60, width: 44, height: 44, borderRadius: 22, background: "#fff" }} /></div>
                </div>
              </In>
            )}
            {fr >= d57 + 4 && <div style={{ position: "absolute", left: 28, right: 28, top: 670, display: "flex", justifyContent: "center" }}><Stamp fr={fr} d={d57 + 4} c={GREEN} size={40} rot={-2}>clássico ✓</Stamp></div>}
          </Janela>
        </In>
        <Cursor fr={fr} pts={[[d37, 778, 134], [d37 + 9, 480, 188], [d41 - 8, 480, 188], [d41 - 3, 480, 383], [d47 + 10, 480, 383], [d57 - 4, 846, 687]]} clicks={[d37 + 10, d41 - 2, d57]} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- 3: passo 3 (arquivos) ----------
const Passo3 = ({ fr }) => {
  const d58 = at(58), d60 = at(60), d64 = at(64), d65 = at(65), d69 = at(69), d73 = at(73), d74 = at(74), d75 = at(75), d78 = at(78), d80 = at(80);
  const n = [d74, d75, d78].filter((d) => fr >= d).length;
  return (
    <AbsoluteFill>
      <Passo fr={fr} d={d58} n="3" t="suba arquivos" />
      <div style={{ position: "absolute", top: 260, left: 60 }}>
        <In fr={fr} d={d58} dy={70}>
          <Janela title="Loja da Lia · Project knowledge" w={960} h={880} glow>
            <div style={{ position: "relative", width: 904, height: 760 }}>
              <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 52, color: "#fff", lineHeight: "96px" }}>Project knowledge</div>
              <div style={{ position: "absolute", left: 808, top: 0 }}><Btn w={96} h={96} pressed={fr >= d69 && fr < d69 + 5} size={70} style={{ borderRadius: 48 }}>+</Btn></div>
              <div style={{ position: "absolute", left: 0, top: 130, width: 904, display: "flex", flexDirection: "column", gap: 20 }}>
                {fr < d74 && (
                  <div style={{ height: 380, borderRadius: 28, border: `4px dashed ${fr >= d69 ? PINK : LINE}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, fontFamily: lora, fontStyle: "italic", fontSize: 50, color: GREY, boxShadow: fr >= d65 && fr < d69 ? `0 0 ${30 + 20 * Math.sin(fr / 2)}px ${PINKA(0.6)}` : "none" }}>
                    {fr < d60 && "vazio"}
                    {fr >= d60 && fr < d69 && (
                      <div style={{ display: "flex", flexDirection: "column", gap: 16, alignItems: "center" }}>
                        <Tag fr={fr} d={d60} c={CYAN} size={42}>📎 onde ele lê: arquivos</Tag>
                        <Tag fr={fr} d={d64 - 6} c={VIOLET} size={42}>📋 onde ele lê: instruções</Tag>
                      </div>
                    )}
                    {fr >= d69 && "solte os arquivos aqui"}
                  </div>
                )}
                <FileRow fr={fr} d={d74} ic="📄" name="briefing.pdf" c={CYAN} />
                <FileRow fr={fr} d={d75 + 2} ic="📊" name="tabela-de-precos.xlsx" c={GREEN} />
                <FileRow fr={fr} d={d78 + 2} ic="📝" name="guia-de-estilo.docx" c={VIOLET} />
              </div>
              {fr >= d74 && (
                <div style={{ position: "absolute", left: 0, top: 590, width: 904 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontFamily: inter, fontWeight: 800, fontSize: 38, color: BODY, marginBottom: 12 }}><span>conhecimento do projeto</span><span style={{ fontFamily: MONO, color: GREEN }}>{n} arquivos</span></div>
                  <div style={{ height: 26, borderRadius: 13, background: "rgba(255,255,255,0.1)" }}><div style={{ width: `${(n / 3) * 62}%`, height: "100%", borderRadius: 13, background: GREEN, transition: "none" }} /></div>
                </div>
              )}
            </div>
          </Janela>
        </In>
        <Cursor fr={fr} pts={[[d58, 600, 700], [d69 - 4, 884, 140], [d69 + 8, 884, 140], [d73, 500, 560]]} clicks={[d69 + 2]} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- 4: passo 4 (instruções) ----------
const Passo4 = ({ fr }) => {
  const d81 = at(81), d85 = at(85), d87 = at(87), d88 = at(88), d92 = at(92), d94 = at(94);
  const open = fr >= d85 + 3;
  const saved = fr >= d94 + 4;
  const text = "Responda em português. Tom simpático, frases curtas, sem emoji.";
  return (
    <AbsoluteFill>
      <Passo fr={fr} d={d81} n="4" t="instruções" />
      <div style={{ position: "absolute", top: 260, left: 60 }}>
        <In fr={fr} d={d81} dy={70}>
          <Janela title="Loja da Lia · Instructions" w={960} h={880} glow>
            <div style={{ position: "relative", width: 904, height: 760 }}>
              <Btn w={640} h={96} fill={!open} c={open ? LINE : PINK} pressed={fr >= d85 && fr < d85 + 4} size={36}>Set project instructions</Btn>
              {open && (
                <div style={{ position: "absolute", left: 0, top: 130, width: 904 }}>
                  <In fr={fr} d={d85 + 3} dy={30}>
                    <div style={{ height: 380, borderRadius: 26, background: "rgba(255,255,255,0.06)", border: `4px solid ${saved ? GREEN : PINK}`, boxShadow: `0 0 36px ${saved ? "rgba(52,211,153,0.4)" : PINKA(0.45)}`, padding: "26px 30px", boxSizing: "border-box", fontFamily: inter, fontWeight: 800, fontSize: 52, color: "#fff", lineHeight: 1.22 }}>
                      {typed(text, fr, d88, d92 + 4)}{fr < d94 && <Caret fr={fr} />}
                    </div>
                  </In>
                  <div style={{ position: "absolute", left: 480, top: 450 }}><Btn w={424} h={96} c={GREEN} pressed={fr >= d94 + 4 && fr < d94 + 8} size={36}>Save instructions</Btn></div>
                </div>
              )}
              {saved && <div style={{ position: "absolute", left: 0, top: 620, width: 440 }}><Stamp fr={fr} d={d94 + 5} c={GREEN} size={56} rot={-4}>SALVO ✓</Stamp></div>}
            </div>
          </Janela>
        </In>
        <Cursor fr={fr} pts={[[d81, 700, 760], [d85 - 3, 348, 140], [d85 + 9, 348, 140], [d92, 600, 520], [d94 - 1, 720, 720]]} clicks={[d85 + 2, d94 + 3]} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- 5: pronto (resultado) ----------
const Pronto = ({ fr }) => {
  const d95 = at(95), d97 = at(97), d98 = at(98), d100 = at(100), d102 = at(102), d104 = at(104);
  const msg = "Oi, gente! 💅 Hoje tem esmaltação em gel por R$ 50. Chama no direct!";
  return (
    <AbsoluteFill>
      <Big fr={fr} d={d95} size={150} top={130} rot={-3}>pronto!</Big>
      <div style={{ position: "absolute", top: 400, left: 60 }}>
        <In fr={fr} d={d95} dy={70}>
          <Janela title="Loja da Lia · chat novo" w={960} h={720} glow>
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <Bubble who="eu" fr={fr} d={d95 + 6}>legenda do post de hoje</Bubble>
              {fr >= d97 && (
                <In fr={fr} d={d97} dy={30} style={{ alignSelf: "flex-start" }}>
                  <div style={{ width: 860, borderRadius: 30, borderTopLeftRadius: 6, background: "rgba(52,211,153,0.12)", border: `3px solid ${GREEN}`, padding: "20px 28px", fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff", lineHeight: 1.2, minHeight: 190, boxSizing: "border-box" }}>
                    {typed(msg, fr, d97, d102)}{fr < d102 + 3 && <Caret fr={fr} />}
                  </div>
                </In>
              )}
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 8 }}>
                <Tag fr={fr} d={d98} c={CYAN} size={34}>📎 arquivos lidos</Tag>
                <Tag fr={fr} d={d100} c={VIOLET} size={34}>📋 instruções seguidas</Tag>
                <Tag fr={fr} d={d102 + 4} c={PINK} size={34}>sem colar nada ✓</Tag>
                <Tag fr={fr} d={d104 - 12} c={AMBER} size={34}>⚡ resposta na hora</Tag>
              </div>
            </div>
            {fr >= d104 - 4 && <div style={{ position: "absolute", left: 28, right: 28, bottom: 30, display: "flex", justifyContent: "center" }}><Stamp fr={fr} d={d104 - 4} c={GREEN} size={54} rot={-3}>já nasce sabendo</Stamp></div>}
          </Janela>
        </In>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 6: a pegadinha (um chat não passa pro outro) ----------
const Aviso = ({ fr }) => {
  const d105 = at(105), d106 = at(106), d108 = at(108), d113 = at(113), d115 = at(115), d116 = at(116), d120 = at(120), d122 = at(122), d125 = at(125);
  const both = fr >= d125;
  return (
    <AbsoluteFill>
      <Header fr={fr} d={d105} icon="⚠️" t="um aviso" sub="entre chats" c={AMBER} />
      <div style={{ position: "absolute", top: 380, left: 60, display: "flex", flexDirection: "column", gap: 26 }}>
        <In fr={fr} d={d106} dy={60}>
          <Card w={960} h={230} glow>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: PINK, marginBottom: 14 }}>CHAT 1</div>
            <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 46, color: "#fff" }}>{typed("o preço da esmaltação é R$ 50", fr, d106 + 3, d108 + 12)}</div>
          </Card>
        </In>
        {fr >= d108 + 14 && (
          <div style={{ display: "flex", justifyContent: "center", gap: 20, alignItems: "center", height: 70 }}>
            <div style={{ fontSize: 60, opacity: fr < d113 ? 1 : 0.5 }}>⬇️</div>
            {fr >= d113 && <In fr={fr} d={d113} dy={0}><Stamp fr={fr} d={d113} c={RED} size={44} rot={-3}>🧱 não passa</Stamp></In>}
          </div>
        )}
        <In fr={fr} d={d108 + 12} dy={60}>
          <Card w={960} h={340} glow c={both ? GREEN : undefined}>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: PINK, marginBottom: 14 }}>CHAT 2</div>
            <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff" }}>quanto custa a esmaltação?</div>
            {fr >= d113 + 4 && <In fr={fr} d={d113 + 4} dy={20}><div style={{ marginTop: 22, fontFamily: inter, fontWeight: 800, fontSize: 46, color: both ? GREEN : RED }}>{both ? "R$ 50 ✓" : "Não sei 🤷"}</div></In>}
          </Card>
        </In>
        {fr >= d116 && (
          <div style={{ display: "flex", gap: 26, justifyContent: "center", marginTop: 6 }}>
            <In fr={fr} d={d122 - 4} dx={-120} dy={0}><div style={{ fontFamily: inter, fontWeight: 800, fontSize: 48, color: "#fff", background: "rgba(94,231,255,0.14)", border: `4px solid ${CYAN}`, padding: "18px 30px", borderRadius: 28, boxShadow: `0 0 40px rgba(94,231,255,0.35)` }}>📎 arquivos</div></In>
            {fr >= d125 - 2 && <In fr={fr} d={d125 - 2} dx={120} dy={0}><div style={{ fontFamily: inter, fontWeight: 800, fontSize: 48, color: "#fff", background: "rgba(180,140,255,0.14)", border: `4px solid ${VIOLET}`, padding: "18px 30px", borderRadius: 28, boxShadow: `0 0 40px rgba(180,140,255,0.35)` }}>📋 instruções</div></In>}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 7: CTA ----------
const Cta = ({ fr }) => {
  const d126 = at(126), d128 = at(128), d130 = at(130), d131 = at(131), d133 = at(133), d137 = at(137), d139 = at(139);
  const nOn = Math.min(5, Math.max(0, Math.floor((fr - d130) / 5) + (fr >= d130 ? 1 : 0)));
  const saved = fr >= d133 + 4;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 160, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
        <In fr={fr} d={d126}>
          <div style={{ display: "flex", alignItems: "center", gap: 26, padding: "16px 40px", borderRadius: 60, background: WIN, border: `4px solid ${GREEN}`, boxShadow: "0 0 50px rgba(52,211,153,0.4)" }}>
            <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 84, color: GREEN }}>R$ 0</span>
            <span style={{ fontFamily: lora, fontStyle: "italic", fontSize: 54, color: BODY }}>conta grátis</span>
          </div>
        </In>
        <Card w={960} h={310} glow>
          <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: BODY, textAlign: "center", marginTop: 4 }}>projetos na conta grátis</div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 26 }}>
            {Array.from({ length: 5 }, (_, k) => (
              <div key={k} style={{ width: 160, height: 150, borderRadius: 28, background: k < nOn ? PINKA(0.28) : "rgba(255,255,255,0.06)", border: `4px solid ${k < nOn ? PINK : LINE}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 76, boxShadow: k < nOn ? `0 0 36px ${PINKA(0.5)}` : "none", transform: `scale(${k < nOn ? 1 + 0.12 * Math.max(0, 1 - (fr - (d130 + k * 5)) / 6) + (fr > d130 + 30 ? 0.05 * Math.sin(fr / 4 + k * 1.2) : 0) : 1})` }}>{k < nOn ? "📁" : ""}</div>
            ))}
          </div>
          <div style={{ textAlign: "center", marginTop: 16, fontFamily: MONO, fontWeight: 800, fontSize: 42, color: PINK }}>{nOn}/5</div>
        </Card>
        {fr >= d133 && (
          <In fr={fr} d={d133} dy={50}>
            <div style={{ display: "flex", alignItems: "center", gap: 24, width: 700, height: 150, borderRadius: 40, background: saved ? `${PINK}44` : WIN, border: `5px solid ${PINK}`, justifyContent: "center", boxShadow: `0 0 ${saved ? 60 : 24}px ${PINKA(0.6)}`, transform: `scale(${saved ? 1.04 + 0.03 * Math.sin(fr / 3) : 1})` }}>
              <span style={{ fontSize: 80, display: "inline-block", transform: `rotate(${saved ? Math.sin(fr / 4) * 12 : 0}deg)` }}>{saved ? "🔖" : "🏷️"}</span>
              <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 64, color: "#fff" }}>{saved ? "salvo!" : "salvar reel"}</span>
            </div>
          </In>
        )}
        {fr >= d139 && <In fr={fr} d={d139} dy={40}><div style={{ fontFamily: inter, fontWeight: 800, fontSize: 38, color: "#fff", background: PINK, padding: "16px 24px", borderRadius: 20, whiteSpace: "nowrap", transform: `scale(${1 + 0.06 * Math.sin(fr / 3)})`, boxShadow: `0 0 ${30 + 20 * Math.sin(fr / 3)}px ${PINKA(0.7)}` }}>Seguir @phanteraicreative</div></In>}
      </div>
    </AbsoluteFill>
  );
};

// ---------- legendas ----------
const KEY = new Set(["nunca", "le", "campos", "quatro", "graca", "projects", "project", "descricao", "nenhum", "desligue", "arquivos", "instrucoes", "salve", "pronto", "gratis", "cinco", "salva", "contexto", "coordinator", "mais", "aviso", "agora", "claude"]);
const norm = (w) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9+/ -]/g, "").trim();
const buildChunks = (words) => {
  const toks = words.map((x) => ({ t: x.w, s: x.s, e: x.e }));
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
        const key = w.key === undefined ? KEY.has(norm(shown)) : w.key;
        return key
          ? <span key={i} style={{ fontFamily: lora, fontStyle: "italic", fontWeight: 500, fontSize: 82, color: "#fff", background: PINK, padding: "0 18px", borderRadius: 14, lineHeight: 1.2 }}>{shown}</span>
          : <span key={i} style={{ fontFamily: inter, fontWeight: 800, fontSize: 78, color: "#fff", lineHeight: 1.2, textShadow: "0 4px 22px rgba(0,0,0,0.9)" }}>{shown}</span>;
      })}
    </div>
  );
};

export const ShortClaudeProjetos = ({ words, endSec }) => {
  const fr = useCurrentFrame();
  W = {}; (words || []).forEach((x) => { W[x.i] = x; });
  if (!words || !words.length) return <AbsoluteFill style={{ background: "#0b0618" }} />;
  const end = Math.round(endSec * FPS);
  const B = [0, at(28), at(37), at(58), at(81), at(95), at(105), at(126), end];
  const scenes = [Hook, Passo1, Passo2, Passo3, Passo4, Pronto, Aviso, Cta];
  const chunks = buildChunks(words);
  const S = (from, src, v, d = 20) => <Sequence key={src + from} from={Math.max(0, from)} durationInFrames={d}><Audio src={staticFile(`sfx/${src}.mp3`)} volume={v} /></Sequence>;
  return (
    <AbsoluteFill>
      <Fundo fr={fr} />
      <Logo fr={fr} />
      {scenes.map((Sc, k) => <Bloco key={k} first={k === 0} fr={fr} a={B[k]} b={B[k + 1]}><Sc fr={fr} /></Bloco>)}
      <Reacao fr={fr} a={0} b={at(7)} pose="surpresa" top={1250} />
      <Reacao fr={fr} a={at(46)} b={at(52)} pose="apontando" top={1235} left />
      <Reacao fr={fr} a={at(95)} b={at(104)} pose="comemorando" top={1250} />
      <Legendas chunks={chunks} fr={fr} />
      <Audio src={f("audio/narracao.mp3")} />
      <Audio src={staticFile(MUSIC)} loop volume={0.17} />
      {S(0, "whoosh", 1, 30)}
      {S(2, "error", 0.5, 15)}
      {S(at(1), "pop", 0.4, 15)}
      {S(at(5), "error", 0.55, 15)}
      {S(at(7), "whoosh", 0.55, 30)}
      {S(at(11), "pop", 0.35, 15)}
      {S(at(14), "ding", 0.45)}
      {S(at(15), "pop", 0.4, 15)}
      {S(at(19), "coin", 0.45, 15)}
      {S(at(24), "riser", 0.3, 30)}
      {B.slice(1, -1).map((b) => S(b - 4, "whoosh", 0.35))}
      {S(at(31) + 2, "pop", 0.4, 15)}
      {S(at(36), "pop", 0.45, 15)}
      {S(at(39), "pop", 0.3, 15)}
      {S(at(41), "pop", 0.3, 15)}
      {S(at(47), "error", 0.55, 15)}
      {S(at(53), "pop", 0.4, 15)}
      {S(at(57), "ding", 0.45)}
      {S(at(69) + 2, "pop", 0.45, 15)}
      {S(at(74), "ding", 0.4)}
      {S(at(75) + 2, "ding", 0.4)}
      {S(at(78) + 2, "ding", 0.45)}
      {S(at(85) + 2, "pop", 0.45, 15)}
      {S(at(88), "pop", 0.25, 15)}
      {S(at(94) + 3, "ding", 0.5)}
      {S(at(95), "ding", 0.55)}
      {S(at(97), "pop", 0.35, 15)}
      {S(at(98), "pop", 0.4, 15)}
      {S(at(100), "pop", 0.4, 15)}
      {S(at(106), "error", 0.35, 15)}
      {S(at(113), "error", 0.5, 15)}
      {S(at(122), "pop", 0.4, 15)}
      {S(at(125), "ding", 0.55)}
      {S(at(126), "coin", 0.4, 15)}
      {Array.from({ length: 5 }, (_, k) => S(at(130) + k * 5, "pop", 0.3, 12))}
      {S(at(133) + 3, "ding", 0.5)}
      {S(at(139), "ding", 0.45)}
    </AbsoluteFill>
  );
};

export const CapaClaudeProjetos = () => (
  <AbsoluteFill>
    <Fundo fr={40} />
    <Logo fr={999} />
    <div style={{ position: "absolute", top: 330, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ display: "inline-block", whiteSpace: "nowrap", fontFamily: lora, fontStyle: "italic", fontSize: 175, color: "#fff", background: PINK, padding: "0 40px", borderRadius: 28, transform: "rotate(-3deg)", margin: "10px 0 30px" }}>nunca lê</div>
      <div style={{ whiteSpace: "nowrap", fontFamily: inter, fontWeight: 800, fontSize: 104, color: "#fff", lineHeight: 1.06, letterSpacing: -2 }}>2 campos que o</div>
      <div style={{ whiteSpace: "nowrap", fontFamily: inter, fontWeight: 800, fontSize: 104, color: "#fff", lineHeight: 1.06, letterSpacing: -2 }}>Claude ignora</div>
    </div>
    <div style={{ position: "absolute", top: 960, left: 60 }}>
      <Janela title="New project" w={960} h={520} glow>
        <Field label="Nome" text="Loja da Lia" fr={999} glow blocked bd={0} h={96} />
        <div style={{ height: 20 }} />
        <Field label="Descrição" text="posts do Instagram" fr={999} blocked bd={0} h={96} />
      </Janela>
    </div>
    <div style={{ position: "absolute", top: 1530, width: "100%", textAlign: "center" }}><Pill size={50} c={GREEN} bg="rgba(52,211,153,0.15)">tutorial · grátis · 4 passos</Pill></div>
  </AbsoluteFill>
);
