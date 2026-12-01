import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadLora } from "@remotion/google-fonts/Lora";

// Reel 01/12/2026 12:00 — tutorial "Um agente de código grátis, sem criar conta" (OpenCode).
// Fontes primárias conferidas em 01/12/2026 (cópia em fontes/): opencode.ai/docs (instalar: curl/npm/desktop; "Windows package
// managers are not supported"), docs/cli ("opencode" na pasta abre o terminal), docs/cli/tui (digitar o pedido e Enter; /models),
// docs/models, docs/console/models (modelos grátis "for a limited time"; privacidade por modelo), product (FAQ: "free models ...
// without creating an account"; "100% free"; dados guardados nos modelos grátis; custo extra em outros provedores).
// Tudo é interface recriada em motion: nenhum print, nenhum logo, nada gerado por IA, nenhum crédito na tela.

export const SOC_SLUG = "phanterai/episodes/reel-2026-12-01-1200-opencode-agente-de-codigo-gratis";
export const SOC_FPS = 30;
const MUSIC = "phanterai/music/Code_and_Coffe.mp3";
const FPS = SOC_FPS;
const f = (p) => staticFile(`${SOC_SLUG}/${p}`);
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

export const calculateOpenCodeGratisMetadata = async () => {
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


// ---------- peças deste reel ----------
const Caret = ({ fr }) => <span style={{ opacity: fr % 16 < 8 ? 1 : 0, color: PINK }}>▍</span>;
const Check = ({ on, fr, d }) => (
  <div style={{ width: 54, height: 54, borderRadius: 14, border: `4px solid ${on ? GREEN : LINE}`, background: on ? "rgba(52,211,153,0.2)" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, color: GREEN, fontWeight: 800, transform: `scale(${on ? 0.8 + 0.2 * pop(fr, d, 8) : 1})` }}>{on ? "✓" : ""}</div>
);
// página-resultado (exemplo): lista de tarefas que vai sendo marcada
const PaginaMock = ({ fr, d, w = 960, h = 700, rate = 14, title = "tarefas.html" }) => {
  const items = ["Estudar 20 minutos", "Responder e-mails", "Treinar hoje", "Ler 10 páginas"];
  return (
    <Janela title={title} w={w} h={h} glow>
      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 64, color: "#fff", marginBottom: 22 }}>Minhas <span style={{ fontFamily: lora, fontStyle: "italic", background: PINK, padding: "0 14px", borderRadius: 12 }}>tarefas</span></div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {items.map((t, k) => {
          const on = fr >= d + 6 + k * rate;
          return (
            <In key={t} fr={fr} d={d + k * 3} dy={40}>
              <div style={{ display: "flex", alignItems: "center", gap: 24, padding: "14px 22px", borderRadius: 20, background: on ? "rgba(52,211,153,0.10)" : "rgba(255,255,255,0.05)", border: `2px solid ${on ? GREEN : LINE}` }}>
                <Check on={on} fr={fr} d={d + 6 + k * rate} />
                <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 44, color: on ? GREY : "#fff", textDecoration: on ? "line-through" : "none" }}>{t}</div>
              </div>
            </In>
          );
        })}
      </div>
      <div style={{ position: "absolute", right: 28, bottom: 22 }}><Pill size={30} c={GOLD} bg="rgba(255,209,102,0.12)">exemplo de resultado</Pill></div>
    </Janela>
  );
};
const Teclas = ({ fr, d, children, c = PINK }) => {
  if (fr < d) return null;
  const p = pop(fr, d, 9);
  return <div style={{ display: "inline-block", fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff", background: PINKA(0.25), border: `4px solid ${c}`, borderBottomWidth: 10, borderRadius: 18, padding: "6px 26px", transform: `scale(${0.7 + 0.3 * p}) translateY(${fr >= d + 8 && fr < d + 14 ? 6 : 0}px)` }}>{children}</div>;
};
const Chip = ({ n, t, fr, d, on, c = PINK }) => (
  <In fr={fr} d={d} dy={70}>
    <div style={{ width: 210, height: 250, borderRadius: 28, border: `4px solid ${on ? c : LINE}`, background: on ? PINKA(0.22) : WIN, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, boxShadow: on ? `0 0 50px ${PINKA(0.5)}` : "none", transform: `scale(${on ? 1.06 : 1})` }}>
      <div style={{ width: 84, height: 84, borderRadius: 42, background: c, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: inter, fontWeight: 800, fontSize: 52, color: "#fff" }}>{n}</div>
      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 38, color: "#fff", textAlign: "center", lineHeight: 1.05 }}>{t}</div>
    </div>
  </In>
);

