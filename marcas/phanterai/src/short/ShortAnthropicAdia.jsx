import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadLora } from "@remotion/google-fonts/Lora";

// Reel 01/12/2026 07:00 — "Anthropic segura o próximo Claude por pelo menos 6 semanas".
// Fonte primária conferida (cópia em fontes/): ensaio "We Must Pace the Frontier, Part 2", de Dario Amodei (novembro/2026):
//   pré-treino do próximo modelo adiado "by at least six weeks, from November to January" para melhorar a segurança dos pesos e o
//   alinhamento; "not due to any safety or security incidents"; estende se não estiver satisfeito em janeiro; 100+ técnicos movidos
//   para segurança/alinhamento; 18.000+ falhas de segurança achadas e corrigidas; clusters restritos para os modelos mais sensíveis;
//   experimento de 14 dias sem usar um modelo novo em pesquisa de capacidades do próximo; lançamento geral de novos modelos de
//   fronteira pausado até melhorar os classificadores de uso indevido.
// Tudo é interface recriada em motion: nenhum print, nenhum logo oficial, nada gerado por IA, nenhum crédito na tela.

export const SAD_SLUG = "phanterai/episodes/shorts-reels-tiktok/reel-2026-12-01-0700-anthropic-adia-proximo-modelo";
export const SAD_FPS = 30;
const MUSIC = "phanterai/music/CuriousFocus.mp3";
const FPS = SAD_FPS;
const f = (p) => staticFile(`${SAD_SLUG}/${p}`);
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

