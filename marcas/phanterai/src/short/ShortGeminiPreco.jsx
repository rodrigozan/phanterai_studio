import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadLora } from "@remotion/google-fonts/Lora";

// Reel 02/12/2026 07:00 — "A promoção do Gemini 4 acabou": o preço de lançamento do Gemini 4 Carbon e do Gemini 4 Argon terminou em 30/11/2026.
// Fontes primárias conferidas em 02/12/2026 (cópias em fontes/):
//   ai.google.dev/gemini-api/docs/changelog (1 dez 2026): "The introductory pricing period for Gemini 4 Carbon and Gemini 4 Argon ended on November 30, 2026.
//     Standard paid-tier rates are now $4.00 per 1M input tokens, $20.00 per 1M output tokens (including thinking tokens), and $0.20 per 1M cached input tokens."
//   changelog (10 nov): Carbon em preço de lançamento de US$ 2,00 (entrada) e US$ 10,00 (saída) por 1M tokens até 30/11/2026.
//   docs/whats-new-gemini-4-argon: Argon gasta menos tokens de raciocínio por turno que a Carbon; mesmo preço por token; cache implícito de 95% a partir de 4.096 tokens;
//     cache explícito não suportado; sem Free tier. docs/pricing: Batch API com 50% de redução; Hydrogen US$ 1,50 / US$ 7,50 com Free tier.
// Tudo é interface recriada em motion: nenhum print, nenhum logo oficial, nada gerado por IA, nenhum crédito na tela.