// ---------- 0: gancho ----------
const Hook = ({ fr }) => {
  const d3 = at(3), d5 = at(5), d7 = at(7), d9 = at(9), d11 = at(11), d13 = at(13), d15 = at(15), d17 = at(17);
  let big = "sem conta", bigD = 0, size = 190, bg = PINK, rot = -3;
  if (fr >= d3 && fr < d7) { big = "R$ 0"; bigD = d3; size = 200; rot = 2; }
  else if (fr >= d7 && fr < d11) { big = "agente de código"; bigD = d7; size = 104; rot = -2; bg = "#5b4a8a"; }
  else if (fr >= d11 && fr < d15) { big = "4 passos"; bigD = d11; size = 170; rot = 2; }
  else if (fr >= d15) { big = "pegadinha no fim…"; bigD = d15; size = 100; rot = -2; bg = "#5b4a8a"; }
  const flash = flashAt(fr, [0, d3, d5, d7, d11, d15]);
  const zoom0 = interpolate(fr, [0, 8], [1.15, 1], clamp);
  const tagSwing = Math.sin(fr / 5) * 9;
  const est = (k) => fr >= d11 + k * 9;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: PINKA(Math.min(0.45, flash)) }} />
      <Big fr={fr} d={bigD} size={size} top={130} rot={rot} bg={bg}>{big}</Big>
      {fr < d3 && (
        <div style={{ position: "absolute", top: 410, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${zoom0}) translateX(${shake(fr, 0, 14)}px)` }}>
          <PaginaMock fr={fr} d={-8} rate={9} />
        </div>
      )}
      {fr >= d3 && fr < d7 && (
        <div style={{ position: "absolute", top: 440, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
          <In fr={fr} d={d3}>
            <Card w={960} h={620} glow>
              <div style={{ display: "flex", flexDirection: "column", gap: 26, marginTop: 8 }}>
                {[["criar conta", d3 + 2, "não precisa"], ["assinatura do app", d5 - 2, "R$ 0"]].map(([t, d, r], k) => (
                  <In key={t} fr={fr} d={d} dx={-120} dy={0}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "22px 30px", borderRadius: 24, background: "rgba(255,255,255,0.05)", border: `3px solid ${k ? GREEN : RED}` }}>
                      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 54, color: "#fff", textDecoration: k ? "none" : "line-through", textDecorationColor: RED, textDecorationThickness: 6 }}>{t}</div>
                      <Pill size={40} c={k ? GREEN : RED} bg={k ? "rgba(52,211,153,0.16)" : "rgba(255,92,122,0.16)"}>{r}</Pill>
                    </div>
                  </In>
                ))}
                <div style={{ display: "flex", justifyContent: "center", marginTop: 6, transform: `rotate(${tagSwing}deg)`, transformOrigin: "50% 0" }}>
                  <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 150, color: GREEN, border: `8px solid ${GREEN}`, borderRadius: 30, padding: "0 40px", background: "rgba(52,211,153,0.10)" }}>R$ {count(fr, d3, d5 + 6, 49, 0)}</div>
                </div>
                <Teclas fr={fr} d={d5 + 4} c={GREEN}>grátis ✓</Teclas>
              </div>
            </Card>
          </In>
        </div>
      )}
      {fr >= d7 && fr < d11 && (
        <div style={{ position: "absolute", top: 440, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${interpolate(fr, [d7, d7 + 6], [1.08, 1], clamp)})` }}>
          <Janela title="terminal" w={960} h={620} glow>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 64, color: "#fff", lineHeight: 1.3 }}>
              <div><span style={{ color: GREEN }}>$ </span>{typed("opencode", fr, d7, d7 + 8)}{fr < d9 && <Caret fr={fr} />}</div>
              {[["● agente ligado", d9, GREEN], ["● escreve", d9 + 6, BODY], ["● roda", d9 + 12, BODY], ["● você só pede", d9 + 18, GOLD]].map(([t, d, c]) => fr >= d && <div key={t} style={{ fontSize: 50, color: c, marginTop: 14, opacity: lin(fr, d, d + 4), transform: `translateX(${(1 - ease(lin(fr, d, d + 6))) * -60}px)` }}>{t}</div>)}
            </div>
          </Janela>
        </div>
      )}
      {fr >= d11 && (
        <div style={{ position: "absolute", top: 450, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
          <div style={{ display: "flex", gap: 22 }}>
            <Chip n="1" t="instalar" fr={fr} d={d11} on={est(0) && !est(1)} />
            <Chip n="2" t="abrir" fr={fr} d={d11 + 9} on={est(1) && !est(2)} />
            <Chip n="3" t="modelo" fr={fr} d={d11 + 18} on={est(2) && !est(3)} />
            <Chip n="4" t="pedir" fr={fr} d={d11 + 27} on={est(3)} />
          </div>
          {fr >= d13 && (
            <In fr={fr} d={d13}>
              <div style={{ padding: "20px 40px", borderRadius: 30, background: PINKA(0.16), border: `4px solid ${PINK}`, display: "flex", alignItems: "center", gap: 24, transform: `scale(${fr >= d15 ? 1 + 0.05 * Math.sin(fr / 3) : 1})` }}>
                <span style={{ fontSize: 80 }}>{fr >= d15 ? "🕳️" : "🏁"}</span>
                <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 54, color: "#fff" }}>{fr >= d15 ? "a pegadinha vem no fim" : "o último é só pedir"}</span>
              </div>
            </In>
          )}
          {fr >= d17 && <In fr={fr} d={d17}><Pill size={44} c={AMBER} bg="rgba(251,191,36,0.15)">fica até o fim ↓</Pill></In>}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 1: instalar ----------
const Cena1 = ({ fr }) => {
  const d0 = at(19), dMac = at(25), dLin = at(28), dCmd = at(30), dEnd = at(33), dWin = at(34), dBtn = at(36), dClick = at(38), dDl = at(39), dPk = at(41), dNo = at(45);
  const cmd = "curl -fsSL https://opencode.ai/v2/install | bash";
  const dl = lin(fr, dDl, dDl + 22);
  return (
    <AbsoluteFill>
      <Header fr={fr} d={d0} n="1" icon="⬇️" t="Instalar" sub="no Mac, Linux ou Windows" />
      <div style={{ position: "absolute", top: 460, left: 60, width: 960 }}>
        <In fr={fr} d={d0 + 6}>
          <Card w={960} h={330} glow={fr < dWin}>
            <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
              {fr >= dMac && <In fr={fr} d={dMac} dy={20}><Pill size={34} c={VIOLET} bg="rgba(180,140,255,0.14)">🍎 Mac</Pill></In>}
              {fr >= dLin && <In fr={fr} d={dLin} dy={20}><Pill size={34} c={VIOLET} bg="rgba(180,140,255,0.14)">🐧 Linux</Pill></In>}
              {fr >= dEnd + 4 && <In fr={fr} d={dEnd + 4} dy={20}><Pill size={34}>✓ instalado</Pill></In>}
            </div>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 34, color: "#fff", lineHeight: 1.35, wordBreak: "break-all" }}>
              <span style={{ color: GREEN }}>$ </span>{fr < dCmd ? "" : typed(cmd, fr, dCmd, dEnd)}{fr < dEnd + 4 && <Caret fr={fr} />}
            </div>
            {fr >= dEnd && <div style={{ marginTop: 18 }}><Prog v={lin(fr, dEnd, dEnd + 14)} w={900} c={GREEN} /></div>}
          </Card>
        </In>
      </div>
      <div style={{ position: "absolute", top: 830, left: 60, width: 960 }}>
        {fr >= dWin && (
          <In fr={fr} d={dWin}>
            <Card w={960} h={400} glow={fr >= dWin && fr < dPk} c={fr >= dNo ? RED : undefined}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <Pill size={34} c={CYAN} bg="rgba(94,231,255,0.12)">🪟 Windows</Pill>
                {fr >= dPk && <Pill size={30} c={GREY} bg="rgba(255,255,255,0.05)" style={{ textDecoration: fr >= dNo ? "line-through" : "none" }}>gerenciador de pacote</Pill>}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 26, marginTop: 28 }}>
                <div style={{ position: "relative" }}>
                  <In fr={fr} d={dBtn} dy={40}>
                    <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 48, color: "#fff", background: fr >= dClick ? PINKA(0.55) : PINK, padding: "26px 40px", borderRadius: 26, whiteSpace: "nowrap", boxShadow: `0 0 50px ${PINKA(0.5)}`, transform: `scale(${fr >= dClick && fr < dClick + 5 ? 0.94 : 1})` }}>⬇ Baixar app desktop</div>
                  </In>
                  <Cursor x={300 - 260 * (1 - ease(lin(fr, dBtn + 2, dClick))) + 30} y={50 + 60 * (1 - ease(lin(fr, dBtn + 2, dClick)))} fr={fr} click={dClick} />
                </div>
              </div>
              {fr >= dDl && <div style={{ marginTop: 26 }}><Prog v={dl} w={900} c={CYAN} /></div>}
              {fr >= dNo && <div style={{ position: "absolute", right: 24, top: 70 }}><Stamp fr={fr} d={dNo} size={46} c={RED} rot={-6}>não suportado</Stamp></div>}
            </Card>
          </In>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 2: abrir na pasta ----------