export const calculateAnthropicAdiaMetadata = async () => {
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
const Slider = ({ label, v, c = PINK, w = 860, right }) => (
  <div style={{ width: w }}>
    <div style={{ display: "flex", justifyContent: "space-between", fontFamily: inter, fontWeight: 800, fontSize: 38, color: "#fff", marginBottom: 14 }}><span>{label}</span><span style={{ fontFamily: MONO, color: c }}>{right}</span></div>
    <div style={{ position: "relative", height: 22, borderRadius: 11, background: "rgba(255,255,255,0.1)" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${v * 100}%`, borderRadius: 11, background: c }} />
      <div style={{ position: "absolute", left: `calc(${v * 100}% - 26px)`, top: -15, width: 52, height: 52, borderRadius: 26, background: "#fff", boxShadow: `0 0 24px ${c}` }} />
    </div>
  </div>
);
const CYAN = "#5ee7ff";
const GOLD = "#ffd166";
const Card = ({ children, w = 960, h, glow, c, style = {} }) => (
  <div style={{ width: w, height: h, borderRadius: 28, background: WIN, border: `3px solid ${c || (glow ? PINK : LINE)}`, boxShadow: glow ? `0 0 50px ${PINKA(0.4)}` : "none", boxSizing: "border-box", padding: "22px 30px", ...style }}>{children}</div>
);
const flashAt = (fr, ds) => ds.reduce((s, d) => s + Math.max(0, 1 - Math.abs(fr - d) / 5) * 0.45, 0);
const Mes = ({ t, hot, dim, fr, d }) => (
  <In fr={fr} d={d} dy={90}>
    <div style={{ width: 200, height: 190, borderRadius: 24, border: `4px solid ${hot ? PINK : LINE}`, background: hot ? PINKA(0.2) : WIN, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, opacity: dim ? 0.55 : 1, boxShadow: hot ? `0 0 50px ${PINKA(0.55)}` : "none" }}>
      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 64, color: "#fff" }}>{t}</div>
      <div style={{ fontFamily: MONO, fontSize: 24, color: GREY }}>2026/27</div>
    </div>
  </In>
);
const Lane = ({ y, x, label, c, hot, fr }) => (
  <div style={{ position: "absolute", left: 0, top: y, width: 900, height: 70 }}>
    <div style={{ position: "absolute", left: 160, right: 0, top: 33, height: 4, background: LINE }} />
    <div style={{ position: "absolute", left: 0, top: 6, width: 150, fontFamily: inter, fontWeight: 800, fontSize: 30, color: hot ? PINK : BODY, textAlign: "right" }}>{label}</div>
    <div style={{ position: "absolute", left: 170 + x, top: 8, width: 54, height: 54, borderRadius: 27, background: c, boxShadow: hot ? `0 0 40px ${PINKA(0.8)}` : "none", transform: `scale(${1 + 0.05 * Math.sin(fr / 4)})` }} />
  </div>
);

// ---------- 0: gancho ----------
const Hook = ({ fr }) => {
  const d5 = at(5), d6 = at(6), d8 = at(8), d12 = at(12), d14 = at(14), d20 = at(20), d23 = at(23);
  let big = "6 semanas", bigD = 0, size = 160, bg = PINK, rot = -3;
  if (fr >= d6 && fr < d8) { big = "ninguém obrigou"; bigD = d6; size = 100; rot = 2; }
  else if (fr >= d8 && fr < d20) { big = "o motivo…"; bigD = d8; size = 140; bg = "#5b4a8a"; rot = -2; }
  else if (fr >= d20) { big = "no final…"; bigD = d20; size = 130; rot = 2; }
  const flash = flashAt(fr, [0, d5, d6, d8, d14, d20]);
  const zoom0 = interpolate(fr, [0, 8], [1.15, 1], clamp);
  const prog = interpolate(fr, [0, 40], [0.12, 0.74], { ...clamp, easing: ease });
  const sem = count(fr, 6, 40, 0, 6);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: PINKA(Math.min(0.45, flash)) }} />
      <Big fr={fr} d={bigD} size={size} top={130} rot={rot} bg={bg}>{big}</Big>
      {fr < d8 && (
        <div style={{ position: "absolute", top: 410, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${zoom0}) translateX(${shake(fr, 0, 14) + shake(fr, d6, 14)}px)` }}>
          <Janela title="treino · próximo Claude" w={960} h={700} glow>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 34, marginTop: 6 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <span style={{ fontSize: 84 }}>🧠</span>
                <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 54, color: "#fff" }}>pré-treino do próximo modelo</span>
              </div>
              <Prog v={fr < d5 ? prog : 0.74} w={860} c={fr < d5 ? PINK : AMBER} />
              <div style={{ display: "flex", gap: 24, alignItems: "center", height: 90 }}>
                {fr < d5 ? <><Spin fr={fr} s={50} /><span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: BODY }}>treinando…</span></>
                  : <Pill size={52} c={AMBER} bg="rgba(251,191,36,0.15)" style={{ transform: `scale(${1 + 0.08 * Math.sin(fr / 3)})` }}>⏸ PAUSADO</Pill>}
              </div>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 110, color: fr >= d5 ? RED : "#fff", lineHeight: 1 }}>+{sem} <span style={{ fontSize: 56 }}>semanas</span></div>
              {fr >= d6 && <Stamp fr={fr} d={d6} size={52} rot={-4 + 2 * Math.sin(fr / 4)} c={GOLD}>✋ ninguém obrigou</Stamp>}
            </div>
          </Janela>
        </div>
      )}
      {fr >= d8 && fr < d20 && (
        <div style={{ position: "absolute", top: 410, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
          <Janela title="ensaio · Dario Amodei" w={960} h={620} glow>
            <div style={{ display: "flex", flexDirection: "column", gap: 22, marginTop: 6 }}>
              {[0.9, 0.75, 0.85].map((w, k) => <div key={k} style={{ height: 22, width: `${w * 100 * ease(lin(fr, d8 + k * 3, d8 + k * 3 + 8))}%`, borderRadius: 11, background: "rgba(255,255,255,0.16)" }} />)}
              <div style={{ marginTop: 10, padding: "22px 30px", borderRadius: 24, background: PINKA(0.16), border: `3px solid ${PINK}`, transform: `scale(${pop(fr, at(10), 10)})`, opacity: fr >= at(10) ? 1 : 0 }}>
                <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 36, color: GREY }}>o motivo</div>
                <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 62, color: "#fff", filter: fr < d14 ? `blur(${10 - 5 * lin(fr, at(10), d14)}px)` : "blur(7px)" }}>{fr < d14 ? "██████ ███████" : "███ ████ ██████"}</div>
              </div>
              {fr >= d14 && <div style={{ alignSelf: "center" }}><Pill size={46} c={AMBER} bg="rgba(251,191,36,0.15)">não é o que você imagina</Pill></div>}
            </div>
          </Janela>
        </div>
      )}
      {fr >= d20 && (
        <div style={{ position: "absolute", top: 410, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
          <In fr={fr} d={d20}>
            <Card w={960} h={480} glow>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26, marginTop: 18 }}>
                <div style={{ fontSize: 120, transform: `scale(${1 + 0.06 * Math.sin(fr / 5)})` }}>{fr >= at(28) ? "🔓" : "🔒"}</div>
                <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 52, color: "#fff", textAlign: "center", lineHeight: 1.1 }}>o que muda <span style={{ fontFamily: lora, fontStyle: "italic", background: PINK, padding: "0 16px", borderRadius: 14 }}>pra você</span></div>
                <Prog v={lin(fr, d20, at(29))} w={820} c={GREEN} />
              </div>
            </Card>
          </In>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 1: novembro → janeiro ----------