export const SGP_SLUG = "phanterai/episodes/reel-2026-12-02-0700-gemini-4-preco-dobra";
export const SGP_FPS = 30;
const MUSIC = "phanterai/music/Coding_at_Night.mp3";
const FPS = SGP_FPS;
const f = (p) => staticFile(`${SGP_SLUG}/${p}`);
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
const CYAN = "#5ee7ff";
const WIN = "rgba(20,14,40,0.94)";
const LINE = "rgba(190,160,255,0.28)";
const TAIL = 1.0;
let W = {};
const at = (i) => (W[i] ? Math.round(W[i].s * FPS) : 0);
const ease = (t) => 1 - Math.pow(1 - t, 3);
const pop = (fr, d, damping = 14) => spring({ frame: fr - d, fps: FPS, config: { damping } });
const lin = (fr, a, b) => interpolate(fr, [a, b], [0, 1], clamp);
const blink = (fr) => <span style={{ opacity: fr % 16 < 8 ? 1 : 0, color: PINK }}>▍</span>;
const shake = (fr, d, amp = 14) => (fr >= d ? Math.sin(fr * 2.3) * amp * Math.exp(-(fr - d) / 8) : 0);
const num = (fr, a, b, v0, v1, dec = 0) => interpolate(fr, [a, b], [v0, v1], { ...clamp, easing: ease }).toFixed(dec);
const In = ({ fr, d, children, dy = 50, dx = 0, style = {}, damping = 13 }) => {
  const p = pop(fr, d, damping);
  if (fr < d) return null;
  return <div style={{ opacity: Math.min(1, p * 1.4), transform: `translate(${(1 - p) * dx}px, ${(1 - p) * dy}px) scale(${0.85 + 0.15 * p})`, ...style }}>{children}</div>;
};
const flashAt = (fr, ds) => ds.reduce((s, d) => s + Math.max(0, 1 - Math.abs(fr - d) / 5) * 0.45, 0);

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
const Card = ({ children, w = 960, h, glow, c, style = {} }) => (
  <div style={{ width: w, height: h, borderRadius: 28, background: WIN, border: `3px solid ${c || (glow ? PINK : LINE)}`, boxShadow: glow ? `0 0 50px ${PINKA(0.4)}` : "none", boxSizing: "border-box", padding: "22px 30px", ...style }}>{children}</div>
);
const Big = ({ children, fr, d, top = 130, bg = PINK, rot = 0, size = 150 }) => (
  <div style={{ position: "absolute", top, width: "100%", textAlign: "center", zIndex: 6, transform: `scale(${d <= 0 ? interpolate(fr, [0, 8], [1.15, 1], clamp) : 0.55 + 0.45 * pop(fr, d, 9)})` }}>
    <span style={{ display: "inline-block", fontFamily: lora, fontStyle: "italic", fontSize: size, color: "#fff", background: bg, padding: "0 42px", borderRadius: 30, transform: `rotate(${rot}deg)`, whiteSpace: "nowrap", boxShadow: "0 20px 60px rgba(0,0,0,0.5)" }}>{children}</span>
  </div>
);
const Pill = ({ children, bg = "rgba(52,211,153,0.16)", c = GREEN, size = 40, style = {} }) => (
  <span style={{ display: "inline-block", fontFamily: inter, fontWeight: 800, fontSize: size, color: c, background: bg, border: `2px solid ${c}`, padding: "8px 26px", borderRadius: 40, whiteSpace: "nowrap", ...style }}>{children}</span>
);
const Stamp = ({ fr, d, children, c = PINK, rot = -8, size = 90, style = {} }) => {
  if (fr < d) return null;
  const p = pop(fr, d, 8);
  return <div style={{ display: "inline-block", fontFamily: inter, fontWeight: 800, fontSize: size, color: c, border: `8px solid ${c}`, borderRadius: 24, padding: "4px 30px", transform: `rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: Math.min(1, p * 1.6), background: "rgba(10,6,24,0.85)", whiteSpace: "nowrap", ...style }}>{children}</div>;
};
const Spin = ({ fr, c = AMBER, s = 34 }) => (
  <div style={{ width: s, height: s, borderRadius: s, border: `5px solid rgba(255,255,255,0.15)`, borderTopColor: c, transform: `rotate(${fr * 18}deg)`, boxSizing: "border-box" }} />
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
const Wrap = ({ children, top = 360, gap = 30 }) => <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap }}>{children}</div>;
// linha de preço: rótulo + valor (com valor anterior riscado opcional)
const Preco = ({ label, v, old, c = "#fff", size = 110, hot, fr, d }) => (
  <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", width: "100%", opacity: fr >= d ? 1 : 0.0 }}>
    <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 44, color: hot ? "#fff" : BODY }}>{label}</span>
    <span style={{ display: "flex", alignItems: "baseline", gap: 22 }}>
      {old && <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: size * 0.55, color: GREY, textDecoration: "line-through", textDecorationColor: RED, textDecorationThickness: 6 }}>{old}</span>}
      <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: size, color: c, lineHeight: 1 }}>{v}</span>
    </span>
  </div>
);

export const calculateGeminiPrecoMetadata = async () => {
  const wj = await fetch(f("audio/words.json")).then((r) => r.json());
  const words = wj.words.map((w, i) => ({ ...w, i }));
  const end = words[words.length - 1].e;
  return { durationInFrames: Math.ceil((end + TAIL) * FPS), props: { words, endSec: end + TAIL } };
};

// ---------- 0: gancho (0 – "Quatro jeitos… no final") ----------
const Hook = ({ fr }) => {
  const d3 = at(3), d6 = at(6), d8 = at(8), d9 = at(9), d10 = at(10), d12 = at(12), d14 = at(14), d15 = at(15), d17 = at(17), d20 = at(20);
  let big = "dobrou?", bigD = 0, size = 170, bg = PINK, rot = -3;
  if (fr >= d8 && fr < d10) { big = "DOBRADO"; bigD = d8; size = 150; bg = RED; rot = 2; }
  else if (fr >= d10 && fr < d15) { big = "acabou"; bigD = d10; size = 160; bg = RED; rot = -2; }
  else if (fr >= d15) { big = "4 jeitos"; bigD = d15; size = 150; bg = PINK; rot = 2; }
  const flash = flashAt(fr, [0, d8, d10, d12, d15, d20]);
  const zoom0 = interpolate(fr, [0, 8], [1.15, 1], clamp);
  const novo = fr >= d8;
  const val = novo ? num(fr, d8, d8 + 9, 10, 20) : (10 + 0.4 * Math.sin(fr / 2)).toFixed(0);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: PINKA(Math.min(0.45, flash)) }} />
      <Big fr={fr} d={bigD} size={size} top={130} rot={rot} bg={bg}>{big}</Big>
      {fr < d10 && (
        <div style={{ position: "absolute", top: 400, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${zoom0}) translateX(${shake(fr, 0, 12) + shake(fr, d8, 16)}px)` }}>
          <Janela title="fatura · API do Gemini" w={960} h={760} glow>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26, marginTop: 4 }}>
              <div style={{ display: "flex", gap: 16, alignItems: "center", height: 64 }}>
                <Pill size={36} c={CYAN} bg="rgba(94,231,255,0.12)">Gemini 4 Carbon · saída</Pill>
                {fr >= d3 && <In fr={fr} d={d3}><Pill size={36} c={PINK} bg={PINKA(0.15)}>API</Pill></In>}
              </div>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 250, lineHeight: 1, color: novo ? RED : "#fff", transform: `scale(${novo ? 1 + 0.12 * Math.max(0, 1 - (fr - d8) / 8) : 1})` }}>
                ${val}
              </div>
              <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: GREY }}>por 1 milhão de tokens</div>
              <div style={{ display: "flex", gap: 40, alignItems: "flex-end", height: 190 }}>
                {[["nov", 0.5, false], ["dez", novo ? 0.5 + 0.5 * ease(lin(fr, d8, d8 + 10)) : 0.5, true]].map(([m, h, hot]) => (
                  <div key={m} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 200, height: 150 * h, borderRadius: "16px 16px 0 0", background: hot && novo ? `linear-gradient(180deg, ${RED}, #8a2a40)` : "rgba(190,170,255,0.45)" }} />
                    <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: BODY }}>{m}</div>
                  </div>
                ))}
                {fr >= d6 && fr < d8 && <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 120, color: AMBER, opacity: fr % 8 < 5 ? 1 : 0.3, alignSelf: "center" }}>?</div>}
                {fr >= d9 && <In fr={fr} d={d9}><Stamp fr={fr} d={d9} size={90} rot={-6} c={RED}>2×</Stamp></In>}
              </div>
            </div>
          </Janela>
        </div>
      )}
      {fr >= d10 && fr < d15 && (
        <Wrap top={400} gap={30}>
          <In fr={fr} d={d10}>
            <Card w={960} h={640} glow c={RED}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26, marginTop: 10 }}>
                <div style={{ display: "flex", gap: 24 }}>
                  {[["Gemini 4 Carbon", PINK], ["Gemini 4 Argon", CYAN]].map(([t, c], k) => (
                    <In key={t} fr={fr} d={d10 + 2 + k * 3} dy={80}><div style={{ padding: "18px 28px", borderRadius: 24, border: `4px solid ${c}`, fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff", background: "rgba(255,255,255,0.05)" }}>{t}</div></In>
                  ))}
                </div>
                <div style={{ position: "relative", width: 820, height: 250, borderRadius: 26, border: `5px dashed ${AMBER}`, background: "rgba(251,191,36,0.10)", display: "flex", alignItems: "center", justifyContent: "center", gap: 20, transform: `rotate(${fr >= d14 ? (fr - d14) * 1.2 : 0}deg) translateY(${fr >= d14 ? (fr - d14) * 5 : 0}px)` }}>
                  <span style={{ fontSize: 100 }}>🏷️</span>
                  <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 70, color: AMBER }}>preço de lançamento</span>
                </div>
                <div style={{ position: "absolute", top: 330, left: 120 }}><Stamp fr={fr} d={d12} size={110} rot={-8} c={RED}>ACABOU</Stamp></div>
              </div>
            </Card>
          </In>
        </Wrap>
      )}
      {fr >= d15 && (
        <Wrap top={400} gap={30}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 440px)", gap: 30 }}>
            {[["🤖", "o modelo", d15], ["🧠", "o raciocínio", d15 + 5], ["📦", "o lote", d15 + 9], ["🪙", "o preço", d15 + 13]].map(([ic, t, d], k) => (
              <In key={t} fr={fr} d={d} dy={90}>
                <div style={{ height: 300, borderRadius: 28, background: WIN, border: `4px solid ${PINKA(0.6)}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, boxShadow: `0 0 ${30 + 20 * Math.max(0, Math.sin((fr - d) / 5))}px ${PINKA(0.35)}` }}>
                  <div style={{ fontSize: 110, filter: "blur(9px)" }}>{ic}</div>
                  <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff", filter: "blur(7px)" }}>{k + 1} · {t}</div>
                  <div style={{ position: "absolute", fontFamily: MONO, fontWeight: 800, fontSize: 130, color: "rgba(255,255,255,0.9)" }}>?</div>
                </div>
              </In>
            ))}
          </div>
          <In fr={fr} d={d20}><Pill size={50} c={AMBER} bg="rgba(251,191,36,0.15)" style={{ transform: `scale(${1 + 0.05 * Math.sin(fr / 4)})` }}>no final…</Pill></In>
        </Wrap>
      )}
    </AbsoluteFill>
  );
};

// ---------- 1: 30 de novembro ----------
const Cena1 = ({ fr }) => {
  const d0 = at(22), d30 = at(23), dNov = at(25), dPreco = at(27), dCarbon = at(31), dArgon = at(34), dFim = at(35);
  const cells = Array.from({ length: 35 }, (_, k) => k + 1);
  return (
    <AbsoluteFill>
      <Wrap top={260} gap={24}>
        <In fr={fr} d={d0}><Pill size={44} c={AMBER} bg="rgba(251,191,36,0.15)">🏷️ preço de lançamento</Pill></In>
        <Card w={960} h={700} glow>
          <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 52, color: "#fff", marginBottom: 14, transform: `scale(${fr >= dNov ? 1 + 0.06 * Math.max(0, 1 - (fr - dNov) / 8) : 1})` }}>
            {fr >= dNov ? <>novembro <span style={{ color: GREY }}>2026</span></> : "calendário"}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 10 }}>
            {cells.map((k) => {
              const real = k <= 30;
              const is30 = k === 30, isDez = k === 31;
              const on30 = is30 && fr >= d30;
              const done = is30 && fr >= dFim;
              const vis = lin(fr, d0 + k * 0.3, d0 + k * 0.3 + 5);
              return (
                <div key={k} style={{ height: 78, borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", fontFamily: MONO, fontWeight: 800, fontSize: 32,
                  background: on30 ? (done ? "rgba(255,92,122,0.25)" : PINK) : isDez && fr >= dFim ? "rgba(52,211,153,0.15)" : "rgba(255,255,255,0.05)",
                  border: `3px solid ${on30 ? (done ? RED : PINK) : isDez && fr >= dFim ? GREEN : "transparent"}`,
                  color: real || (isDez && fr >= dFim) ? "#fff" : "transparent", opacity: vis,
                  transform: `scale(${on30 && !done ? 1.12 + 0.05 * Math.sin(fr / 3) : 1})`, boxShadow: on30 && !done ? `0 0 40px ${PINKA(0.8)}` : "none" }}>
                  {isDez ? (fr >= dFim ? <><span style={{ fontSize: 26, color: GREEN }}>dez</span><span>1</span></> : "") : real ? k : ""}
                </div>
              );
            })}
          </div>
          {fr >= dFim && <div style={{ position: "absolute", right: 40, top: 270 }}><Stamp fr={fr} d={dFim} size={64} rot={-6} c={RED}>ENCERRADA</Stamp></div>}
        </Card>
        <div style={{ display: "flex", gap: 24 }}>
          {[["Carbon", PINK, dCarbon], ["Argon", CYAN, dArgon]].map(([t, c, d]) => (
            <In key={t} fr={fr} d={d} dy={80}><div style={{ padding: "16px 30px", borderRadius: 26, border: `4px solid ${fr >= dFim ? RED : c}`, fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff", background: "rgba(255,255,255,0.05)", opacity: fr >= dFim ? 0.7 : 1 }}>Gemini 4 {t} {fr >= dFim ? "✕" : "🏷️"}</div></In>
          ))}
        </div>
      </Wrap>
    </AbsoluteFill>
  );
};

// ---------- 2: antes ----------
const Cena2 = ({ fr }) => {
  const d0 = at(36), dCusta = at(38), dDois = at(39), dEntr = at(41), dDez = at(44), dSaida = at(45), dTag = at(46);
  return (
    <AbsoluteFill>
      <Wrap top={330} gap={26}>
        <In fr={fr} d={d0}><Pill size={46} c={PINK} bg={PINKA(0.15)}>Gemini 4 Carbon</Pill></In>
        <In fr={fr} d={d0 + 2} dy={90}>
          <Card w={960} h={640} glow>
            <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 42, color: AMBER, marginBottom: 20 }}>🏷️ preço de lançamento · por 1M tokens</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 50, marginTop: 40 }}>
              <div style={{ padding: "20px 24px", borderRadius: 22, background: fr >= dEntr && fr < dDez ? PINKA(0.2) : "transparent", border: `3px solid ${fr >= dEntr && fr < dDez ? PINK : "transparent"}` }}>
                <Preco label="entrada" v={fr >= dDois ? `$${num(fr, dDois, dDois + 6, 0, 2, 2)}` : "$0.00"} fr={fr} d={dCusta} hot={fr >= dEntr} size={120} />
              </div>
              <div style={{ padding: "20px 24px", borderRadius: 22, background: fr >= dSaida ? PINKA(0.2) : "transparent", border: `3px solid ${fr >= dSaida ? PINK : "transparent"}` }}>
                <Preco label="saída" v={fr >= dDez ? `$${num(fr, dDez, dDez + 6, 0, 10, 2)}` : "$0.00"} fr={fr} d={dCusta + 1} hot={fr >= dSaida} size={120} />
              </div>
            </div>
            {fr >= dTag && <div style={{ position: "absolute", right: 30, top: 14, transform: `rotate(${12 * Math.sin((fr - dTag) / 5)}deg)`, transformOrigin: "50% 0", fontSize: 90 }}>🏷️</div>}
          </Card>
        </In>
      </Wrap>
    </AbsoluteFill>
  );
};

// ---------- 3: agora ----------
const Cena3 = ({ fr }) => {
  const d0 = at(47), dDuas = at(49), dQuatro = at(51), dVinte = at(53), dPor = at(54), dDobrou = at(58);
  const col = (nome, c, old, d, v4, v20, showOld) => (
    <In fr={fr} d={d} dy={90}>
      <Card w={460} h={640} glow c={c}>
        <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: c, marginBottom: 26 }}>Gemini 4 {nome}</div>
        <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 34, color: GREY }}>entrada</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
          {showOld && <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: GREY, textDecoration: "line-through", textDecorationColor: RED, textDecorationThickness: 5 }}>$2</span>}
          <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 96, color: fr >= dQuatro ? "#fff" : GREY }}>${fr >= dQuatro ? "4" : "–"}</span>
        </div>
        <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 34, color: GREY, marginTop: 30 }}>saída</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
          {showOld && <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: GREY, textDecoration: "line-through", textDecorationColor: RED, textDecorationThickness: 5 }}>$10</span>}
          <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 96, color: fr >= dVinte ? RED : GREY, transform: `scale(${fr >= dVinte ? 1 + 0.1 * Math.max(0, 1 - (fr - dVinte) / 8) : 1})`, display: "inline-block" }}>${fr >= dVinte ? "20" : "–"}</span>
        </div>
      </Card>
    </In>
  );
  return (
    <AbsoluteFill>
      <Wrap top={300} gap={26}>
        <In fr={fr} d={d0}><Pill size={50} c={GREEN} bg="rgba(52,211,153,0.14)">agora · 1º de dezembro</Pill></In>
        <div style={{ display: "flex", gap: 40, transform: `translateX(${shake(fr, dDobrou, 14)}px)` }}>
          {col("Carbon", PINK, true, d0 + 2, 4, 20, true)}
          {col("Argon", CYAN, false, dDuas, 4, 20, false)}
        </div>
        {fr >= dPor && <In fr={fr} d={dPor}><Pill size={42} c={BODY} bg="rgba(255,255,255,0.06)">por milhão de tokens</Pill></In>}
        {fr >= dDobrou && <div style={{ position: "absolute", top: 560, left: 250 }}><Stamp fr={fr} d={dDobrou} size={170} rot={-8} c={RED}>2×</Stamp></div>}
      </Wrap>
    </AbsoluteFill>
  );
};

// ---------- 4: o vinte ----------
const Cena4 = ({ fr }) => {
  const d0 = at(59), dDoi = at(62), dVinte = at(65), dSaida = at(67);
  const v = fr < dVinte ? num(fr, d0, dDoi, 4, 14, 0) : num(fr, dVinte, dVinte + 6, 14, 20, 0);
  return (
    <AbsoluteFill>
      <Wrap top={360} gap={26}>
        <In fr={fr} d={d0}><Pill size={44} c={RED} bg="rgba(255,92,122,0.14)">o número que dói</Pill></In>
        <Card w={960} h={700} glow c={RED}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, marginTop: 20 }}>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 330, lineHeight: 1, color: fr >= dVinte ? RED : "#fff", transform: `translateX(${shake(fr, dDoi, 14) + shake(fr, dVinte, 10)}px) scale(${fr >= dVinte ? 1 + 0.12 * Math.max(0, 1 - (fr - dVinte) / 8) : 1})` }}>${v}</div>
            <div style={{ height: 80, display: "flex", alignItems: "center", gap: 20 }}>
              {fr >= dDoi && <In fr={fr} d={dDoi}><span style={{ fontSize: 80 }}>💥</span></In>}
              {fr >= dSaida && <In fr={fr} d={dSaida}><Pill size={50} c={PINK} bg={PINKA(0.15)}>saída · por 1M tokens</Pill></In>}
            </div>
            <div style={{ display: "flex", gap: 18, marginTop: 14 }}>
              {Array.from({ length: 10 }, (_, k) => <div key={k} style={{ width: 62, height: 62, borderRadius: 31, fontSize: 40, display: "flex", alignItems: "center", justifyContent: "center", opacity: fr >= dVinte + k * 1.2 ? 1 : 0.1, transform: `translateY(${fr >= dVinte + k * 1.2 ? -8 * Math.sin((fr - dVinte - k) / 4) : 0}px)` }}>💸</div>)}
            </div>
          </div>
        </Card>
      </Wrap>
    </AbsoluteFill>
  );
};

// ---------- 5: raciocínio ----------
const Cena5 = ({ fr }) => {
  const d0 = at(68), dTok = at(71), dRac = at(73), dGasta = at(78), dMais = at(80), dPaga = at(83);
  const nResp = Math.round(24 * lin(fr, dTok, dTok + 14));
  const nRac = Math.round(interpolate(fr, [dRac - 3, dGasta, dMais, dPaga], [0, 14, 22, 52], clamp));
  const conta = Math.min(1, (nResp * 0.012 + nRac * 0.016));
  return (
    <AbsoluteFill>
      <Wrap top={300} gap={22}>
        <In fr={fr} d={d0}><Pill size={44} c={PINK} bg={PINKA(0.15)}>a saída inclui…</Pill></In>
        <Card w={960} h={780} glow>
          <div style={{ display: "flex", gap: 30 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 36, color: BODY, marginBottom: 12 }}>✍️ resposta</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, minHeight: 130 }}>
                {Array.from({ length: nResp }, (_, k) => <div key={k} style={{ width: 34, height: 34, borderRadius: 10, background: PINK }} />)}
              </div>
              <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 36, color: fr >= dRac ? AMBER : BODY, marginTop: 28, marginBottom: 12 }}>💭 raciocínio {fr >= dGasta && fr < dMais && <span style={{ display: "inline-block", verticalAlign: "middle", marginLeft: 12 }}><Spin fr={fr} s={30} /></span>}</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, minHeight: 240 }}>
                {Array.from({ length: nRac }, (_, k) => <div key={k} style={{ width: 34, height: 34, borderRadius: 10, background: AMBER, boxShadow: fr >= dRac && fr < dGasta ? `0 0 16px ${AMBER}` : "none" }} />)}
              </div>
            </div>
            <div style={{ width: 150, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 32, color: BODY }}>conta</div>
              <div style={{ width: 90, height: 560, borderRadius: 24, background: "rgba(255,255,255,0.07)", position: "relative", overflow: "hidden", border: `3px solid ${LINE}` }}>
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${conta * 100}%`, background: conta > 0.7 ? `linear-gradient(0deg, #8a2a40, ${RED})` : `linear-gradient(0deg, #8a2a86, ${PINK})` }} />
              </div>
              <div style={{ fontSize: 56 }}>{conta > 0.7 ? "💸" : "🪙"}</div>
            </div>
          </div>
          {fr >= dMais && <div style={{ position: "absolute", left: 30, bottom: 20 }}><Pill size={40} c={RED} bg="rgba(255,92,122,0.14)">pensou mais = pagou mais</Pill></div>}
        </Card>
      </Wrap>
    </AbsoluteFill>
  );
};

// ---------- 6: Argon ----------
const Cena6 = ({ fr }) => {
  const d0 = at(85), dGoogle = at(87), dMenos = at(91), dMesmo = at(97), dMenor = at(101);
  const barC = 0.92 * ease(lin(fr, dGoogle + 2, dMenos + 6));
  const barA = (0.92 - 0.45 * ease(lin(fr, dMenos, dMenos + 10))) * ease(lin(fr, dGoogle + 2, dMenos + 6));
  const Linha = ({ nome, c, v, tag }) => (
    <div style={{ marginBottom: 34 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff", marginBottom: 12 }}><span style={{ color: c }}>{nome}</span>{tag}</div>
      <div style={{ height: 70, borderRadius: 35, background: "rgba(255,255,255,0.07)", overflow: "hidden", border: `2px solid ${LINE}` }}>
        <div style={{ width: `${v * 100}%`, height: "100%", borderRadius: 35, background: `linear-gradient(90deg, #8a6a10, ${AMBER})` }} />
      </div>
    </div>
  );
  return (
    <AbsoluteFill>
      <Wrap top={290} gap={22}>
        <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
          <In fr={fr} d={d0}><Pill size={46} c={CYAN} bg="rgba(94,231,255,0.12)">Gemini 4 Argon</Pill></In>
          {fr >= dGoogle && <In fr={fr} d={dGoogle}><Pill size={38} c={BODY} bg="rgba(255,255,255,0.06)">segundo o Google</Pill></In>}
        </div>
        <Card w={960} h={440} glow>
          <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 36, color: GREY, marginBottom: 22 }}>💭 raciocínio por resposta</div>
          <Linha nome="Carbon" c={PINK} v={barC} tag={fr >= dMenos + 6 ? <span style={{ color: GREY }}>mais</span> : null} />
          <Linha nome="Argon" c={CYAN} v={barA} tag={fr >= dMenos + 6 ? <span style={{ color: GREEN }}>menos ✓</span> : null} />
        </Card>
        {fr >= dMesmo && (
          <In fr={fr} d={dMesmo} dy={80}>
            <Card w={960} h={250} c={fr >= dMenor ? GREEN : undefined}>
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 30, height: "100%" }}>
                <Pill size={46} c={PINK} bg={PINKA(0.12)}>$4 · $20</Pill>
                <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 80, color: "#fff", transform: `scale(${pop(fr, dMesmo + 3, 8)})`, display: "inline-block" }}>=</span>
                <Pill size={46} c={CYAN} bg="rgba(94,231,255,0.12)">$4 · $20</Pill>
              </div>
            </Card>
          </In>
        )}
        {fr >= dMenor && <In fr={fr} d={dMenor}><Pill size={50} c={GREEN}>✓ conta menor no Argon</Pill></In>}
      </Wrap>
    </AbsoluteFill>
  );
};