const Cena2 = ({ fr }) => {
  const d0 = at(48), dCd = at(52), dCdE = at(56), dOc = at(58), dOcE = at(60), dTui = at(60);
  return (
    <AbsoluteFill>
      <Header fr={fr} d={d0} n="2" icon="📂" t="Abrir" sub="na pasta do projeto" />
      <div style={{ position: "absolute", top: 460, left: 60 }}>
        <In fr={fr} d={d0 + 4}>
          <Janela title="terminal" w={960} h={260} glow={fr < dTui}>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: "#fff", lineHeight: 1.6 }}>
              <div><span style={{ color: GREEN }}>$ </span>{fr < dCd ? "" : typed("cd meu-projeto", fr, dCd, dCdE)}{fr >= dCd && fr < dOc && <Caret fr={fr} />}</div>
              {fr >= dOc - 2 && <div><span style={{ color: GREEN }}>meu-projeto $ </span>{typed("opencode", fr, dOc, dOcE)}{fr < dOcE + 3 && <Caret fr={fr} />}</div>}
            </div>
          </Janela>
        </In>
      </div>
      {fr >= dTui && (
        <div style={{ position: "absolute", top: 770, left: 60, transform: `scale(${interpolate(fr, [dTui, dTui + 6], [1.06, 1], clamp)})` }}>
          <In fr={fr} d={dTui} dy={90}>
            <Janela title="opencode" w={960} h={560} glow>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28, marginTop: 6 }}>
                <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 84, color: "#fff", letterSpacing: -2 }}>Open<span style={{ color: PINK }}>Code</span></div>
                <Pill size={34} c={GREEN} bg="rgba(52,211,153,0.14)">tela cheia no terminal</Pill>
                <div style={{ width: 860, height: 150, borderRadius: 24, border: `4px solid ${PINK}`, background: PINKA(0.08), padding: "26px 30px", boxSizing: "border-box", fontFamily: MONO, fontWeight: 800, fontSize: 40, color: GREY, boxShadow: `0 0 ${30 + 20 * Math.sin(fr / 5)}px ${PINKA(0.5)}` }}>
                  digite seu pedido… <Caret fr={fr} />
                </div>
                <div style={{ display: "flex", gap: 14 }}>
                  {["/models", "/new", "/sessions"].map((c, k) => <In key={c} fr={fr} d={dTui + 6 + k * 4} dy={20}><Pill size={28} c={VIOLET} bg="rgba(180,140,255,0.12)">{c}</Pill></In>)}
                </div>
              </div>
            </Janela>
          </In>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 3: escolher modelo ----------