const Cena1 = ({ fr }) => {
  const d0 = at(29), dNov = at(36), dMove = at(38), dJan = at(40), dRace = at(41), dMeses = at(44), dDoi = at(48);
  const mv = ease(lin(fr, dMove, dMove + 12));
  const x = 25 + (1 - mv) * 0 + mv * 2 * 230; // do NOV (col 0) ao JAN (col 2)
  const sem = count(fr, dMove + 8, dMove + 22, 0, 6);
  const gapA = fr < dDoi ? 0 : ease(lin(fr, dDoi, dDoi + 10));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In fr={fr} d={d0}><Pill size={44} c={PINK} bg={PINKA(0.15)}>🏢 Anthropic · próximo modelo</Pill></In>
      </div>
      <div style={{ position: "absolute", top: 380, left: 60, width: 960, height: 520 }}>
        <div style={{ display: "flex", gap: 30, position: "absolute", top: 150, left: 0 }}>
          {["NOV", "DEZ", "JAN"].map((m, k) => <Mes key={m} t={m} fr={fr} d={d0 + 2 + k * 3} hot={(m === "NOV" && fr >= dNov && fr < dMove) || (m === "JAN" && fr >= dJan && fr % 12 < 8)} dim={m === "DEZ"} />)}
        </div>
        {fr >= d0 + 8 && (
          <div style={{ position: "absolute", top: 40 + 8 * Math.sin(fr / 5), left: x - 10, width: 330, padding: "16px 20px", borderRadius: 24, background: PINK, fontFamily: inter, fontWeight: 800, fontSize: 36, color: "#fff", textAlign: "center", transform: `scale(${0.9 + 0.1 * pop(fr, d0 + 8, 10)})`, boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>🧠 treino do modelo</div>
        )}
        {fr >= dMove + 2 && (
          <div style={{ position: "absolute", top: 40, left: 15, width: 330, padding: "16px 20px", borderRadius: 24, border: `4px dashed ${RED}`, fontFamily: inter, fontWeight: 800, fontSize: 36, color: RED, textAlign: "center", opacity: 0.8 }}>era aqui ✕</div>
        )}
        {fr >= dMove + 8 && (
          <div style={{ position: "absolute", top: 380, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
            <Pill size={64} c={RED} bg="rgba(255,92,122,0.14)" style={{ transform: `scale(${1 + 0.07 * Math.sin(fr / 3)})` }}>+{sem} semanas</Pill>
          </div>
        )}
      </div>
      {fr >= dRace && (
        <div style={{ position: "absolute", top: 930, left: 90, width: 900, height: 330 }}>
          <In fr={fr} d={dRace} dy={80}>
            <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 38, color: BODY, textAlign: "center", marginBottom: 14 }}>a corrida: poucos meses de diferença</div>
          </In>
          <Lane y={70} x={interpolate(fr, [dRace, dMeses], [20, 540], clamp) - gapA * 170 + 18 * Math.sin(fr / 6)} label="Anthropic" c={PINK} hot fr={fr} />
          <Lane y={150} x={interpolate(fr, [dRace + 3, dMeses], [10, 500], clamp) + 26 * Math.sin(fr / 5 + 1) + gapA * 60} label="rival" c="rgba(190,170,255,0.8)" fr={fr} />
          <Lane y={230} x={interpolate(fr, [dRace + 6, dMeses], [0, 470], clamp) + 30 * Math.sin(fr / 7 + 2) + gapA * 90} label="rival" c="rgba(94,231,255,0.8)" fr={fr} />
          {fr >= dDoi && <div style={{ position: "absolute", right: 10, top: 56, transform: `translateX(${shake(fr, dDoi, 12)}px)` }}><Pill size={42} c={RED} bg="rgba(255,92,122,0.14)">isso dói</Pill></div>}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 2: não foi acidente ----------
const Cena2 = ({ fr }) => {
  const d0 = at(50), dNao = at(52), dNen = at(53), dBarra = at(55), dRoubo = at(62), dCer = at(69), dAli = at(73);
  const wrap = (children) => <div style={{ position: "absolute", top: 400, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>{children}</div>;
  if (fr < dNen) {
    return (
      <AbsoluteFill>
        {wrap(<>
          <Card w={960} h={560} glow c={RED}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22, marginTop: 24 }}>
              <div style={{ fontSize: 190, opacity: fr % 8 < 5 ? 1 : 0.35, transform: `scale(${1 + 0.05 * Math.sin(fr / 2)})` }}>🚨</div>
              <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 70, color: "#fff" }}>foi acidente?</div>
              {fr >= dNao && <Stamp fr={fr} d={dNao} size={100} rot={-6} c={RED}>✕ NÃO</Stamp>}
            </div>
          </Card>
        </>)}
      </AbsoluteFill>
    );
  }
  if (fr < dBarra) {
    return (
      <AbsoluteFill>
        {wrap(<>
          <Card w={960} h={560} glow c={GREEN}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26, marginTop: 30 }}>
              <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 48, color: BODY }}>incidentes de segurança</div>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 260, color: GREEN, lineHeight: 1, transform: `scale(${1 + 0.1 * Math.max(0, 1 - (fr - dNen) / 8)})` }}>0</div>
              <Pill size={46} c={GREEN}>✓ atraso por escolha</Pill>
            </div>
          </Card>
        </>)}
      </AbsoluteFill>
    );
  }
  if (fr < dRoubo) {
    const lvl = interpolate(fr, [dBarra, dBarra + 30], [0.45, 0.9], { ...clamp, easing: ease });
    return (
      <AbsoluteFill>
        {wrap(<>
          <Card w={960} h={640} glow>
            <div style={{ display: "flex", gap: 50, alignItems: "flex-end", justifyContent: "center", height: 480, position: "relative", marginTop: 20 }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
                <div style={{ width: 200, height: 420 * 0.45, borderRadius: "18px 18px 0 0", background: "rgba(190,170,255,0.45)" }} />
                <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 36, color: BODY }}>antes</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
                <div style={{ width: 200, height: 420 * lvl, borderRadius: "18px 18px 0 0", background: `linear-gradient(180deg, ${PINK}, #8a2a86)`, boxShadow: `0 0 50px ${PINKA(0.6)}` }} />
                <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 36, color: "#fff" }}>agora</div>
              </div>
              <div style={{ position: "absolute", left: 60, right: 60, bottom: 14 + 420 * lvl + 32, borderTop: `4px dashed ${GOLD}` }} />
              <div style={{ position: "absolute", right: 40, top: 20 }}><Pill size={42} c={GOLD} bg="rgba(255,209,102,0.12)">🛡️ a barra subiu</Pill></div>
            </div>
          </Card>
        </>)}
      </AbsoluteFill>
    );
  }
  if (fr < dAli) {
    const lock = fr >= at(64);
    const ninja = interpolate(fr, [dRoubo + 4, at(64) + 2], [420, 150], clamp);
    return (
      <AbsoluteFill>
        {wrap(<>
          <Card w={960} h={640} glow={lock}>
            <div style={{ position: "relative", height: 520 }}>
              <div style={{ position: "absolute", left: 40, top: 120, width: 500, height: 260, borderRadius: 30, border: `5px solid ${lock ? GREEN : PINK}`, background: lock ? "rgba(52,211,153,0.10)" : PINKA(0.12), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, boxShadow: fr >= dCer ? `0 0 70px ${PINKA(0.8)}` : "none" }}>
                <div style={{ fontSize: 96 }}>🧠</div>
                <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 36, color: "#fff" }}>pesos-do-modelo.bin</div>
              </div>
              <div style={{ position: "absolute", left: 440, top: 70, fontSize: 130, transform: `scale(${pop(fr, at(64), 8)})`, opacity: fr >= at(64) ? 1 : 0 }}>🔒</div>
              <div style={{ position: "absolute", left: 560 + ninja, top: 200, fontSize: 130, transform: `translateX(${fr >= at(64) + 2 ? shake(fr, at(64) + 2, 24) : 0}px) rotate(${fr >= at(64) + 4 ? (fr - at(64) - 4) * 8 : 0}deg)`, opacity: fr >= at(64) + 14 ? Math.max(0, 1 - (fr - at(64) - 14) / 8) : 1 }}>🥷</div>
              {fr >= at(64) + 2 && <div style={{ position: "absolute", left: 600, top: 130 }}><Stamp fr={fr} d={at(64) + 2} size={64} rot={-6} c={RED}>✕ roubo</Stamp></div>}
              <div style={{ position: "absolute", left: 0, right: 0, bottom: 20, display: "flex", justifyContent: "center" }}>
                <Pill size={42} c={lock ? GREEN : AMBER} bg={lock ? "rgba(52,211,153,0.14)" : "rgba(251,191,36,0.15)"}>{lock ? "✓ pesos protegidos" : "arquivo do cérebro do modelo"}</Pill>
              </div>
            </div>
          </Card>
        </>)}
      </AbsoluteFill>
    );
  }
  const a = interpolate(fr, [dAli, dAli + 24], [0.4, 0.9], { ...clamp, easing: ease });
  return (
    <AbsoluteFill>
      {wrap(<>
        <Card w={960} h={500} glow c={fr >= dAli + 24 ? GREEN : undefined}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 36, marginTop: 40 }}>
            <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 54, color: "#fff" }}>⚖️ alinhamento do modelo</div>
            <Slider label="melhorando…" v={a} c={fr >= dAli + 24 ? GREEN : PINK} right={`${Math.round(a * 100)}%`} w={840} />
            {fr >= dAli + 24 && <Pill size={44} c={GREEN}>✓ mais seguro antes de treinar</Pill>}
          </div>
        </Card>
      </>)}
    </AbsoluteFill>
  );
};