// ---------- 7: cache ----------
const Cena7 = ({ fr }) => {
  const d0 = at(103), dCome = at(107), dRep = at(112), dVinte = at(114), dNao = at(116), dVale = at(119), dMil = at(123), dOk = at(125);
  const linhas = ["Você é um assistente de…", "Regras da empresa: …", "Histórico do cliente: …"];
  const win = (title, ghost) => (
    <Janela title={title} w={460} h={420} glow={!ghost && fr >= dRep}>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {linhas.map((t, k) => (
          <div key={k} style={{ padding: "10px 14px", borderRadius: 12, fontFamily: MONO, fontWeight: 800, fontSize: 24, color: "#fff", background: fr >= (ghost ? dRep + k * 3 : dCome + k * 2) ? PINKA(0.28) : "rgba(255,255,255,0.05)", border: `2px solid ${fr >= (ghost ? dRep + k * 3 : dCome + k * 2) ? PINK : "transparent"}`, opacity: ghost ? lin(fr, dRep + k * 3 - 2, dRep + k * 3 + 3) : 1 }}>{t}</div>
        ))}
        <div style={{ padding: "10px 14px", borderRadius: 12, fontFamily: MONO, fontWeight: 800, fontSize: 24, color: BODY, background: "rgba(255,255,255,0.05)", opacity: ghost ? lin(fr, dRep + 10, dRep + 14) : 1 }}>{ghost ? "Pergunta nova #2" : "Pergunta #1"}</div>
      </div>
      {ghost && fr >= dRep + 8 && <div style={{ position: "absolute", right: 20, bottom: 14, fontSize: 52 }}>🔁</div>}
    </Janela>
  );
  const antes = fr < dVinte ? 4 : Math.max(0.2, 4 - 3.8 * ease(lin(fr, dVinte, dVinte + 8)));
  return (
    <AbsoluteFill>
      <Wrap top={300} gap={22}>
        <In fr={fr} d={d0}><Pill size={46} c={GREEN} bg="rgba(52,211,153,0.14)">cache automático</Pill></In>
        <div style={{ display: "flex", gap: 30 }}>{win("pedido 1", false)}{fr >= dRep - 2 ? win("pedido 2", true) : <div style={{ width: 460, height: 420 }} />}</div>
        {fr >= dRep && (
          <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
            <In fr={fr} d={dRep}><Pill size={36} c={AMBER} bg="rgba(251,191,36,0.15)">começo repetido</Pill></In>
            <div style={{ display: "flex", alignItems: "baseline", gap: 20 }}>
              <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: fr >= dNao ? 56 : 110, color: fr >= dNao ? GREY : "#fff", textDecoration: fr >= dNao ? "line-through" : "none", textDecorationColor: RED, textDecorationThickness: 6 }}>${fr >= dNao ? "4.00" : antes.toFixed(2)}</span>
              {fr >= dVinte && <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 110, color: GREEN, transform: `scale(${1 + 0.1 * Math.max(0, 1 - (fr - dVinte) / 8)})`, display: "inline-block" }}>$0.20</span>}
            </div>
          </div>
        )}
        {fr >= dVale && (
          <In fr={fr} d={dVale} dy={70}>
            <Card w={960} h={190} c={fr >= dOk ? GREEN : undefined}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontWeight: 800, fontSize: 34, color: "#fff", marginBottom: 14 }}><span>tamanho do prompt</span><span style={{ color: fr >= dOk ? GREEN : AMBER }}>{Math.round(Number(num(fr, dVale + 2, dMil + 6, 0, 4096, 0))).toLocaleString("pt-BR")} tokens</span></div>
              <div style={{ position: "relative", height: 46, borderRadius: 23, background: "rgba(255,255,255,0.07)", overflow: "hidden" }}>
                <div style={{ width: `${lin(fr, dVale + 2, dMil + 6) * 100}%`, height: "100%", background: fr >= dOk ? GREEN : PINK, borderRadius: 23 }} />
              </div>
              <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 30, color: fr >= dOk ? GREEN : GREY, marginTop: 8 }}>{fr >= dOk ? "✓ cache ligado (mínimo 4.096)" : "mínimo 4.096"}</div>
            </Card>
          </In>
        )}
      </Wrap>
    </AbsoluteFill>
  );
};