const Cena3 = ({ fr }) => {
  const d0 = at(61), dTy = at(62), dTyE = at(63) + 4, dList = at(64), dFree = at(68), dPick = at(71), dNo = at(73);
  const rows = [["DeepSeek V4.1 Flash Free", true], ["Big Pickle", true], ["Beam Free", true], ["Kimi K3.1 Pro", false, "$2,00"], ["Qwen3.8 Flash", false, "$0,15"]];
  return (
    <AbsoluteFill>
      <Header fr={fr} d={d0} n="3" icon="🧠" t="Modelo" sub="escolha um grátis" />
      <div style={{ position: "absolute", top: 460, left: 60 }}>
        <In fr={fr} d={d0 + 3}>
          <Janela title="opencode" w={960} h={170} glow={fr < dList}>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 52, color: "#fff", lineHeight: 1.1, marginTop: 4 }}>
              <span style={{ color: PINK }}>› </span>{fr < dTy ? "" : typed("/models", fr, dTy, dTyE)}{fr < dList && <Caret fr={fr} />}
            </div>
          </Janela>
        </In>
      </div>
      {fr >= dList && (
        <div style={{ position: "absolute", top: 660, left: 60 }}>
          <In fr={fr} d={dList} dy={80}>
            <Janela title="modelos" w={960} h={650} glow>
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                {rows.map(([n, free, price], k) => {
                  const sel = free && k === 0 && fr >= dPick;
                  return (
                    <In key={n} fr={fr} d={dList + 2 + k * 4} dx={-100} dy={0}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 28px", borderRadius: 22, background: sel ? PINKA(0.3) : "rgba(255,255,255,0.05)", border: `3px solid ${sel ? PINK : free && fr >= dFree ? GREEN : LINE}`, opacity: free ? 1 : 0.55, transform: `scale(${sel ? 1.04 : 1})`, boxShadow: sel ? `0 0 40px ${PINKA(0.6)}` : "none" }}>
                        <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 42, color: "#fff" }}>{n}</div>
                        {free ? <Pill size={30} c={GREEN} bg="rgba(52,211,153,0.14)">{fr >= dFree ? "grátis" : "…"}</Pill> : <Pill size={30} c={GREY} bg="rgba(255,255,255,0.05)">{price} / 1M</Pill>}
                      </div>
                    </In>
                  );
                })}
              </div>
              {fr >= dNo && <div style={{ position: "absolute", right: 28, bottom: 24 }}><In fr={fr} d={dNo}><Pill size={42}>✓ sem criar conta</Pill></In></div>}
              {fr >= dPick && <Cursor x={760} y={120 - 2 * 0} fr={fr} click={dPick + 2} />}
            </Janela>
          </In>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 4: primeira tarefa ----------