// ---------- 3: o que fizeram ----------
const Cena3 = ({ fr }) => {
  const d0 = at(77), dCem = at(79), dSeg = at(91), d18 = at(92), dFix = at(97);
  const dots = 28;
  if (fr < d18 - 2) {
    return (
      <AbsoluteFill>
        <div style={{ position: "absolute", top: 400, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
          <In fr={fr} d={d0}><div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 150, color: "#fff", lineHeight: 1 }}>+{count(fr, dCem, dCem + 14, 0, 100)}</div></In>
          <div style={{ display: "flex", gap: 40, alignItems: "stretch" }}>
            {[["capacidade", "🚀", false], ["segurança", "🛡️", true]].map(([t, ic, dest], col) => (
              <In key={t} fr={fr} d={d0 + col * 3} dy={100}>
                <div style={{ width: 430, height: 560, borderRadius: 28, background: WIN, border: `4px solid ${dest && fr >= dSeg ? GREEN : LINE}`, padding: 24, boxSizing: "border-box", boxShadow: dest && fr >= dCem + 6 ? `0 0 60px ${PINKA(0.45)}` : "none" }}>
                  <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 42, color: "#fff", marginBottom: 16 }}>{ic} {t}</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 62px)", gap: 14 }}>
                    {Array.from({ length: dots }, (_, k) => {
                      const moved = lin(fr, dCem + k * 0.5, dCem + k * 0.5 + 6) > 0.5 && k < 20;
                      const here = dest ? moved : !moved;
                      return <div key={k} style={{ width: 62, height: 62, borderRadius: 31, background: here ? (dest ? PINK : "rgba(190,170,255,0.7)") : "rgba(255,255,255,0.05)", transform: `scale(${here ? 1 : 0.5})` }} />;
                    })}
                  </div>
                  {dest && fr >= dSeg && <div style={{ marginTop: 20 }}><Pill size={34} c={GREEN}>time de segurança</Pill></div>}
                </div>
              </In>
            ))}
          </div>
        </div>
      </AbsoluteFill>
    );
  }
  const n = count(fr, d18, d18 + 24, 0, 18000);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 400, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
        <Card w={960} h={720} glow>
          <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: GREY }}>falhas de segurança</div>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 130, color: "#fff", lineHeight: 1.1 }}>{String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}<span style={{ color: GREEN }}>+</span></div>
          <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 12 }}>
            {Array.from({ length: 6 }, (_, k) => {
              const base = Math.max(0, Math.floor((fr - d18 - 14) / 3)); const ok = fr >= d18 + 8 + k * 3 && (base === 0 || (fr - d18 - k * 3) % 9 > 1);
              return fr >= d18 + k * 2 && (
                <div key={k} style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: MONO, fontWeight: 800, fontSize: 32, color: ok ? GREEN : RED, opacity: lin(fr, d18 + k * 2, d18 + k * 2 + 3) }}>
                  <span>{ok ? "✓" : "✕"}</span><span style={{ color: "#fff" }}>falha #{17000 + base * 37 + k * 211}</span><span style={{ marginLeft: "auto" }}>{ok ? "corrigida" : "aberta"}</span>
                </div>
              );
            })}
          </div>
        </Card>
        {fr >= dFix && <Stamp fr={fr} d={dFix} size={64} rot={-4} c={GREEN}>achadas e corrigidas</Stamp>}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 4: segundo freio ----------