// ---------- 8: lote ----------
const Cena8 = ({ fr }) => {
  const d0 = at(126), dLote = at(130), dMetade = at(132), dEsp = at(136), dPode = at(138);
  const tasks = 7;
  const preco = fr < dMetade ? 1 : 1 - 0.5 * ease(lin(fr, dMetade, dMetade + 8));
  return (
    <AbsoluteFill>
      <Wrap top={300} gap={26}>
        <In fr={fr} d={d0}><Pill size={46} c={CYAN} bg="rgba(94,231,255,0.12)">API em lote (batch)</Pill></In>
        <Card w={960} h={420} glow>
          <div style={{ position: "relative", height: 340 }}>
            {Array.from({ length: tasks }, (_, k) => {
              const t0 = d0 + 2 + k * 3;
              const p = ease(lin(fr, t0, t0 + 14));
              const x = 20 + 120 * k * (1 - p) + (1 - (1 - p)) * 0;
              const tx = interpolate(p, [0, 1], [0, 520]);
              return fr >= t0 && <div key={k} style={{ position: "absolute", left: 20 + (k % 4) * 0 + tx * 0 + (1 - p) * 0 + interpolate(p, [0, 1], [10 + k * 12, 560]), top: 30 + (k % 3) * 80 + interpolate(p, [0, 1], [0, 40 - (k % 3) * 40]), width: 80, height: 64, borderRadius: 14, background: PINKA(0.35), border: `3px solid ${PINK}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, opacity: 1 - 0.7 * lin(fr, t0 + 12, t0 + 16) }}>📄</div>;
            })}
            <div style={{ position: "absolute", right: 20, top: 40, width: 260, height: 260, borderRadius: 30, border: `5px solid ${fr >= dLote ? CYAN : LINE}`, background: "rgba(94,231,255,0.08)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, boxShadow: fr >= dLote ? `0 0 50px rgba(94,231,255,0.4)` : "none" }}>
              <div style={{ fontSize: 100 }}>📦</div>
              <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 38, color: "#fff" }}>lote</div>
            </div>
          </div>
        </Card>
        {fr >= dMetade && (
          <In fr={fr} d={dMetade} dy={70}>
            <Card w={960} h={230} c={GREEN}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: inter, fontWeight: 800, fontSize: 38, color: "#fff", marginBottom: 14 }}><span>preço</span><span style={{ color: GREEN, fontFamily: MONO }}>{Math.round(preco * 100)}% {preco < 0.6 && "· −50%"}</span></div>
              <div style={{ height: 56, borderRadius: 28, background: "rgba(255,255,255,0.07)", overflow: "hidden" }}><div style={{ width: `${preco * 100}%`, height: "100%", borderRadius: 28, background: preco < 0.6 ? GREEN : PINK }} /></div>
              <div style={{ marginTop: 14, fontFamily: inter, fontWeight: 800, fontSize: 32, color: GREY }}>{fr >= dEsp ? <span style={{ color: AMBER }}>⏳ resposta depois, sem pressa</span> : "metade do preço"}</div>
            </Card>
          </In>
        )}
        {fr >= dPode && <In fr={fr} d={dPode}><Pill size={44} c={AMBER} bg="rgba(251,191,36,0.15)">pode esperar? use lote</Pill></In>}
      </Wrap>
    </AbsoluteFill>
  );
};

// ---------- 9: Hydrogen ----------
const Cena9 = ({ fr }) => {
  const d0 = at(140), dEntr = at(143), dSaida = at(148), dGratis = at(154);
  const bar = (label, vH, vA, dd, txtH, txtA) => (
    <div style={{ marginBottom: 30 }}>
      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 36, color: BODY, marginBottom: 8 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 8 }}>
        <div style={{ width: 130, fontFamily: inter, fontWeight: 800, fontSize: 28, color: CYAN }}>Argon</div>
        <div style={{ width: 600 * 1 * lin(fr, dd, dd + 8), height: 44, borderRadius: 22, background: `linear-gradient(90deg, #1a6a80, ${CYAN})` }} />
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 32, color: "#fff", opacity: lin(fr, dd + 6, dd + 8) }}>{txtA}</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 130, fontFamily: inter, fontWeight: 800, fontSize: 28, color: GREEN }}>Hydrogen</div>
        <div style={{ width: 600 * vH * ease(lin(fr, dd + 4, dd + 14)), height: 44, borderRadius: 22, background: `linear-gradient(90deg, #12795a, ${GREEN})` }} />
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 32, color: GREEN, opacity: lin(fr, dd + 10, dd + 12) }}>{txtH}</div>
      </div>
    </div>
  );
  return (
    <AbsoluteFill>
      <Wrap top={300} gap={24}>
        <In fr={fr} d={d0}><Pill size={50} c={GREEN} bg="rgba(52,211,153,0.14)">Gemini 4 Hydrogen</Pill></In>
        <Card w={960} h={660} glow c={fr >= dGratis ? GREEN : undefined}>
          {fr >= dEntr - 2 && bar("entrada · por 1M tokens", 1.5 / 4, 1, dEntr - 2, "$1.50", "$4")}
          {fr >= dSaida - 2 && bar("saída · por 1M tokens", 7.5 / 20, 1, dSaida - 2, "$7.50", "$20")}
          {fr < dEntr - 2 && <div style={{ display: "flex", justifyContent: "center", marginTop: 160 }}><Spin fr={fr} c={GREEN} s={90} /></div>}
        </Card>
        {fr >= dGratis && <div style={{ position: "absolute", top: 640, right: 60 }}><Stamp fr={fr} d={dGratis} size={70} rot={-6} c={GREEN}>🎁 PLANO GRÁTIS</Stamp></div>}
      </Wrap>
    </AbsoluteFill>
  );
};