const Cena4 = ({ fr }) => {
  const d0 = at(76), dTy = at(86), dTyE = at(90) + 2, dEnter = at(91), dA = at(91) + 4, dB = at(93), dC = at(95), dRes = at(96) + 4;
  const txt = "cria uma página de tarefas";
  const steps = [["lendo a pasta", dA], ["escrevendo os arquivos", dB], ["rodando o código", dC]];
  return (
    <AbsoluteFill>
      <Header fr={fr} d={d0} n="4" icon="💬" t="Pedir" sub="a primeira tarefa" />
      <div style={{ position: "absolute", top: 460, left: 60 }}>
        <In fr={fr} d={d0 + 3}>
          <Janela title="opencode" w={960} h={190} glow={fr < dEnter}>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 44, color: "#fff", lineHeight: 1.2, marginTop: 4 }}>
              <span style={{ color: PINK }}>› </span>{fr < dTy ? <span style={{ color: GREY }}>escreva o que quer…</span> : typed(txt, fr, dTy, dTyE)}{fr < dEnter + 2 && <Caret fr={fr} />}
            </div>
          </Janela>
        </In>
        <div style={{ position: "absolute", right: 24, top: 130 }}><Teclas fr={fr} d={dEnter}>Enter ⏎</Teclas></div>
      </div>
      {fr < dEnter && (
        <div style={{ position: "absolute", top: 700, left: 60, display: "flex", flexDirection: "column", gap: 22 }}>
          {[["explique este projeto", at(78), "📖"], ["reorganize uma função", at(81), "🧩"], ["crie uma página", at(84), "🌐"]].map(([t, d, ic]) => (
            <In key={t} fr={fr} d={d} dx={-120} dy={0}>
              <div style={{ width: 960, height: 120, borderRadius: 26, background: WIN, border: `3px solid ${fr >= at(86) && t === "crie uma página" ? PINK : LINE}`, display: "flex", alignItems: "center", gap: 24, padding: "0 32px", boxSizing: "border-box", transform: `scale(${fr >= at(86) && t === "crie uma página" ? 1.04 : 1})` }}>
                <span style={{ fontSize: 60 }}>{ic}</span>
                <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 48, color: "#fff" }}>{t}</span>
                <span style={{ marginLeft: "auto", fontFamily: lora, fontStyle: "italic", fontSize: 32, color: GREY }}>ideia de pedido</span>
              </div>
            </In>
          ))}
        </div>
      )}
      {fr >= dA - 2 && fr < dRes && (
        <div style={{ position: "absolute", top: 690, left: 60 }}>
          <In fr={fr} d={dA - 2} dy={70}>
            <Janela title="agente trabalhando" w={960} h={470} glow>
              <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                {steps.map(([t, d], k) => {
                  const done = fr >= (steps[k + 1] ? steps[k + 1][1] : dRes - 2);
                  return fr >= d ? (
                    <In key={t} fr={fr} d={d} dx={-80} dy={0}>
                      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                        {done ? <div style={{ width: 50, height: 50, borderRadius: 25, background: GREEN, color: "#fff", fontSize: 34, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>✓</div> : <Spin fr={fr} s={50} />}
                        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 40, color: done ? GREY : "#fff" }}>{t}</div>
                      </div>
                    </In>
                  ) : <div key={t} style={{ height: 50 }} />;
                })}
                <div style={{ marginTop: 10 }}><Prog v={lin(fr, dA, dRes)} w={900} /></div>
              </div>
            </Janela>
          </In>
        </div>
      )}
      {fr >= dRes && (
        <div style={{ position: "absolute", top: 690, left: 60, transform: `scale(${interpolate(fr, [dRes, dRes + 6], [1.06, 1], clamp)})` }}>
          <In fr={fr} d={dRes} dy={50}><PaginaMock fr={fr} d={dRes + 2} w={960} h={600} rate={7} /></In>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 5: a pegadinha ----------
const Cena5 = ({ fr }) => {
  const d0 = at(100), d1 = at(102), d2 = at(110), dX = at(115), d3 = at(119), d4 = at(124), dEq = at(128), dOut = at(129);
  const Row = ({ d, ic, t, sub, c, children }) => (
    <In fr={fr} d={d} dx={-140} dy={0}>
      <div style={{ width: 960, height: 175, borderRadius: 28, background: WIN, border: `4px solid ${c}`, boxSizing: "border-box", padding: "0 34px", display: "flex", alignItems: "center", gap: 28, boxShadow: `0 0 40px ${c}33`, position: "relative" }}>
        <div style={{ fontSize: 84 }}>{ic}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 50, color: "#fff", lineHeight: 1.05 }}>{t}</div>
          <div style={{ fontFamily: lora, fontStyle: "italic", fontSize: 38, color: BODY, marginTop: 6 }}>{sub}</div>
        </div>
        {children}
      </div>
    </In>
  );
  return (
    <AbsoluteFill>
      <Header fr={fr} d={d0} n="!" icon="⚠️" t="A pegadinha" sub="leia antes de usar" />
      <div style={{ position: "absolute", top: 450, left: 60, display: "flex", flexDirection: "column", gap: 22 }}>
        <Row d={d1} ic={fr % 30 < 15 ? "⏳" : "⌛"} t="Modelos grátis" sub="por tempo limitado" c={AMBER}>
          <div style={{ width: 130 }}><div style={{ height: 18, borderRadius: 9, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}><div style={{ height: "100%", width: `${100 - 60 * lin(fr, d1 + 4, d2)}%`, background: AMBER }} /></div></div>
        </Row>
        <Row d={d2} ic="🗄️" t="Seus dados" sub="podem ficar guardados" c={RED}>
          {fr >= dX && <div style={{ position: "absolute", right: 20, top: 8 }}><Stamp fr={fr} d={dX} size={34} c={RED} rot={-5}>nada de código secreto</Stamp></div>}
        </Row>
        <Row d={d3} ic="🪙" t="Provedor extra" sub="pode cobrar" c={VIOLET}>
          {fr >= d3 + 4 && <Pill size={36} c={VIOLET} bg="rgba(180,140,255,0.14)" style={{ transform: `scale(${1 + 0.07 * Math.sin(fr / 3)})` }}>R$ ?</Pill>}
        </Row>
        <In fr={fr} d={d4} dx={0} dy={80}>
          <div style={{ width: 960, height: 175, borderRadius: 28, background: WIN, border: `4px solid ${fr >= dOut ? GREEN : PINK}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}>
            <Pill size={42} c={PINK} bg={PINKA(0.15)}>OpenCode</Pill>
            <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 76, color: fr >= dEq ? RED : "#fff", transform: `scale(${fr >= dEq ? 1 + 0.2 * Math.max(0, 1 - (fr - dEq) / 6) : 1})` }}>≠</div>
            <Pill size={42} c={AMBER} bg="rgba(251,191,36,0.15)">Claude Code</Pill>
          </div>
        </In>
      </div>
    </AbsoluteFill>
  );
};

// ---------- 6: CTA ----------
const Cta = ({ fr }) => {
  const d0 = at(132), dSv = at(133), dSvOk = at(136), dTk = at(138), dTkOk = at(141), dShare = at(142), dPlane = at(146), dFollow = at(149);
  const fly = ease(lin(fr, dPlane, dPlane + 14));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
        <In fr={fr} d={d0}><div style={{ fontFamily: inter, fontWeight: 800, fontSize: 80, color: "#fff", textAlign: "center", lineHeight: 1.08 }}>Salva e <span style={{ fontFamily: lora, fontStyle: "italic", background: PINK, padding: "0 18px", borderRadius: 16 }}>testa hoje</span></div></In>
        {fr >= dSv && <In fr={fr} d={dSv}><div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: inter, fontWeight: 800, fontSize: 54, color: "#fff", background: fr >= dSvOk ? "rgba(52,211,153,0.2)" : PINKA(0.3), border: `4px solid ${fr >= dSvOk ? GREEN : PINK}`, padding: "20px 36px", borderRadius: 28, whiteSpace: "nowrap" }}>🔖 {fr >= dSvOk ? "salvo ✓" : "salvar"}</div></In>}
        {fr >= dTk && (
          <In fr={fr} d={dTk}>
            <Janela title="opencode" w={900} h={190} glow={fr >= dTkOk}>
              <div style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: MONO, fontWeight: 800, fontSize: 38, color: "#fff" }}>
                <span style={{ color: PINK }}>›</span>{typed("uma tarefa pequena", fr, dTk, dTkOk)}{fr < dTkOk + 3 && <Caret fr={fr} />}
                {fr >= dTkOk && <span style={{ color: GREEN, fontSize: 52 }}>✓</span>}
              </div>
            </Janela>
          </In>
        )}
        {fr >= dShare && (
          <div style={{ position: "relative", width: 900, height: 230 }}>
            <In fr={fr} d={dShare}>
              <div style={{ position: "absolute", left: 0, top: 40, display: "flex", alignItems: "center", gap: 18, fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff", background: WIN, border: `3px solid ${LINE}`, padding: "18px 26px", borderRadius: 24, whiteSpace: "nowrap" }}>📤 manda pra quem paga</div>
            </In>
            <div style={{ position: "absolute", right: 0, top: 30, width: 150, height: 150, borderRadius: 75, background: "#5b4a8a", border: `4px solid ${fr >= dPlane + 14 ? GREEN : LINE}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 80 }}>{fr >= dPlane + 14 ? "😮" : "🧑‍💻"}</div>
            {fr >= dPlane && fr < dPlane + 16 && <div style={{ position: "absolute", left: 520 + fly * 220, top: 60 - Math.sin(fly * Math.PI) * 60, fontSize: 80, transform: `rotate(${-20 + fly * 20}deg)` }}>✈️</div>}
          </div>
        )}
        {fr >= dFollow && <In fr={fr} d={dFollow}><div style={{ fontFamily: inter, fontWeight: 800, fontSize: 38, color: "#fff", background: PINK, padding: "16px 24px", borderRadius: 20, whiteSpace: "nowrap", transform: `scale(${1 + 0.06 * Math.sin(fr / 3)})`, boxShadow: `0 0 ${30 + 20 * Math.sin(fr / 3)}px ${PINKA(0.7)}` }}>Seguir @phanteraicreative</div></In>}
      </div>
    </AbsoluteFill>
  );
};