const Cena4 = ({ fr }) => {
  const d0 = at(98), d14 = at(102), dIa = at(113), dSoz = at(118);
  const dS = d0 + 8; const dia = Math.min(14, 1 + Math.floor(Math.max(0, fr - dS) / 4));
  if (fr < dIa) {
    return (
      <AbsoluteFill>
        <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <In fr={fr} d={d0}><Pill size={48} c={AMBER} bg="rgba(251,191,36,0.15)">🧪 2º freio · em teste</Pill></In>
        </div>
        <div style={{ position: "absolute", top: 400, left: 60, width: 960 }}>
          <In fr={fr} d={d0 + 3} dy={100}>
            <Card w={960} h={760} glow>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff" }}>🆕 modelo novo</span>
                <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 70, color: fr >= dS ? PINK : GREY }}>dia {fr >= dS ? dia : 0}/14</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 112px)", gap: 14, marginTop: 28 }}>
                {Array.from({ length: 14 }, (_, k) => {
                  const on = fr >= dS + k * 4;
                  return <div key={k} style={{ width: 112, height: 112, borderRadius: 20, background: on ? PINKA(0.7) : "rgba(255,255,255,0.06)", border: `3px solid ${on ? PINK : LINE}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontWeight: 800, fontSize: 38, color: "#fff", transform: `scale(${on ? 1 + 0.15 * Math.max(0, 1 - (fr - dS - k * 4) / 6) + (fr > dS + 60 ? 0.07 * Math.sin(fr / 3 - k) : 0) : 0.92})` }}>{k + 1}</div>;
                })}
              </div>
              <div style={{ marginTop: 34, display: "flex", justifyContent: "center" }}>
                <Pill size={38} c={fr >= dS + 60 ? GREEN : RED} bg={fr >= dS + 60 ? "rgba(52,211,153,0.14)" : "rgba(255,92,122,0.14)"}>{fr >= dS + 60 ? "✓ liberado depois do dia 14" : "🔒 sem criar o próximo modelo"}</Pill>
              </div>
            </Card>
          </In>
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 400, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
        <Card w={960} h={640} glow>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, marginTop: 40 }}>
            {[["modelo", "🤖"], ["próximo", "🤖"]].map(([t, ic], k) => (
              <In key={k} fr={fr} d={dIa + k * 3} dy={80}>
                <div style={{ width: 250, height: 240, borderRadius: 26, border: `4px solid ${k ? GREY : PINK}`, background: k ? "rgba(255,255,255,0.05)" : PINKA(0.2), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
                  <div style={{ fontSize: 100 }}>{ic}</div>
                  <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 34, color: "#fff" }}>{t}</div>
                </div>
              </In>
            ))}
            <div style={{ position: "absolute", left: 360, top: 100, fontFamily: inter, fontWeight: 800, fontSize: 130, color: RED, transform: `scale(${fr >= dIa + 6 ? pop(fr, dIa + 6, 8) : 0})` }}>✕</div>
          </div>
          <div style={{ display: "flex", justifyContent: "center", marginTop: 50 }}>
            {fr >= dSoz ? <In fr={fr} d={dSoz}><Pill size={50} c={GREEN}>🧑 você no circuito</Pill></In> : <Pill size={44} c={RED} bg="rgba(255,92,122,0.14)">IA criando IA, sozinha</Pill>}
          </div>
        </Card>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 5: o que muda pra você ----------
const Cena5 = ({ fr }) => {
  const d0 = at(120), dHoje = at(126), dIgual = at(130), dTreino = at(134), dLanc = at(140), dPaus = at(144), dData = at(149), dSem = at(153), dJan = at(154), dNao = at(158), dCresce = at(161);
  const Linha = ({ d, ic, t, st, c, h = 190, extra }) => (
    <In fr={fr} d={d} dx={160} dy={0}>
      <div style={{ width: 960, height: h, borderRadius: 26, background: WIN, border: `3px solid ${c}`, boxSizing: "border-box", padding: "0 30px", display: "flex", alignItems: "center", gap: 24, boxShadow: `0 0 ${36 + 22 * Math.max(0, Math.sin((fr - d) / 5))}px ${c === GREEN ? "rgba(52,211,153,0.4)" : PINKA(0.35)}`, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: 0, bottom: 0, width: 140, left: (((fr - d) * 18) % 1400) - 200, background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent)", transform: "skewX(-20deg)" }} />
        <div style={{ fontSize: 66 }}>{ic}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 42, color: "#fff", lineHeight: 1.1 }}>{t}</div>
          {extra}
        </div>
        {st}
      </div>
    </In>
  );
  const ext = lin(fr, dCresce, dCresce + 16);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 240, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <In fr={fr} d={d0}><div style={{ fontFamily: inter, fontWeight: 800, fontSize: 72, color: "#fff" }}>e pra <span style={{ fontFamily: lora, fontStyle: "italic", background: PINK, padding: "0 20px", borderRadius: 16 }}>você?</span></div></In>
      </div>
      <div style={{ position: "absolute", top: 400, left: 60, display: "flex", flexDirection: "column", gap: 26 }}>
        <Linha d={dHoje} ic="💬" t="o Claude de hoje" c={fr >= dIgual ? GREEN : LINE}
          extra={fr >= dTreino ? <div style={{ fontFamily: lora, fontStyle: "italic", fontSize: 30, color: BODY, marginTop: 4 }}>o que atrasou: o treino do próximo</div> : null}
          st={fr >= dIgual ? <Pill size={40} c={GREEN}>igual ✓</Pill> : <Spin fr={fr} />} />
        <Linha d={dLanc} ic="🚀" t="lançamento geral de modelos novos" c={fr >= dPaus ? AMBER : LINE}
          st={fr >= dPaus ? <Pill size={38} c={AMBER} bg="rgba(251,191,36,0.15)">⏸ segurado</Pill> : <Spin fr={fr} />} />
        <Linha d={dData} ic="📅" t="data de lançamento" c={fr >= dSem ? RED : LINE}
          st={fr >= dSem ? <Pill size={38} c={RED} bg="rgba(255,92,122,0.14)">sem data</Pill> : <Spin fr={fr} />} />
        <Linha d={dJan} ic="❄️" t="janeiro: não satisfeito?" c={fr >= dCresce ? PINK : LINE} h={250}
          extra={fr >= dNao ? (
            <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 260, height: 26, borderRadius: 13, background: PINKA(0.7) }} />
              <div style={{ width: 280 * ext, height: 26, borderRadius: 13, background: `repeating-linear-gradient(45deg, ${AMBER}, ${AMBER} 10px, #8a6a10 10px, #8a6a10 20px)` }} />
              {ext > 0.5 && <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: AMBER }}>+</span>}
            </div>) : null}
          st={fr >= dCresce ? <Pill size={34} c={AMBER} bg="rgba(251,191,36,0.15)">atraso cresce</Pill> : null} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- CTA ----------
const Cta = ({ fr }) => {
  const d0 = at(164), dPrud = at(166), dPerd = at(168), dResp = at(171), dSalva = at(174), dJan = at(177);
  const hot = fr >= dPerd ? 1 : fr >= dPrud ? 0 : -1;
  const hl = fr >= dResp ? Math.floor((fr - dResp) / 14) % 2 : hot;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 240, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 34 }}>
        <In fr={fr} d={d0}><div style={{ fontFamily: inter, fontWeight: 800, fontSize: 76, color: "#fff", textAlign: "center", lineHeight: 1.08 }}>Frear é <span style={{ fontFamily: lora, fontStyle: "italic", background: PINK, padding: "0 18px", borderRadius: 16 }}>prudência</span><br />ou perder a corrida?</div></In>
        <div style={{ display: "flex", gap: 30 }}>
          {[["🛡️", "prudência", d0 + 4], ["🏁", "perder a corrida", d0 + 7]].map(([ic, t, d], k) => (
            <In key={t} fr={fr} d={d} dy={90}>
              <div style={{ width: 440, height: 230, borderRadius: 28, background: hl === k ? PINKA(0.3) : WIN, border: `4px solid ${hl === k ? PINK : LINE}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, transform: `scale(${hl === k ? 1.06 : 1})`, boxShadow: hl === k ? `0 0 60px ${PINKA(0.6)}` : "none" }}>
                <div style={{ fontSize: 90 }}>{ic}</div>
                <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff" }}>{t}</div>
              </div>
            </In>
          ))}
        </div>
        <In fr={fr} d={dResp - 2}>
          <Janela title="comentários" w={900} h={170} glow={fr >= dResp + 6}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ width: 70, height: 70, borderRadius: 35, background: "#5b4a8a" }} />
              <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 52, color: "#fff" }}>{fr >= dResp ? typed("prudência!", fr, dResp, dResp + 10) : ""}{fr < dResp + 16 && blink(fr)}</div>
            </div>
          </Janela>
        </In>
        <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
          {fr >= dSalva && <In fr={fr} d={dSalva}><div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: inter, fontWeight: 800, fontSize: 36, color: "#fff", background: fr >= dJan ? "rgba(52,211,153,0.2)" : PINKA(0.3), border: `3px solid ${fr >= dJan ? GREEN : PINK}`, padding: "16px 24px", whiteSpace: "nowrap", borderRadius: 22 }}>🔖 {fr >= dJan ? "salvo ✓" : "salvar"}</div></In>}
          {fr >= dJan && <In fr={fr} d={dJan}><div style={{ fontFamily: inter, fontWeight: 800, fontSize: 32, color: "#fff", background: PINK, padding: "16px 22px", borderRadius: 20, whiteSpace: "nowrap" }}>Seguir @phanteraicreative</div></In>}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------- legendas ----------
const KEY = new Set(["6 semanas", "obrigou", "motivo", "amodei", "anthropic", "novembro", "janeiro", "doi", "acidente", "incidente", "seguranca", "roubo", "cerebro", "alinhamento", "+100", "tecnicos", "18 mil", "corrigidas", "freio", "14 dias", "sozinha", "muda", "igual", "data", "cresce", "prudencia", "corrida", "salva", "claude", "ia"]);
const norm = (w) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9+ -]/g, "").trim();
const SHOW = { amodei: "Amodei", antropic: "Anthropic" };
const buildChunks = (words) => {
  const toks = [];
  const tail = (w) => (/\.\.\.$/.test(w.w) ? "..." : /[.,!?:;]$/.test(w.w) ? w.w.slice(-1) : "");
  const nn = (k) => (words[k] ? norm(words[k].w) : "");
  for (let k = 0; k < words.length; k++) {
    const x = words[k], n = norm(x.w);
    const push = (t, j, key = true) => { toks.push({ t: t + tail(words[j]), s: x.s, e: words[j].e, key }); k = j; };
    if (n === "seis" && nn(k + 1) === "semanas") { push("6 semanas", k + 1); continue; }
    if (n === "dezoito" && nn(k + 1) === "mil") { push("18 mil", k + 1); continue; }
    if (n === "mais" && nn(k + 1) === "de" && nn(k + 2) === "cem") { push("+100", k + 2); continue; }
    if (n === "catorze" && nn(k + 1) === "dias") { push("14 dias", k + 1); continue; }
    if (SHOW[n]) { toks.push({ t: SHOW[n] + tail(x), s: x.s, e: x.e, key: true }); continue; }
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

export const ShortAnthropicAdia = ({ words, endSec }) => {
  const fr = useCurrentFrame();
  W = {}; (words || []).forEach((x) => { W[x.i] = x; });
  if (!words || !words.length) return <AbsoluteFill style={{ background: "#0b0618" }} />;
  const end = Math.round(endSec * FPS);
  const B = [0, at(29), at(50), at(77), at(98), at(120), at(164), end];
  const scenes = [Hook, Cena1, Cena2, Cena3, Cena4, Cena5, Cta];
  const chunks = buildChunks(words);
  const S = (from, src, v, d = 20) => <Sequence key={src + from} from={Math.max(0, from)} durationInFrames={d}><Audio src={staticFile(`sfx/${src}.mp3`)} volume={v} /></Sequence>;
  return (
    <AbsoluteFill>
      <Fundo fr={fr} />
      <Logo fr={fr} />
      {scenes.map((Sc, k) => <Bloco key={k} first={k === 0} fr={fr} a={B[k]} b={B[k + 1]}><Sc fr={fr} /></Bloco>)}
      <Reacao fr={fr} a={0} b={at(5)} pose="surpresa" top={1250} />
      <Reacao fr={fr} a={at(126)} b={at(134)} pose="apontando" top={1330} left />
      <Reacao fr={fr} a={at(164)} b={end} pose="pensando" top={1290} />
      <Legendas chunks={chunks} fr={fr} />
      <Audio src={f("audio/narracao.mp3")} />
      <Audio src={staticFile(MUSIC)} loop volume={0.17} />
      {S(0, "whoosh", 1, 30)}
      {S(0, "error", 0.55, 15)}
      {S(at(5), "pop", 0.4, 15)}
      {S(at(6), "error", 0.4, 15)}
      {S(at(8), "whoosh", 0.6, 30)}
      {S(at(14), "riser", 0.3, 30)}
      {S(at(20), "pop", 0.4, 15)}
      {B.slice(1, -1).map((b) => S(b - 4, "whoosh", 0.35))}
      {S(at(38), "whoosh", 0.5, 20)}
      {S(at(40), "ding", 0.4)}
      {S(at(48), "error", 0.35, 15)}
      {S(at(52), "error", 0.5, 15)}
      {S(at(53), "ding", 0.5)}
      {S(at(55), "riser", 0.3, 30)}
      {S(at(64), "pop", 0.5, 15)}
      {S(at(73), "ding", 0.4)}
      {S(at(79), "coin", 0.5, 15)}
      {S(at(92), "pop", 0.4, 15)}
      {S(at(97), "ding", 0.45)}
      {S(at(102), "pop", 0.4, 15)}
      {S(at(113), "error", 0.4, 15)}
      {S(at(118), "ding", 0.4)}
      {S(at(126), "pop", 0.35, 15)}
      {S(at(130), "ding", 0.45)}
      {S(at(144), "pop", 0.35, 15)}
      {S(at(153), "error", 0.35, 15)}
      {S(at(161), "riser", 0.3, 30)}
      {S(at(166), "pop", 0.35, 15)}
      {S(at(168), "pop", 0.35, 15)}
      {S(at(174), "pop", 0.4, 15)}
      {S(at(177), "ding", 0.45)}
    </AbsoluteFill>
  );
};

export const CapaAnthropicAdia = () => (
  <AbsoluteFill>
    <Fundo fr={40} />
    <Logo fr={999} />
    <div style={{ position: "absolute", top: 300, left: 40, right: 40, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: lora, fontStyle: "italic", fontSize: 150, color: "#fff", background: PINK, padding: "0 44px", borderRadius: 28, transform: "rotate(-3deg)", margin: "10px 0 20px" }}>6 semanas</div>
      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 104, color: "#fff", lineHeight: 1.04, letterSpacing: -2 }}>sem o próximo</div>
      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 124, color: "#fff", lineHeight: 1.04, letterSpacing: -2 }}>Claude</div>
    </div>
    <div style={{ position: "absolute", top: 900, left: 60, width: 960 }}>
      <Card w={960} h={330} glow>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}><span style={{ fontSize: 80 }}>🧠</span><span style={{ fontFamily: inter, fontWeight: 800, fontSize: 48, color: "#fff" }}>pré-treino do próximo modelo</span></div>
        <div style={{ marginTop: 30 }}><Prog v={0.74} w={900} c={AMBER} /></div>
        <div style={{ marginTop: 26, display: "flex", justifyContent: "center" }}><Pill size={44} c={AMBER} bg="rgba(251,191,36,0.15)">⏸ de propósito</Pill></div>
      </Card>
    </div>
    <div style={{ position: "absolute", top: 1330, width: "100%", textAlign: "center" }}><Pill size={50} c={PINK} bg={PINKA(0.15)}>o motivo não é o que você imagina</Pill></div>
  </AbsoluteFill>
);