// ---------- CTA ----------
const Cta = ({ fr }) => {
  const d0 = at(157), dQuem = at(159), dApi = at(164), dEquipe = at(168), dSalva = at(170);
  const send = ease(lin(fr, dQuem, dQuem + 14));
  return (
    <AbsoluteFill>
      <Wrap top={260} gap={30}>
        <In fr={fr} d={d0}><div style={{ fontFamily: inter, fontWeight: 800, fontSize: 70, color: "#fff", textAlign: "center", lineHeight: 1.08 }}>quem paga a <span style={{ fontFamily: lora, fontStyle: "italic", background: PINK, padding: "0 18px", borderRadius: 16 }}>conta</span>?</div></In>
        <Janela title="mensagem direta" w={940} h={470} glow={fr >= dQuem + 10}>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <In fr={fr} d={dQuem} dx={120} dy={0}>
              <div style={{ alignSelf: "flex-end", maxWidth: 700, padding: "20px 28px", borderRadius: 28, background: PINK, fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff", marginLeft: 150 }}>olha o preço novo do Gemini 4 👀</div>
            </In>
            {fr >= dApi && <In fr={fr} d={dApi} dx={-120} dy={0}><div style={{ alignSelf: "flex-start", maxWidth: 560, padding: "20px 28px", borderRadius: 28, background: "rgba(255,255,255,0.12)", fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff" }}>vou revisar a conta da API!</div></In>}
          </div>
          {fr >= dQuem && fr < dQuem + 16 && <div style={{ position: "absolute", right: 40 + send * 120, bottom: 30 + send * 40, fontSize: 80, opacity: 1 - send * 0.5 }}>✈️</div>}
        </Janela>
        <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
          {fr >= dEquipe && <In fr={fr} d={dEquipe}><div style={{ display: "flex" }}>{["#5b4a8a", PINK, CYAN, AMBER].map((c, k) => <div key={k} style={{ width: 84, height: 84, borderRadius: 42, background: c, border: "4px solid #0b0618", marginLeft: k ? -22 : 0 }} />)}</div></In>}
          {fr >= dSalva && <In fr={fr} d={dSalva}><div style={{ fontFamily: inter, fontWeight: 800, fontSize: 36, color: "#fff", background: PINKA(0.3), border: `3px solid ${PINK}`, padding: "16px 24px", whiteSpace: "nowrap", borderRadius: 22 }}>🔖 salvar</div></In>}
          {fr >= dSalva + 8 && <In fr={fr} d={dSalva + 8}><div style={{ fontFamily: inter, fontWeight: 800, fontSize: 32, color: "#fff", background: PINK, padding: "16px 22px", borderRadius: 20, whiteSpace: "nowrap" }}>Seguir @phanteraicreative</div></In>}
        </div>
      </Wrap>
    </AbsoluteFill>
  );
};

// ---------- legendas ----------
const KEY = new Set(["dobrou", "dobrado", "promocao", "acabou", "20", "vinte", "4", "10", "dolares", "saida", "raciocinio", "pensando", "argon", "carbon", "cache", "lote", "metade", "hydrogen", "gratis", "api", "gemini 4", "30", "novembro", "menos", "mais", "conta", "centavos", "equipe", "paga"]);
const norm = (w) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9+ -]/g, "").trim();
const buildChunks = (words) => {
  const toks = [];
  const tail = (w) => (/\.\.\.$/.test(w.w) ? "..." : /[.,!?:;]$/.test(w.w) ? w.w.slice(-1) : "");
  const nn = (k) => (words[k] ? norm(words[k].w) : "");
  for (let k = 0; k < words.length; k++) {
    const x = words[k], n = norm(x.w);
    const push = (t, j, key = true) => { toks.push({ t: t + tail(words[j]), s: x.s, e: words[j].e, key }); k = j; };
    if (n === "a" && nn(k + 1) === "p" && nn(k + 2) === "i") { push("API", k + 2); continue; }
    if (n === "gemini" && nn(k + 1) === "quatro") { push("Gemini 4", k + 1); continue; }
    if (n === "trinta" && nn(k + 1) === "de") { push("30 de", k + 1, true); continue; }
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

export const ShortGeminiPreco = ({ words, endSec }) => {
  const fr = useCurrentFrame();
  W = {}; (words || []).forEach((x) => { W[x.i] = x; });
  if (!words || !words.length) return <AbsoluteFill style={{ background: "#0b0618" }} />;
  const end = Math.round(endSec * FPS);
  const B = [0, at(22), at(36), at(47), at(59), at(68), at(85), at(103), at(126), at(140), at(157), end];
  const scenes = [Hook, Cena1, Cena2, Cena3, Cena4, Cena5, Cena6, Cena7, Cena8, Cena9, Cta];
  const chunks = buildChunks(words);
  const S = (from, src, v, d = 20) => <Sequence key={src + from} from={Math.max(0, from)} durationInFrames={d}><Audio src={staticFile(`sfx/${src}.mp3`)} volume={v} /></Sequence>;
  return (
    <AbsoluteFill>
      <Fundo fr={fr} />
      <Logo fr={fr} />
      {scenes.map((Sc, k) => <Bloco key={k} first={k === 0} fr={fr} a={B[k]} b={B[k + 1]}><Sc fr={fr} /></Bloco>)}
      <Reacao fr={fr} a={0} b={at(9)} pose="surpresa" top={1250} />
      <Reacao fr={fr} a={at(62)} b={at(68)} pose="apontando" top={1280} left />
      <Reacao fr={fr} a={at(154)} b={at(160)} pose="comemorando" top={1290} />
      <Legendas chunks={chunks} fr={fr} />
      <Audio src={f("audio/narracao.mp3")} />
      <Audio src={staticFile(MUSIC)} loop volume={0.17} />
      {S(0, "whoosh", 1, 30)}
      {S(0, "error", 0.55, 15)}
      {S(at(3), "pop", 0.4, 15)}
      {S(at(8), "error", 0.5, 15)}
      {S(at(9), "pop", 0.4, 15)}
      {S(at(10), "whoosh", 0.6, 30)}
      {S(at(12), "error", 0.5, 15)}
      {S(at(15), "pop", 0.4, 15)}
      {S(at(17), "pop", 0.35, 15)}
      {S(at(19), "pop", 0.35, 15)}
      {S(at(20), "riser", 0.3, 30)}
      {B.slice(1, -1).map((b) => S(b - 4, "whoosh", 0.35))}
      {S(at(23), "pop", 0.4, 15)}
      {S(at(31), "pop", 0.35, 15)}
      {S(at(34), "pop", 0.35, 15)}
      {S(at(35), "error", 0.5, 15)}
      {S(at(39), "coin", 0.45, 15)}
      {S(at(44), "coin", 0.45, 15)}
      {S(at(51), "coin", 0.5, 15)}
      {S(at(53), "coin", 0.55, 15)}
      {S(at(58), "error", 0.6, 15)}
      {S(at(62), "error", 0.5, 15)}
      {S(at(65), "ding", 0.4)}
      {S(at(73), "pop", 0.4, 15)}
      {S(at(80), "riser", 0.3, 30)}
      {S(at(83), "error", 0.4, 15)}
      {S(at(91), "ding", 0.45)}
      {S(at(97), "pop", 0.4, 15)}
      {S(at(101), "ding", 0.45)}
      {S(at(112), "pop", 0.4, 15)}
      {S(at(114), "coin", 0.5, 15)}
      {S(at(125), "ding", 0.45)}
      {S(at(132), "coin", 0.5, 15)}
      {S(at(143), "pop", 0.4, 15)}
      {S(at(148), "pop", 0.4, 15)}
      {S(at(154), "ding", 0.5)}
      {S(at(159), "whoosh", 0.4, 20)}
      {S(at(170), "pop", 0.4, 15)}
    </AbsoluteFill>
  );
};

export const CapaGeminiPreco = () => (
  <AbsoluteFill>
    <Fundo fr={40} />
    <Logo fr={999} />
    <div style={{ position: "absolute", top: 300, left: 40, right: 40, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: lora, fontStyle: "italic", fontSize: 150, color: "#fff", background: RED, padding: "0 44px", borderRadius: 28, transform: "rotate(-3deg)", margin: "10px 0 20px" }}>dobrou</div>
      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 104, color: "#fff", lineHeight: 1.04, letterSpacing: -2 }}>o preço do</div>
      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 124, color: "#fff", lineHeight: 1.04, letterSpacing: -2 }}>Gemini 4</div>
    </div>
    <div style={{ position: "absolute", top: 900, left: 60, width: 960 }}>
      <Card w={960} h={330} glow c={RED}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 44, color: BODY }}>Carbon · saída · 1M tokens</span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 40, marginTop: 30 }}>
          <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 90, color: GREY, textDecoration: "line-through", textDecorationColor: RED, textDecorationThickness: 8 }}>$10</span>
          <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 90, color: "#fff" }}>→</span>
          <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 160, color: RED, lineHeight: 1 }}>$20</span>
        </div>
      </Card>
    </div>
    <div style={{ position: "absolute", top: 1330, width: "100%", textAlign: "center" }}><Pill size={50} c={PINK} bg={PINKA(0.15)}>4 jeitos de pagar menos</Pill></div>
  </AbsoluteFill>
);
