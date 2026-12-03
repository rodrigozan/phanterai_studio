import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadLora } from "@remotion/google-fonts/Lora";

// Reel 03/12/2026 12:00 — FewChat: automação de DM do Instagram (alternativa de código aberto ao Manychat).
// Fontes primárias (conferidas em 03/12/2026): github.com/jasonc00person/fewchat (README, licença MIT, 205 estrelas) e manychat.com/pricing.
// Fatos: comenta uma palavra no reel e recebe a DM com o link em cerca de 1 s; código aberto (MIT) roda na conta Cloudflare do usuário;
// testar/instalar é grátis, mas uso real pede Cloudflare Workers Paid (US$ 5/mês); precisa de conta profissional do Instagram, conta do Facebook,
// página do Facebook ligada ao Instagram e Node.js 22+; setup ~45 min com `npm run setup`; DM automática só sai até 24 h depois da última mensagem/comentário/toque;
// Manychat: plano Free com 25 contatos ativos; Essential US$ 14/mês no anual (US$ 17 mensal) com 250 contatos ativos; Cloudflare não cobra por contato.
// Estrutura: "Um número só" (US$ 5 e tudo que ele revela) — correção do "grátis" da pauta.
// Tudo é interface recriada em motion: nenhum print, nada gerado por IA, nenhum crédito na tela.

export const FC_SLUG = "phanterai/episodes/reel-2026-12-03-1200-fewchat-dm-instagram-gratis";
export const FC_FPS = 30;
const MUSIC = "phanterai/music/Code_and_Coffe.mp3";
const FPS = FC_FPS;
const f = (p) => staticFile(`${FC_SLUG}/${p}`);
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


export const calculateFewChatMetadata = async () => {
  const wj = await fetch(f("audio/words.json")).then((r) => r.json());
  const words = wj.words.map((w, i) => ({ ...w, i }));
  const end = words[words.length - 1].e;
  return { durationInFrames: Math.ceil((end + TAIL) * FPS), props: { words, endSec: end + TAIL } };
};

const Btn = ({ children, c = PINK, w, h = 92, fill = true, pressed, size = 38, style = {} }) => (
  <div style={{ width: w, height: h, borderRadius: 24, background: fill ? c : "transparent", border: `4px solid ${c}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: inter, fontWeight: 800, fontSize: size, color: "#fff", whiteSpace: "nowrap", boxSizing: "border-box", transform: `scale(${pressed ? 0.94 : 1})`, boxShadow: `0 0 ${pressed ? 50 : 22}px ${c}66`, ...style }}>{children}</div>
);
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
const num = (fr, a, b, to, dec = 0) => (to * ease(lin(fr, a, b))).toFixed(dec).replace(".", ",");
const Ring = ({ p, size = 360, c = AMBER, children }) => {
  const r = size / 2 - 22, L = 2 * Math.PI * r;
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={22} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={c} strokeWidth={22} strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p)} style={{ filter: `drop-shadow(0 0 14px ${c})` }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column" }}>{children}</div>
    </div>
  );
};
const PriceTag = ({ fr, text, c, sw = 0, w = 640, h = 300, size = 120, strike }) => (
  <div style={{ position: "relative", width: w, transformOrigin: "50% 0%", transform: `rotate(${sw}deg)` }}>
    <div style={{ width: 6, height: 70, background: GREY, margin: "0 auto" }} />
    <div style={{ width: w, height: h, borderRadius: 36, background: WIN, border: `6px solid ${c}`, boxShadow: `0 0 70px ${c}66, 0 30px 80px rgba(0,0,0,0.6)`, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", boxSizing: "border-box" }}>
      <div style={{ position: "absolute", top: 18, left: w / 2 - 16, width: 32, height: 32, borderRadius: 16, background: "#05030c", border: `4px solid ${c}` }} />
      <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: size, color: c, whiteSpace: "nowrap" }}>{text}</span>
      {strike != null && <div style={{ position: "absolute", left: 30, top: h / 2 - 8, width: (w - 60) * strike, height: 16, borderRadius: 8, background: RED, boxShadow: `0 0 30px ${RED}`, transform: "rotate(-6deg)" }} />}
    </div>
  </div>
);
const Row = ({ fr, d, ic, t, sub, c = GREEN, tag, h = 140, ok = true }) => {
  if (fr < d) return null;
  const done = fr >= d + 8;
  return (
    <In fr={fr} d={d} dx={-220} dy={0}>
      <div style={{ height: h, borderRadius: 28, background: WIN, border: `4px solid ${done && ok ? c : LINE}`, display: "flex", alignItems: "center", gap: 24, padding: "0 28px", boxSizing: "border-box", boxShadow: done && ok ? `0 0 36px ${c}55` : "none" }}>
        <div style={{ width: 84, height: 84, borderRadius: 22, background: `${c}26`, border: `3px solid ${c}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48 }}>{ic}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff", lineHeight: 1.05 }}>{t}</div>
          {sub && <div style={{ fontFamily: lora, fontStyle: "italic", fontSize: 32, color: BODY, marginTop: 6 }}>{sub}</div>}
        </div>
        {tag && <Pill size={32} c={c} bg={`${c}22`}>{tag}</Pill>}
        <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 54, color: c, opacity: done ? 1 : 0, transform: `scale(${done ? 1 + 0.4 * Math.max(0, 1 - (fr - d - 8) / 6) : 1})` }}>✓</div>
      </div>
    </In>
  );
};