// ---------- legendas ----------
const KEY = new Set(["conta", "nada", "quatro", "passos", "pegadinha", "opencode", "grátis", "gratis", "windows", "desktop", "/models", "modelos", "tarefa", "tarefas", "enter", "codigo", "limitado", "guardados", "secreto", "cobrar", "claude code", "ferramenta", "salva", "hoje", "pequena", "terminal", "projeto", "linux", "mac"]);
const norm = (w) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9+/ -]/g, "").trim();
const buildChunks = (words) => {
  const toks = [];
  const tail = (w) => (/\.\.\.$/.test(w.w) ? "..." : /[.,!?:;]$/.test(w.w) ? w.w.slice(-1) : "");
  const nn = (k) => (words[k] ? norm(words[k].w) : "");
  for (let k = 0; k < words.length; k++) {
    const x = words[k], n = norm(x.w);
    const push = (t, j) => { toks.push({ t: t + tail(words[j]), s: x.s, e: words[j].e, key: true }); k = j; };
    if (n === "open" && nn(k + 1) === "coude") { push("OpenCode", k + 1); continue; }
    if (n === "barra" && nn(k + 1) === "models") { push("/models", k + 1); continue; }
    if (n === "claude" && nn(k + 1) === "code") { push("Claude Code", k + 1); continue; }
    if (n === "quatro") { toks.push({ t: "4" + tail(x), s: x.s, e: x.e, key: true }); continue; }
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
        const key = w.key === undefined ? KEY.has(norm(shown)) : w.key;
        return key
          ? <span key={i} style={{ fontFamily: lora, fontStyle: "italic", fontWeight: 500, fontSize: 82, color: "#fff", background: PINK, padding: "0 18px", borderRadius: 14, lineHeight: 1.2 }}>{shown}</span>
          : <span key={i} style={{ fontFamily: inter, fontWeight: 800, fontSize: 78, color: "#fff", lineHeight: 1.2, textShadow: "0 4px 22px rgba(0,0,0,0.9)" }}>{shown}</span>;
      })}
    </div>
  );
};

export const ShortOpenCodeGratis = ({ words, endSec }) => {
  const fr = useCurrentFrame();
  W = {}; (words || []).forEach((x) => { W[x.i] = x; });
  if (!words || !words.length) return <AbsoluteFill style={{ background: "#0b0618" }} />;
  const end = Math.round(endSec * FPS);
  const B = [0, at(19), at(48), at(61), at(76), at(100), at(132), end];
  const scenes = [Hook, Cena1, Cena2, Cena3, Cena4, Cena5, Cta];
  const chunks = buildChunks(words);
  const S = (from, src, v, d = 20) => <Sequence key={src + from} from={Math.max(0, from)} durationInFrames={d}><Audio src={staticFile(`sfx/${src}.mp3`)} volume={v} /></Sequence>;
  return (
    <AbsoluteFill>
      <Fundo fr={fr} />
      <Logo fr={fr} />
      {scenes.map((Sc, k) => <Bloco key={k} first={k === 0} fr={fr} a={B[k]} b={B[k + 1]}><Sc fr={fr} /></Bloco>)}
      <Reacao fr={fr} a={0} b={at(3)} pose="surpresa" top={1250} />
      <Reacao fr={fr} a={at(101)} b={at(107)} pose="apontando" top={1235} left />
      <Reacao fr={fr} a={at(134)} b={end} pose="comemorando" top={1250} />
      <Legendas chunks={chunks} fr={fr} />
      <Audio src={f("audio/narracao.mp3")} />
      <Audio src={staticFile(MUSIC)} loop volume={0.17} />
      {S(0, "whoosh", 1, 30)}
      {S(2, "error", 0.5, 15)}
      {S(at(3), "pop", 0.45, 15)}
      {S(at(5), "coin", 0.5, 15)}
      {S(at(7), "whoosh", 0.55, 30)}
      {S(at(11), "pop", 0.45, 15)}
      {S(at(20), "pop", 0.3, 15)}
      {S(at(15), "riser", 0.3, 30)}
      {B.slice(1, -1).map((b) => S(b - 4, "whoosh", 0.35))}
      {S(at(25), "pop", 0.35, 15)}
      {S(at(28), "pop", 0.35, 15)}
      {S(at(33), "ding", 0.45)}
      {S(at(34), "pop", 0.35, 15)}
      {S(at(38), "pop", 0.4, 15)}
      {S(at(45), "error", 0.45, 15)}
      {S(at(56), "pop", 0.3, 15)}
      {S(at(60), "ding", 0.5)}
      {S(at(64), "pop", 0.35, 15)}
      {S(at(71), "pop", 0.45, 15)}
      {S(at(73), "ding", 0.45)}
      {S(at(91), "pop", 0.5, 15)}
      {S(at(98), "ding", 0.5)}
      {S(at(102), "riser", 0.3, 30)}
      {S(at(103), "pop", 0.4, 15)}
      {S(at(110), "pop", 0.4, 15)}
      {S(at(115), "error", 0.5, 15)}
      {S(at(119), "coin", 0.45, 15)}
      {S(at(128), "error", 0.4, 15)}
      {S(at(133), "pop", 0.4, 15)}
      {S(at(136), "ding", 0.45)}
      {S(at(146), "whoosh", 0.4, 20)}
      {S(at(149), "ding", 0.45)}
    </AbsoluteFill>
  );
};