// ---------- 0: gancho ----------
const Hook = ({ fr }) => {
  const d1 = at(1), d2 = at(2), d3 = at(3), d6 = at(6), d8 = at(8), d9 = at(9), d12 = at(12), d15 = at(15), d16 = at(16), d18 = at(18), d20 = at(20), d22 = at(22);
  let big = "grátis?", bigD = 0, size = 190, bg = PINK, rot = -3;
  if (fr >= d3 && fr < d8) { big = "US$ 5"; bigD = d3; size = 200; rot = 2; bg = "#d97706"; }
  else if (fr >= d8 && fr < d12) { big = "DM automática"; bigD = d8; size = 120; rot = -2; }
  else if (fr >= d12 && fr < d16) { big = "US$ 0/contato"; bigD = d12; size = 112; rot = 2; bg = "#2a9d78"; }
  else if (fr >= d16) { big = "o que precisa?"; bigD = d16; size = 118; rot = -2; }
  const flash = flashAt(fr, [0, d1 + 2, d3, d6, d8, d12, d16]);
  const zoom0 = interpolate(fr, [0, 8], [1.15, 1], clamp);
  const hit = [d3, d6].reduce((m, d) => Math.max(m, fr >= d && fr < d + 14 ? Math.exp(-(fr - d) / 4) : 0), 0);
  const sw = Math.sin(fr / 5) * 6 * (fr < d3 ? 1 : Math.exp(-(fr - d3) / 30) + 0.3);
  const gone = fr >= d3;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: PINKA(Math.min(0.45, flash)) }} />
      {big && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 400, transformOrigin: "50% 300px", transform: `scale(${1 + 0.09 * hit})` }}>
          <Big fr={fr} d={bigD} size={size} top={130} rot={rot} bg={bg}>{big}</Big>
        </div>
      )}
      {fr < d8 && (
        <div style={{ position: "absolute", top: 430, left: 150, transform: `scale(${zoom0}) translateX(${shake(fr, d2, 16)}px)` }}>
          <PriceTag fr={fr} sw={sw} text={gone ? "US$ 5/mês" : "GRÁTIS"} c={gone ? AMBER : GREEN} size={gone ? 94 : 120} strike={fr >= d2 && !gone ? ease(lin(fr, d2, d2 + 6)) : undefined} w={780} h={330} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 480, display: "flex", justifyContent: "center", gap: 20 }}>
            {fr >= d1 && fr < d3 && <In fr={fr} d={d1} dy={30}><Pill size={44} c={GREEN} bg="rgba(52,211,153,0.15)">🆓 de graça?</Pill></In>}
            {fr >= d2 + 4 && fr < d3 && <In fr={fr} d={d2 + 4} dy={30}><Pill size={44} c={RED} bg="rgba(255,92,122,0.15)">custa…</Pill></In>}
            {gone && <In fr={fr} d={d3 + 4} dy={30}><Pill size={50} c={AMBER} bg="rgba(251,191,36,0.15)">💳 todo mês</Pill></In>}
          </div>
          {fr >= d6 && <div style={{ position: "absolute", left: 40, top: 640 }}><Stamp fr={fr} d={d6} c={RED} size={64} rot={-4}>por mês!</Stamp></div>}
        </div>
      )}
      {fr >= d8 && fr < d16 && (
        <div style={{ position: "absolute", top: 400, left: 60, transform: `translateX(${shake(fr, d8, 12)}px) scale(${interpolate(fr, [d8, d8 + 6], [1.08, 1], clamp)})` }}>
          <Janela title="Instagram · mensagens" w={960} h={800} glow>
            <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              <Bubble who="eu" fr={fr} d={d8 + 2} c={LINE}>QUERO</Bubble>
              {fr >= d9 + 3 && (
                <In fr={fr} d={d9 + 3} dy={30} style={{ alignSelf: "flex-start" }}>
                  <div style={{ width: 800, borderRadius: 30, borderTopLeftRadius: 6, background: "rgba(52,211,153,0.12)", border: `3px solid ${GREEN}`, padding: "20px 28px", fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff", lineHeight: 1.2 }}>Aqui está o seu link! 🔗<div style={{ fontFamily: MONO, fontSize: 30, color: GREEN, marginTop: 8 }}>🤖 resposta automática</div></div>
                </In>
              )}
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 14 }}>
                {[0, 1, 2, 3, 4, 5].map((k) => (fr >= d12 + k * 2 ? <In key={k} fr={fr} d={d12 + k * 2} dy={30}><div style={{ width: 130, height: 130, borderRadius: 26, background: "rgba(255,255,255,0.06)", border: `3px solid ${LINE}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontSize: 50 }}>👤<span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 28, color: GREEN }}>US$ 0</span></div></In> : null))}
              </div>
            </div>
          </Janela>
        </div>
      )}
      {fr >= d16 && (
        <div style={{ position: "absolute", top: 420, left: 60, display: "flex", flexDirection: "column", gap: 26, transform: `translateX(${shake(fr, d16, 10)}px)` }}>
          <Row fr={fr} d={d16 + 2} ic="📷" t="???" sub="no Instagram" c={VIOLET} ok={false} />
          <Row fr={fr} d={d18} ic="☁️" t="???" sub="onde ele roda" c={CYAN} ok={false} />
          <Row fr={fr} d={d20} ic="💻" t="???" sub="no seu computador" c={AMBER} ok={false} />
          {fr >= d22 && <In fr={fr} d={d22} dy={30} style={{ alignSelf: "center" }}><Pill size={44} c={PINK} bg={PINKA(0.16)}>🔒 vou mostrar</Pill></In>}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 1: comentário -> DM em 1 s ----------
const Demo = ({ fr }) => {
  const d23 = at(23), d25 = at(25), d27 = at(27), d29 = at(29), d34 = at(34), d36 = at(36), d37 = at(37), d40 = at(40), d41 = at(41), d43 = at(43);
  const sec = ease(lin(fr, d34, d36 + 10));
  const dmIn = fr >= d37;
  return (
    <AbsoluteFill>
      <Header fr={fr} d={d23} icon="📫" t="FewChat" sub="DM por comentário" />
      <div style={{ position: "absolute", top: 400, left: 60 }}>
        <In fr={fr} d={d23 + 2} dy={60}>
          <Janela title="reel · comentários" w={960} h={340} glow>
            <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
              <div style={{ width: 150, height: 210, borderRadius: 22, background: "linear-gradient(160deg,#6d28d9,#db2777)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64 }}>▶️</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 34, color: BODY, marginBottom: 12 }}>💬 comente a palavra</div>
                <div style={{ height: 96, borderRadius: 22, background: "rgba(255,255,255,0.06)", border: `4px solid ${fr >= d27 ? PINK : LINE}`, boxShadow: fr >= d27 ? `0 0 30px ${PINKA(0.5)}` : "none", display: "flex", alignItems: "center", padding: "0 26px", fontFamily: MONO, fontWeight: 800, fontSize: 48, color: "#fff" }}>
                  {typed("QUERO", fr, d27, d29 + 4)}{fr >= d27 && fr < d34 && <Caret fr={fr} />}
                </div>
              </div>
            </div>
          </Janela>
        </In>
      </div>
      {fr >= d34 && (
        <div style={{ position: "absolute", top: 780, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <In fr={fr} d={d34} dy={20}><Pill size={58} c={AMBER} bg="rgba(251,191,36,0.15)">⏱ {num(fr, d34, d36 + 10, 1, 1)} s</Pill></In>
        </div>
      )}
      {dmIn && (
        <div style={{ position: "absolute", top: 900, left: 60, transform: `translateX(${shake(fr, d37, 12)}px)` }}>
          <In fr={fr} d={d37} dy={80} dx={160}>
            <Janela title="Instagram · mensagens" w={960} h={500} glow>
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <In fr={fr} d={d37 + 2} dy={30} style={{ alignSelf: "flex-start" }}>
                  <div style={{ width: 800, borderRadius: 30, borderTopLeftRadius: 6, background: "rgba(52,211,153,0.12)", border: `3px solid ${GREEN}`, padding: "20px 28px", fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff", lineHeight: 1.2 }}>{typed("Oi! Aqui vai o seu guia 🎁", fr, d37 + 2, d40 + 6)}</div>
                </In>
                {fr >= d41 && (
                  <In fr={fr} d={d41} dy={30} style={{ alignSelf: "flex-start" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 20, borderRadius: 26, background: PINKA(0.2), border: `4px solid ${PINK}`, padding: "18px 30px", fontFamily: MONO, fontWeight: 800, fontSize: 38, color: "#fff", boxShadow: `0 0 36px ${PINKA(0.5)}` }}>🔗 seusite.com/guia</div>
                  </In>
                )}
              </div>
              {fr >= d43 && <div style={{ position: "absolute", right: 28, bottom: 26 }}><Stamp fr={fr} d={d43} c={GREEN} size={48} rot={-4}>entregue ✓</Stamp></div>}
            </Janela>
          </In>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 2: código aberto, na sua Cloudflare, US$ 5 ----------
const Nuvem = ({ fr }) => {
  const d44 = at(44), d45 = at(45), d47 = at(47), d49 = at(49), d52 = at(52), d54 = at(54), d55 = at(55), d58 = at(58), d60 = at(60), d63 = at(63), d65 = at(65), d67 = at(67), d70 = at(70);
  const tgl = ease(lin(fr, d65, d65 + 6));
  const on = tgl > 0.5;
  return (
    <AbsoluteFill>
      <Header fr={fr} d={d44} icon="🔓" t="código aberto" sub="licença MIT" c={CYAN} />
      <div style={{ position: "absolute", top: 400, left: 60, display: "flex", flexDirection: "column", gap: 18, width: 960 }}>
        <Row fr={fr} d={d45} ic="📫" t="FewChat" sub="open source · MIT" c={VIOLET} h={130} />
        {fr >= d49 && <div style={{ textAlign: "center", fontSize: 60, height: 50, lineHeight: "50px", opacity: Math.min(1, pop(fr, d49) * 1.4), transform: `translateY(${(1 - pop(fr, d49)) * -30}px)` }}>⬇️</div>}
        <Row fr={fr} d={d52} ic="☁️" t="Cloudflare" sub="a sua própria conta" c={CYAN} h={130} />
      </div>
      {fr >= d55 && (
        <div style={{ position: "absolute", top: 860, left: 60, width: 960 }}>
          <In fr={fr} d={d55} dy={60}>
            <Card w={960} h={500} glow c={on ? AMBER : GREEN}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 100 }}>
                <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff" }}>🧪 testar</div>
                <Pill size={40} c={GREEN} bg="rgba(52,211,153,0.16)">US$ 0 ✓</Pill>
              </div>
              {fr >= d60 && (
                <In fr={fr} d={d60} dy={30}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 110, borderTop: "2px solid rgba(190,160,255,0.2)" }}>
                    <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 42, color: "#fff" }}>🚀 uso de verdade<div style={{ fontFamily: MONO, fontSize: 30, color: on ? AMBER : GREY, marginTop: 4 }}>Workers Paid</div></div>
                    <div style={{ width: 130, height: 66, borderRadius: 33, background: on ? AMBER : "#2a2148", border: `4px solid ${on ? AMBER : LINE}`, position: "relative" }}><div style={{ position: "absolute", top: 5, left: 5 + tgl * 64, width: 46, height: 46, borderRadius: 23, background: "#fff" }} /></div>
                  </div>
                </In>
              )}
              {fr >= d67 && (
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 26, textAlign: "center", transform: `scale(${1 + 0.1 * Math.max(0, 1 - (fr - d67) / 8)})` }}>
                  <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 118, color: AMBER, textShadow: `0 0 40px rgba(251,191,36,0.6)` }}>US$ {num(fr, d67, d67 + 6, 5)}</span>
                  <span style={{ fontFamily: lora, fontStyle: "italic", fontSize: 54, color: BODY }}> /mês</span>
                </div>
              )}
            </Card>
          </In>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 3: o resto que precisa ----------
const Resto = ({ fr }) => {
  const d71 = at(71), d73 = at(73), d74 = at(74), d78 = at(78), d81 = at(81), d88 = at(88), d93 = at(93), d95 = at(95);
  return (
    <AbsoluteFill>
      <Header fr={fr} d={d71} icon="📋" t="o resto" sub="o que você precisa" c={GREEN} />
      <div style={{ position: "absolute", top: 400, left: 60, width: 960, display: "flex", flexDirection: "column", gap: 20 }}>
        <Row fr={fr} d={d74} ic="📷" t="Instagram profissional" sub="conta comercial ou criador" tag="grátis" c={VIOLET} />
        <Row fr={fr} d={d78 + 2} ic="👤" t="Conta do Facebook" sub="usada uma vez, no registro" tag="grátis" c={CYAN} />
        <Row fr={fr} d={d81} ic="📄" t="Página ligada ao Instagram" sub="por onde a DM sai" tag="grátis" c={PINK} />
        <Row fr={fr} d={d88} ic="💻" t={`Node ${fr >= d93 ? "22+" : "…"}`} sub="no seu computador" tag="grátis" c={AMBER} />
      </div>
      {fr >= d95 - 4 && <div style={{ position: "absolute", top: 1200, left: 0, right: 0, display: "flex", justifyContent: "center" }}><Stamp fr={fr} d={d95 - 4} c={GREEN} size={48} rot={-3}>nada disso paga ✓</Stamp></div>}
    </AbsoluteFill>
  );
};

// ---------- 4: instalação ~45 min, um comando ----------
const Instala = ({ fr }) => {
  const d96 = at(96), d99 = at(99), d100 = at(100), d103 = at(103), d104 = at(104), d106 = at(106), d107 = at(107), d108 = at(108);
  const p = ease(lin(fr, d99, d103 + 6));
  return (
    <AbsoluteFill>
      <Header fr={fr} d={d96} icon="⌛" t="instalação" sub="passo a passo guiado" c={AMBER} />
      <div style={{ position: "absolute", top: 400, left: 60, display: "flex", justifyContent: "center", width: 960 }}>
        <In fr={fr} d={d96 + 2} dy={50}>
          <Card w={960} h={380} glow c={AMBER}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 50, height: "100%" }}>
              <Ring p={p} size={290} c={AMBER}>
                <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 96, color: "#fff" }}>{num(fr, d99, d103 + 6, 45)}</span>
                <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 36, color: BODY }}>min</span>
              </Ring>
              <div style={{ fontFamily: lora, fontStyle: "italic", fontSize: 64, color: "#fff", lineHeight: 1.1 }}>quase tudo<br />é clicar</div>
            </div>
          </Card>
        </In>
      </div>
      {fr >= d104 && (
        <div style={{ position: "absolute", top: 830, left: 60 }}>
          <In fr={fr} d={d104} dy={70}>
            <Janela title="terminal" w={960} h={520} glow>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 50, color: "#fff", height: 90 }}>
                <span style={{ color: PINK }}>$ </span>{typed("npm run setup", fr, d104 + 2, d107)}{fr < d108 + 6 && <Caret fr={fr} />}
              </div>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: GREEN, display: "flex", flexDirection: "column", gap: 14 }}>
                {[[d107, "✓ banco de dados criado"], [d107 + 5, "✓ fila de mensagens"], [d108 + 2, "✓ FewChat no ar"]].map(([d, t]) => (fr >= d ? <div key={t} style={{ opacity: Math.min(1, (fr - d) / 3) }}>{t}</div> : null))}
              </div>
            </Janela>
          </In>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 5: a conta (Manychat x Cloudflare) ----------
const Conta = ({ fr }) => {
  const d109 = at(109), d111 = at(111), d113 = at(113), d114 = at(114), d120 = at(120), d121 = at(121), d123 = at(123), d126 = at(126), d130 = at(130), d132 = at(132), d136 = at(136), d137 = at(137), d138 = at(138), d140 = at(140), d142 = at(142);
  return (
    <AbsoluteFill>
      <Header fr={fr} d={d109} icon="💰" t="a conta" sub="por contato x preço fixo" c={AMBER} />
      <div style={{ position: "absolute", top: 400, left: 60, width: 960 }}>
        <In fr={fr} d={d111} dy={60}>
          <Card w={960} h={470} glow c={VIOLET}>
            <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 48, color: "#fff" }}>Manychat</div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 14 }}>
              <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: BODY }}>grátis</span>
              <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 52, color: GREEN }}>{fr >= d114 ? num(fr, d114, d120 + 4, 25) : "0"} contatos</span>
            </div>
            {fr >= d121 && (
              <In fr={fr} d={d121} dy={30}>
                <div style={{ marginTop: 22, paddingTop: 18, borderTop: "2px solid rgba(190,160,255,0.2)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: BODY }}>pago {fr >= at(129) && <span style={{ fontFamily: lora, fontStyle: "italic", fontSize: 32, color: GREY }}>(plano anual)</span>}</span>
                    <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 64, color: AMBER }}>US$ {num(fr, d123, d126 + 4, 14)}/mês</span>
                  </div>
                  {fr >= d132 - 4 && <div style={{ marginTop: 14, textAlign: "right", fontFamily: MONO, fontWeight: 800, fontSize: 46, color: PINK }}>{num(fr, d132 - 4, d136 + 4, 250)} contatos ativos</div>}
                </div>
              </In>
            )}
          </Card>
        </In>
      </div>
      {fr >= d137 && (
        <div style={{ position: "absolute", top: 890, left: 60, width: 960, transform: `translateX(${shake(fr, d137, 12)}px)` }}>
          <In fr={fr} d={d137} dy={80}>
            <Card w={960} h={300} glow c={CYAN}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 48, color: "#fff" }}>☁️ Cloudflare</div>
                <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 64, color: AMBER }}>US$ 5/mês</span>
              </div>
              {fr >= d140 && <div style={{ marginTop: 22, display: "flex", justifyContent: "flex-end", paddingRight: 10 }}><Stamp fr={fr} d={d140} c={GREEN} size={54} rot={-3}>US$ 0 por contato</Stamp></div>}
            </Card>
          </In>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 6: regra das 24 h ----------
const Regra = ({ fr }) => {
  const d143 = at(143), d147 = at(147), d150 = at(150), d152 = at(152), d155 = at(155), d158 = at(158), d160 = at(160), d161 = at(161), d163 = at(163);
  const p = 1 - ease(lin(fr, d152 + 2, d155 + 14));
  return (
    <AbsoluteFill>
      <Header fr={fr} d={d143} icon="⚠️" t="regra do Instagram" sub="a janela de 24 horas" c={AMBER} />
      <div style={{ position: "absolute", top: 420, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In fr={fr} d={d143 + 4} dy={50}>
          <Ring p={fr >= d152 ? p : 1} size={420} c={fr >= d155 + 14 ? RED : AMBER}>
            <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 150, color: "#fff" }}>{fr >= d152 ? "24h" : "DM"}</span>
            <span style={{ fontFamily: lora, fontStyle: "italic", fontSize: 46, color: BODY }}>automática</span>
          </Ring>
        </In>
      </div>
      <div style={{ position: "absolute", top: 930, left: 60, width: 960, display: "flex", flexDirection: "column", gap: 22 }}>
        {fr >= d158 && (
          <In fr={fr} d={d158} dy={40}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 130, borderRadius: 26, background: WIN, border: `4px solid ${CYAN}`, padding: "0 30px", fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff" }}>
              <span>💬 última mensagem</span>{fr >= d161 && <In fr={fr} d={d161} dy={20}><span style={{ color: VIOLET }}>ou comentário</span></In>}
            </div>
          </In>
        )}
        {fr >= d160 && (
          <In fr={fr} d={d160} dy={40}>
            <div style={{ display: "flex", height: 100, borderRadius: 24, overflow: "hidden", border: `4px solid ${LINE}`, fontFamily: inter, fontWeight: 800, fontSize: 36, color: "#fff" }}>
              <div style={{ flex: 3, background: "rgba(52,211,153,0.28)", display: "flex", alignItems: "center", justifyContent: "center" }}>até 24 h: DM sai ✓</div>
              <div style={{ flex: 1.2, background: "rgba(255,92,122,0.28)", display: "flex", alignItems: "center", justifyContent: "center" }}>depois ✋</div>
            </div>
          </In>
        )}
        {fr >= d163 && <div style={{ display: "flex", justifyContent: "center" }}><Stamp fr={fr} d={d163} c={AMBER} size={46} rot={-3}>depois: só à mão</Stamp></div>}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 7: CTA ----------
const Cta = ({ fr }) => {
  const d164 = at(164), d166 = at(166), d168 = at(168), d170 = at(170), d171 = at(171), d172 = at(172);
  const sent = fr >= d166 + 4;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 220, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
        <In fr={fr} d={d164}>
          <div style={{ display: "flex", alignItems: "center", gap: 24, width: 760, height: 150, borderRadius: 40, background: sent ? `${PINK}44` : WIN, border: `5px solid ${PINK}`, justifyContent: "center", boxShadow: `0 0 ${sent ? 60 : 24}px ${PINKA(0.6)}`, transform: `scale(${sent ? 1.04 + 0.03 * Math.sin(fr / 3) : 1})` }}>
            <span style={{ fontSize: 80, display: "inline-block", transform: `translateX(${sent ? Math.sin(fr / 4) * 10 : 0}px)` }}>✈️</span>
            <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 64, color: "#fff" }}>{sent ? "enviado!" : "enviar reel"}</span>
          </div>
        </In>
        <div style={{ display: "flex", flexDirection: "column", gap: 20, width: 880 }}>
          {[[d168, "👩", "amiga que paga o Manychat"], [d170, "🧑", "colega com 250 contatos ativos"], [d171, "👨", "quem cobra por contato"]].map(([d, e, t], k) => (fr >= d ? (
            <In key={k} fr={fr} d={d} dx={k % 2 ? 140 : -140} dy={0}>
              <div style={{ display: "flex", alignItems: "center", gap: 24, height: 120, borderRadius: 60, background: WIN, border: `4px solid ${CYAN}`, padding: "0 36px", boxShadow: "0 0 30px rgba(94,231,255,0.3)" }}>
                <span style={{ fontSize: 64 }}>{e}</span>
                <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 42, color: "#fff" }}>{t}</span>
                <span style={{ marginLeft: "auto", fontFamily: inter, fontWeight: 800, fontSize: 50, color: GREEN }}>✓</span>
              </div>
            </In>
          ) : null))}
        </div>
        {fr >= d172 && <In fr={fr} d={d172} dy={40}><div style={{ fontFamily: inter, fontWeight: 800, fontSize: 38, color: "#fff", background: PINK, padding: "16px 24px", borderRadius: 20, whiteSpace: "nowrap", transform: `scale(${1 + 0.06 * Math.sin(fr / 3)})`, boxShadow: `0 0 ${30 + 20 * Math.sin(fr / 3)}px ${PINKA(0.7)}` }}>Seguir @phanteraicreative</div></In>}
      </div>
    </AbsoluteFill>
  );
};

// ---------- legendas ----------
const KEY = new Set(["gratis", "cinco", "dolares", "contato", "contatos", "fewchat", "cloudflare", "manychat", "aberto", "mostro", "instalacao", "quarenta", "quatorze", "cobra", "regra", "horas", "pago", "link", "node", "mes", "automatica", "segundo", "pessoa", "manda"]);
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

export const ShortFewChat = ({ words, endSec }) => {
  const fr = useCurrentFrame();
  W = {}; (words || []).forEach((x) => { W[x.i] = x; });
  if (!words || !words.length) return <AbsoluteFill style={{ background: "#0b0618" }} />;
  const end = Math.round(endSec * FPS);
  const B = [0, at(23), at(44), at(71), at(96), at(109), at(143), at(164), end];
  const scenes = [Hook, Demo, Nuvem, Resto, Instala, Conta, Regra, Cta];
  const chunks = buildChunks(words);
  const S = (from, src, v, d = 20) => <Sequence key={src + from + "_" + v} from={Math.max(0, from)} durationInFrames={d}><Audio src={staticFile(`sfx/${src}.mp3`)} volume={v} /></Sequence>;
  return (
    <AbsoluteFill>
      <Fundo fr={fr} />
      <Logo fr={fr} />
      {scenes.map((Sc, k) => <Bloco key={k} first={k === 0} fr={fr} a={B[k]} b={B[k + 1]}><Sc fr={fr} /></Bloco>)}
      <Reacao fr={fr} a={0} b={at(7)} pose="surpresa" top={1250} />
      <Reacao fr={fr} a={at(137)} b={at(143)} pose="apontando" top={1255} left />
      <Reacao fr={fr} a={at(164)} b={at(172) + 20} pose="comemorando" top={1250} />
      <Legendas chunks={chunks} fr={fr} />
      <Audio src={f("audio/narracao.mp3")} />
      <Audio src={staticFile(MUSIC)} loop volume={0.17} />
      {S(0, "whoosh", 1, 30)}
      {S(2, "error", 0.5, 15)}
      {S(at(1), "pop", 0.4, 15)}
      {S(at(2), "error", 0.55, 15)}
      {S(at(3), "coin", 0.55, 15)}
      {S(at(6), "error", 0.5, 15)}
      {S(at(8), "whoosh", 0.55, 30)}
      {S(at(9) + 3, "pop", 0.4, 15)}
      {Array.from({ length: 6 }, (_, k) => S(at(12) + k * 2, "pop", 0.25, 12))}
      {S(at(15), "ding", 0.45)}
      {S(at(16), "riser", 0.3, 40)}
      {B.slice(1, -1).map((b) => S(b - 4, "whoosh", 0.35))}
      {S(at(27), "pop", 0.3, 15)}
      {S(at(34), "pop", 0.4, 15)}
      {S(at(37), "ding", 0.5)}
      {S(at(41), "pop", 0.4, 15)}
      {S(at(45), "pop", 0.4, 15)}
      {S(at(52), "pop", 0.4, 15)}
      {S(at(55), "ding", 0.4)}
      {S(at(65), "pop", 0.45, 15)}
      {S(at(67), "coin", 0.55, 15)}
      {S(at(74), "ding", 0.4)}
      {S(at(78) + 2, "ding", 0.4)}
      {S(at(81), "ding", 0.4)}
      {S(at(88), "ding", 0.45)}
      {S(at(95) - 4, "ding", 0.5)}
      {S(at(99), "riser", 0.3, 30)}
      {S(at(104), "pop", 0.45, 15)}
      {S(at(107), "ding", 0.4)}
      {S(at(108) + 2, "ding", 0.5)}
      {S(at(113) - 2, "pop", 0.4, 15)}
      {S(at(121), "pop", 0.4, 15)}
      {S(at(137), "whoosh", 0.5, 30)}
      {S(at(140), "ding", 0.55)}
      {S(at(147), "pop", 0.4, 15)}
      {S(at(152), "riser", 0.3, 40)}
      {S(at(155) + 14, "error", 0.5, 15)}
      {S(at(163), "error", 0.35, 15)}
      {S(at(164), "ding", 0.5)}
      {S(at(166) + 4, "pop", 0.5, 15)}
      {S(at(168), "pop", 0.35, 15)}
      {S(at(170), "pop", 0.35, 15)}
      {S(at(171), "pop", 0.35, 15)}
      {S(at(172), "ding", 0.5)}
    </AbsoluteFill>
  );
};

export const CapaFewChat = () => (
  <AbsoluteFill>
    <Fundo fr={40} />
    <Logo fr={999} />
    <div style={{ position: "absolute", top: 300, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ display: "inline-block", whiteSpace: "nowrap", fontFamily: lora, fontStyle: "italic", fontSize: 220, color: "#fff", background: PINK, padding: "0 50px", borderRadius: 30, transform: "rotate(-3deg)", margin: "10px 0 20px" }}>grátis?</div>
      <div style={{ whiteSpace: "nowrap", fontFamily: inter, fontWeight: 800, fontSize: 250, color: "#fff", lineHeight: 1.0, letterSpacing: -4 }}>nada.</div>
    </div>
    <div style={{ position: "absolute", top: 980, left: 150 }}>
      <PriceTag fr={999} sw={-4} text="US$ 5/mês" c={AMBER} size={92} w={780} h={300} />
    </div>
    <div style={{ position: "absolute", top: 1530, width: "100%", textAlign: "center" }}><Pill size={50} c={CYAN} bg="rgba(94,231,255,0.15)">DM automática · Instagram</Pill></div>
  </AbsoluteFill>
);