export const CapaOpenCodeGratis = () => (
  <AbsoluteFill>
    <Fundo fr={40} />
    <Logo fr={999} />
    <div style={{ position: "absolute", top: 300, left: 40, right: 40, textAlign: "center" }}>
      <div style={{ display: "inline-block", fontFamily: lora, fontStyle: "italic", fontSize: 170, color: "#fff", background: PINK, padding: "0 44px", borderRadius: 28, transform: "rotate(-3deg)", margin: "10px 0 20px" }}>sem conta</div>
      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 104, color: "#fff", lineHeight: 1.04, letterSpacing: -2 }}>agente de código</div>
      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 124, color: "#fff", lineHeight: 1.04, letterSpacing: -2 }}>grátis</div>
    </div>
    <div style={{ position: "absolute", top: 930, left: 60, width: 960 }}>
      <Janela title="terminal" w={960} h={330} glow>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 64, color: "#fff" }}><span style={{ color: GREEN }}>$ </span>opencode</div>
        <div style={{ display: "flex", gap: 16, marginTop: 40, justifyContent: "center" }}>
          {["1", "2", "3", "4"].map((n) => <div key={n} style={{ width: 90, height: 90, borderRadius: 45, background: PINK, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: inter, fontWeight: 800, fontSize: 54, color: "#fff" }}>{n}</div>)}
        </div>
      </Janela>
    </div>
    <div style={{ position: "absolute", top: 1330, width: "100%", textAlign: "center" }}><Pill size={50} c={PINK} bg={PINKA(0.15)}>4 passos · e uma pegadinha</Pill></div>
  </AbsoluteFill>
);
