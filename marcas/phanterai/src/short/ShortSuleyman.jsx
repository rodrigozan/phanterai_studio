import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadLora } from "@remotion/google-fonts/Lora";

// Reel 02/12/2026 12:00 — "O chefe de IA da Microsoft diz que a IA já começou a melhorar a si mesma".
// Fonte primária (cópia do trecho em fontes/): entrevista de Mustafa Suleyman (CEO da Microsoft AI), vídeo publicado em 30/11/2026
// (youtube.com/watch?v=DWQWq-mfA7Q, capítulo "Recursive Self-Improvement Has Started"). Falas conferidas na transcrição:
// "It's definitely started"; "agents involved in all aspects of our process"; "adding more and more autonomy ... the stakes get higher";
// "Are you personally nervous? Yeah, for sure. Very."; "decisions ... in the next 12 months are going to shape the future of our species".
// Estrutura: mito vs. realidade -> o ciclo desenhado em 4 etapas -> o prazo de 12 meses (fecha o loop do gancho).
// Tudo é interface recriada em motion: nenhum print, nenhum logo, nada gerado por IA, nenhum crédito na tela.

export const SSU_SLUG = "phanterai/episodes/reel-2026-12-02-1200-suleyman-ia-melhorando-ia";
export const SSU_FPS = 30;
const MUSIC = "phanterai/music/CuriousFocus.mp3";
const FPS = SSU_FPS;
const f = (p) => staticFile(`${SSU_SLUG}/${p}`);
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
const typed = (txt, fr, a, b) => txt.slice(0, Math.round(txt.length * lin(fr, a, b)));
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

export const calculateSuleymanMetadata = async () => {
  const wj = await fetch(f("audio/words.json")).then((r) => r.json());
  const words = wj.words.map((w, i) => ({ ...w, i }));
  const end = words[words.length - 1].e;
  return { durationInFrames: Math.ceil((end + TAIL) * FPS), props: { words, endSec: end + TAIL } };
};

// ---------- peças ----------
const Toggle = ({ fr, d }) => {
  const p = ease(lin(fr, d, d + 8));
  const on = p > 0.5;
  return (
    <div style={{ width: 380, height: 190, borderRadius: 95, background: on ? "rgba(52,211,153,0.35)" : "#2a2148", border: `6px solid ${on ? GREEN : LINE}`, position: "relative", boxShadow: `0 0 ${70 * p}px ${GREEN}` }}>
      <div style={{ position: "absolute", top: 13, left: 13 + p * 190, width: 150, height: 150, borderRadius: 75, background: "#fff" }} />
    </div>
  );
};
const arcPath = (a0, a1, r = 300, cx = 360, cy = 360) => {
  const p = (a) => [cx + r * Math.cos((a * Math.PI) / 180), cy - r * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1}`;
};
const Gauge = ({ fr, d, to = 1, w = 760 }) => {
  const v = to * ease(lin(fr, d, d + 10)) + (fr >= d + 10 ? Math.sin(fr * 1.3) * 0.035 + Math.sin(fr * 0.45) * 0.02 : 0);
  const ang = ((180 - 180 * Math.max(0, Math.min(1, v))) * Math.PI) / 180;
  const nx = 360 + 255 * Math.cos(ang), ny = 360 - 255 * Math.sin(ang);
  const hot = v > 0.8;
  return (
    <svg width={w} height={w * (430 / 720)} viewBox="0 0 720 430">
      <path d={arcPath(180, 120)} stroke={GREEN} strokeWidth={46} fill="none" strokeLinecap="round" />
      <path d={arcPath(116, 64)} stroke={AMBER} strokeWidth={46} fill="none" strokeLinecap="round" />
      <path d={arcPath(60, 0)} stroke={RED} strokeWidth={46} fill="none" strokeLinecap="round" />
      <line x1={360} y1={360} x2={nx} y2={ny} stroke="#fff" strokeWidth={16} strokeLinecap="round" />
      <circle cx={360} cy={360} r={28} fill={hot ? RED : "#fff"} />
      <text x={360} y={425} textAnchor="middle" fontFamily={inter} fontWeight={800} fontSize={44} fill={hot ? RED : BODY}>{hot ? "nervoso" : "calmo"}</text>
    </svg>
  );
};
const NODES = [
  { k: "dados", v: "gera", ic: "🗂️", x: 0, y: -285 },
  { k: "experimentos", v: "roda", ic: "🧪", x: 300, y: 0 },
  { k: "resultados", v: "avalia", ic: "📊", x: 0, y: 285 },
  { k: "plano", v: "atualiza", ic: "📝", x: -300, y: 0 },
];
const Ciclo = ({ fr, lit, agents, spin, dim, cx = 540, cy = 790, label }) => {
  const dotA = spin == null ? null : spin;
  const rx = 300, ry = 285;
  const ang = dotA == null ? null : (dotA * Math.PI) / 180;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, opacity: dim ? 0.55 : 1 }}>
      <svg width={1080} height={1400} style={{ position: "absolute", left: 0, top: 0 }}>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} stroke={PINKA(0.5)} strokeWidth={8} strokeDasharray="26 18" fill="none" strokeDashoffset={-fr * 1.5} />
        {ang != null && <circle cx={cx + rx * Math.sin(ang)} cy={cy - ry * Math.cos(ang)} r={24} fill={PINK} style={{ filter: `drop-shadow(0 0 18px ${PINK})` }} />}
      </svg>
      {NODES.map((n, k) => {
        const on = lit[k] != null && fr >= lit[k];
        const ag = agents && agents[k] != null && fr >= agents[k];
        return (
          <div key={n.k} style={{ position: "absolute", left: cx + n.x - 170, top: cy + n.y - 70, width: 340, height: 140, borderRadius: 30, background: on ? PINKA(0.28) : WIN, border: `4px solid ${on ? PINK : LINE}`, boxShadow: on ? `0 0 50px ${PINKA(0.55)}` : "none", display: "flex", alignItems: "center", gap: 16, padding: "0 22px", boxSizing: "border-box", transform: `scale(${on ? 1 + 0.08 * Math.max(0, 1 - (fr - lit[k]) / 8) : 1})` }}>
            <div style={{ fontSize: 52 }}>{n.ic}</div>
            <div>
              <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 36, color: "#fff", lineHeight: 1 }}>{n.k}</div>
              <div style={{ fontFamily: lora, fontStyle: "italic", fontSize: 32, color: BODY, marginTop: 4 }}>{n.v}</div>
            </div>
            {ag && <div style={{ position: "absolute", right: -26, top: -34, width: 76, height: 76, borderRadius: 38, background: GREEN, border: "4px solid #0b0618", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, transform: `scale(${pop(fr, agents[k], 8)})` }}>🤖</div>}
          </div>
        );
      })}
      {label}
    </div>
  );
};
const Slot = ({ x, y, human, fr, d }) => {
  const sw = fr >= d;
  const p = pop(fr, d, 9);
  return (
    <div style={{ position: "relative", width: 190, height: 190, borderRadius: 34, background: sw ? "rgba(52,211,153,0.16)" : WIN, border: `4px solid ${sw ? GREEN : LINE}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 100, transform: `scale(${sw ? 0.9 + 0.1 * p : 1})`, boxShadow: sw ? `0 0 40px rgba(52,211,153,0.4)` : "none" }}>
      {sw ? "🤖" : "🧑"}
    </div>
  );
};

// ---------- 0: gancho ----------
const Hook = ({ fr }) => {
  const d4x = at(4), d9x = at(9);
  const d1 = at(1), d2 = at(2), d10 = at(10), d12 = at(12), d15 = at(15), d17 = at(17), d20 = at(20), d23 = at(23), d26 = at(26), d30 = at(30);
  let big = "já começou", bigD = 0, size = 170, bg = PINK, rot = -3;
  if (fr >= d10 && fr < d12) { big = "nervoso!"; bigD = d10; size = 190; rot = 2; }
  else if (fr >= d12 && fr < d20) { big = "IA melhora IA"; bigD = d12; size = 120; rot = -2; bg = "#5b4a8a"; }
  else if (fr >= d20) { big = "sem mistério"; bigD = d20; size = 130; rot = 2; }
  const flash = flashAt(fr, [0, d2, d4x, d9x, d10, d10 + 20, d10 + 34, d12, d17, d20, d26]);
  const zoom0 = interpolate(fr, [0, 8], [1.15, 1], clamp);
  const ringA = ((fr - d20) * 7) % 360;
  const digits = ["??", "12", "03", "36", "06", "24"];
  const dig = fr >= d26 ? digits[Math.floor(fr / 3) % digits.length] : "??";
  const d4 = at(4), d9 = at(9), d11 = at(11);
  const vOn = (k) => fr >= d12 + 4 + k * 22;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: PINKA(Math.min(0.45, flash)) }} />
      <Big fr={fr} d={bigD} size={size} top={130} rot={rot} bg={bg}>{big}</Big>
      {fr < d10 && (
        <div style={{ position: "absolute", top: 410, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 26, transform: `scale(${zoom0}) translateX(${shake(fr, 0, 14)}px)` }}>
          <Card w={960} h={640} glow>
            <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 56, color: "#fff", textAlign: "center", marginTop: 6 }}>auto-melhoria da IA</div>
            <div style={{ display: "flex", justifyContent: "center", marginTop: 40 }}><Toggle fr={fr} d={d1 - 4} /></div>
            <div style={{ display: "flex", justifyContent: "center", marginTop: 38, minHeight: 130 }}>
              {fr < d1 ? <Pill size={56} c={GREY} bg="rgba(255,255,255,0.05)">desligada</Pill> : <Stamp fr={fr} d={d1 + 2} c={GREEN} size={76} rot={-4}>INICIADA</Stamp>}
            </div>
            <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 6 }}>
              {Array.from({ length: 14 }, (_, k) => <div key={k} style={{ width: 44, height: 18, borderRadius: 9, background: fr >= d1 && (Math.floor(fr / 3) + k) % 14 < 5 ? GREEN : "rgba(255,255,255,0.08)" }} />)}
            </div>
            {fr >= d2 && fr < d4 && <In fr={fr} d={d2} dx={-120} dy={0}><div style={{ display: "flex", justifyContent: "center", marginTop: 14 }}><Pill size={40} c={VIOLET} bg="rgba(180,140,255,0.14)">👤 CEO · Microsoft AI</Pill></div></In>}
            {fr >= d4 && fr < d9 && <In fr={fr} d={d4} dy={30}><div style={{ display: "flex", justifyContent: "center", marginTop: 14 }}><Pill size={46} c={CYAN} bg="rgba(94,231,255,0.12)">chefe de IA</Pill></div></In>}
            {fr >= d9 && <In fr={fr} d={d9} dy={30}><div style={{ display: "flex", justifyContent: "center", marginTop: 14 }}><Pill size={50} c="#fff" bg={PINKA(0.5)}>Microsoft AI</Pill></div></In>}
          </Card>
        </div>
      )}
      {fr >= d10 && fr < d12 && (
        <div style={{ position: "absolute", top: 450, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `translateX(${shake(fr, d10, 16)}px) scale(${interpolate(fr, [d10, d10 + 6], [1.1, 1], clamp)})` }}>
          <Card w={960} h={640} glow c={RED}>
            <div style={{ display: "flex", justifyContent: "center", marginTop: 40 }}><Gauge fr={fr} d={d10} to={0.95} w={860} /></div>
            {fr >= d10 + 4 && <div style={{ position: "absolute", right: 40, top: 30, fontSize: 110, transform: `scale(${pop(fr, d10 + 4, 7)}) rotate(${Math.sin(fr / 2) * 8}deg)` }}>😰</div>}
            {fr >= d10 + 20 && <div style={{ position: "absolute", left: 40, top: 40, opacity: fr % 8 < 5 ? 1 : 0.25 }}><Pill size={44} c={RED} bg="rgba(255,92,122,0.16)">⚠ alerta</Pill></div>}
            {fr >= d10 + 34 && <div style={{ position: "absolute", left: 0, right: 0, bottom: 28, display: "flex", justifyContent: "center" }}><Stamp fr={fr} d={d10 + 34} c={RED} size={50} rot={-3}>sem brincadeira</Stamp></div>}
          </Card>
        </div>
      )}
      {fr >= d12 && fr < d20 && (
        <div style={{ position: "absolute", top: 450, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
          <In fr={fr} d={d12}>
            <Card w={960} h={560} glow>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 40 }}>
                {[0, 1, 2].map((k) => (
                  <div key={k} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ width: 210, height: 250, borderRadius: 28, border: `4px solid ${vOn(k) ? PINK : LINE}`, background: vOn(k) ? PINKA(0.22) : WIN, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, boxShadow: vOn(k) ? `0 0 50px ${PINKA(0.55)}` : "none", transform: `scale(${vOn(k) ? 1 + 0.07 * Math.max(0, 1 - (fr - (d12 + 4 + k * 22)) / 8) : 1})` }}>
                      <div style={{ fontSize: 90 }}>🤖</div>
                      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff" }}>IA {k + 1}</div>
                    </div>
                    {k < 2 && <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 70, color: PINK, opacity: lin(fr, d12 + 12 + k * 22, d12 + 18 + k * 22) }}>→</div>}
                  </div>
                ))}
              </div>
              <div style={{ textAlign: "center", marginTop: 40, fontFamily: lora, fontStyle: "italic", fontSize: 50, color: BODY, opacity: lin(fr, d17, d17 + 6) }}>a anterior ajuda a criar a próxima</div>
            </Card>
          </In>
        </div>
      )}
      {fr >= d20 && (
        <div style={{ position: "absolute", top: 450, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
          <div style={{ position: "relative", width: 700, height: 560 }}>
            <svg width={700} height={560} style={{ position: "absolute", left: 0, top: 0 }}>
              <ellipse cx={350} cy={280} rx={290} ry={240} stroke={fr >= d23 ? PINK : GREY} strokeWidth={14} strokeDasharray="30 20" fill="none" strokeDashoffset={-fr * 2} style={{ filter: fr >= d23 ? `drop-shadow(0 0 20px ${PINK})` : "none" }} />
              <circle cx={350 + 290 * Math.sin((ringA * Math.PI) / 180)} cy={280 - 240 * Math.cos((ringA * Math.PI) / 180)} r={22} fill={PINK} />
            </svg>
            <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", fontFamily: inter, fontWeight: 800, fontSize: fr >= d23 ? 220 : 240, color: fr >= d23 ? PINK : GREY, transform: `scale(${fr >= d23 ? 1 + 0.15 * Math.max(0, 1 - (fr - d23) / 8) : 1})` }}>{fr >= d23 ? "↻" : "?"}</div>
          </div>
          {fr >= d26 - 8 && (
            <In fr={fr} d={d26 - 8} dy={60}>
              <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "18px 38px", borderRadius: 60, background: WIN, border: `4px solid ${AMBER}`, boxShadow: `0 0 40px rgba(251,191,36,0.35)` }}>
                <span style={{ fontSize: 64 }}>⏳</span>
                <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 70, color: AMBER }}>{dig} meses</span>
                <span style={{ fontFamily: lora, fontStyle: "italic", fontSize: 40, color: BODY }}>no final</span>
              </div>
            </In>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 1: a entrevista ----------
const Entrevista = ({ fr }) => {
  const d33 = at(33), d36 = at(36), d39 = at(39), d41 = at(41), d49 = at(49), d51 = at(51), d56 = at(56), d58 = at(58), d59 = at(59);
  const q = "o ciclo de auto-melhoria já começou?";
  const day = Math.max(1, Math.round(30 * ease(lin(fr, d36, d36 + 10))));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 270, left: 60, display: "flex", gap: 24 }}>
        <In fr={fr} d={d33} dx={-140} dy={0}>
          <div style={{ width: 360, height: 270, borderRadius: 28, background: WIN, border: `3px solid ${LINE}`, overflow: "hidden", boxSizing: "border-box" }}>
            <div style={{ height: 80, background: PINK, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff" }}>NOV 2026</div>
            <div style={{ textAlign: "center", fontFamily: inter, fontWeight: 800, fontSize: 140, color: "#fff", lineHeight: 1.12 }}>{fr >= d36 ? day : ""}</div>
          </div>
        </In>
        {fr >= d39 && (
          <In fr={fr} d={d39} dx={140} dy={0}>
            <div style={{ width: 576, height: 270, borderRadius: 28, background: WIN, border: `3px solid ${fr >= d41 ? PINK : LINE}`, boxSizing: "border-box", padding: "26px 28px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 14 }}>
              <div style={{ width: 96, height: 96, borderRadius: 48, background: `linear-gradient(135deg, ${PINK}, #5b4a8a)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: inter, fontWeight: 800, fontSize: 46, color: "#fff" }}>MS</div>
              <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 46, color: "#fff", lineHeight: 1 }}>Mustafa Suleyman</div>
              {fr >= d41 && <In fr={fr} d={d41} dy={20}><Pill size={30} c={VIOLET} bg="rgba(180,140,255,0.14)">CEO · Microsoft AI</Pill></In>}
            </div>
          </In>
        )}
      </div>
      {fr >= d33 + 6 && fr < d49 + 4 && (
        <div style={{ position: "absolute", top: 600, left: 60, opacity: 1 - ease(lin(fr, d49 - 2, d49 + 4)) }}>
          <In fr={fr} d={d33 + 6} dy={60}>
            <Card w={960} h={330} glow>
              <div style={{ display: "flex", alignItems: "center", gap: 28, marginTop: 10 }}>
                <div style={{ width: 120, height: 120, borderRadius: 60, background: PINK, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 60, color: "#fff" }}>▶</div>
                <div style={{ display: "flex", alignItems: "center", gap: 7, height: 150, flex: 1 }}>
                  {Array.from({ length: 26 }, (_, k) => <div key={k} style={{ width: 16, borderRadius: 8, background: k < 1 + (fr - d33) / 6 ? PINK : "rgba(255,255,255,0.2)", height: 24 + 100 * Math.abs(Math.sin(fr / 3 + k * 1.3)) }} />)}
                </div>
              </div>
              <div style={{ height: 14, borderRadius: 7, background: "rgba(255,255,255,0.1)", marginTop: 30 }}><div style={{ width: `${lin(fr, d33, d49) * 100}%`, height: "100%", borderRadius: 7, background: PINK }} /></div>
            </Card>
          </In>
        </div>
      )}
      {fr >= d49 && (
        <div style={{ position: "absolute", top: 600, left: 60 }}>
          <In fr={fr} d={d49} dx={-100} dy={30}>
            <div style={{ width: 880, borderRadius: 32, borderTopLeftRadius: 6, background: WIN, border: `4px solid ${PINK}`, padding: "26px 34px", boxSizing: "border-box", boxShadow: `0 0 40px ${PINKA(0.3)}` }}>
              <div style={{ fontFamily: MONO, fontSize: 28, color: PINK, fontWeight: 800, marginBottom: 10 }}>PERGUNTA</div>
              <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 56, color: "#fff", lineHeight: 1.12, minHeight: 130 }}>{typed(q, fr, d51, d56)}{fr < d56 + 3 && <Caret fr={fr} />}</div>
            </div>
          </In>
        </div>
      )}
      {fr >= d58 && (
        <div style={{ position: "absolute", top: 950, right: 60 }}>
          <In fr={fr} d={d58} dx={100} dy={30}>
            <div style={{ width: 880, borderRadius: 32, borderTopRightRadius: 6, background: "rgba(52,211,153,0.14)", border: `4px solid ${GREEN}`, padding: "26px 34px", boxSizing: "border-box", boxShadow: `0 0 50px rgba(52,211,153,0.35)` }}>
              <div style={{ fontFamily: MONO, fontSize: 28, color: GREEN, fontWeight: 800, marginBottom: 10 }}>RESPOSTA</div>
              <div style={{ fontFamily: lora, fontStyle: "italic", fontSize: 88, color: "#fff", lineHeight: 1.1, transform: `scale(${fr >= d59 ? 1 + 0.06 * Math.max(0, 1 - (fr - d59) / 8) : 1})` }}>{fr >= d59 ? "Definitivamente." : "…"}</div>
            </div>
          </In>
        </div>
      )}
      {fr >= d59 + 4 && <div style={{ position: "absolute", top: 1160, left: 0, right: 0, display: "flex", justifyContent: "center" }}><Stamp fr={fr} d={d59 + 4} c={GREEN} size={64} rot={-4}>já começou ✓</Stamp></div>}
    </AbsoluteFill>
  );
};

// ---------- 2: mito vs. realidade ----------
const Mito = ({ fr }) => {
  const d60 = at(60), d63 = at(63), d65 = at(65), d66 = at(66), d68 = at(68), d69 = at(69), d73 = at(73), d74 = at(74);
  const real = fr >= d69 + 6;
  const lines = ["def melhorar(ia):", "  ia.codigo = reescrever()", "  esconder(ia)", "  repetir()"];
  const swap = (k) => fr >= d66 + k * 5;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center", zIndex: 5 }}>
        <div style={{ transform: `scale(${0.6 + 0.4 * pop(fr, real ? d69 + 6 : d60, 9)})` }}>
          <Pill size={64} c={real ? GREEN : RED} bg={real ? "rgba(52,211,153,0.16)" : "rgba(255,92,122,0.16)"} style={{ padding: "10px 44px" }}>{real ? "REALIDADE" : "MITO?"}</Pill>
        </div>
      </div>
      {!real && (
        <div style={{ position: "absolute", top: 450, left: 60, transform: `translateX(${shake(fr, d68, 10)}px)` }}>
          <In fr={fr} d={d60 + 2} dy={80}>
            <Janela title="ia_sozinha.py" w={960} h={620} glow>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 42, lineHeight: 1.55, color: "#fff" }}>
                {lines.map((l, k) => (
                  <div key={l} style={{ color: swap(k) ? RED : k === 0 ? VIOLET : BODY, opacity: fr >= d63 - 4 + k * 4 ? 1 : 0, textDecoration: swap(k) ? "line-through" : "none" }}>{swap(k) && k > 0 ? "  ??? reescrevendo" : l}</div>
                ))}
              </div>
              {fr >= d68 && <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 250, background: "linear-gradient(0deg, rgba(5,3,12,0.95), rgba(5,3,12,0.4))", display: "flex", alignItems: "center", justifyContent: "center", gap: 20, fontFamily: inter, fontWeight: 800, fontSize: 56, color: "#fff" }}><span style={{ fontSize: 84 }}>🕵️</span>escondida?</div>}
            </Janela>
          </In>
          {fr >= d69 && <svg width={960} height={620} style={{ position: "absolute", left: 0, top: 0 }}><line x1={80} y1={90} x2={80 + 800 * ease(lin(fr, d69, d69 + 6))} y2={90 + 440 * ease(lin(fr, d69, d69 + 6))} stroke={RED} strokeWidth={28} strokeLinecap="round" /><line x1={880} y1={90} x2={880 - 800 * ease(lin(fr, d69 + 3, d69 + 9))} y2={90 + 440 * ease(lin(fr, d69 + 3, d69 + 9))} stroke={RED} strokeWidth={28} strokeLinecap="round" /></svg>}
        </div>
      )}
      {real && (
        <div style={{ position: "absolute", top: 450, left: 60 }}>
          <In fr={fr} d={d69 + 6} dy={80}>
            <Card w={960} h={640} glow c={GREEN}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 20 }}>
                <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 340, lineHeight: 1, color: PINK, transform: `rotate(${(fr - d69) * 6}deg)`, filter: `drop-shadow(0 0 40px ${PINK})` }}>↻</div>
                <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 64, color: "#fff", marginTop: 10, opacity: lin(fr, d73, d73 + 5) }}>algo mais <span style={{ fontFamily: lora, fontStyle: "italic", background: PINK, padding: "0 16px", borderRadius: 14 }}>simples</span></div>
                {fr >= d74 && <In fr={fr} d={d74} dy={40}><Pill size={58} c={PINK} bg={PINKA(0.15)} style={{ marginTop: 26 }}>um ciclo</Pill></In>}
              </div>
            </Card>
          </In>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 3: o ciclo em 4 etapas + agentes ----------
const CicloCena = ({ fr }) => {
  const d76 = at(76), d82 = at(82), l = [at(83), at(85), at(87), at(88)], d91 = at(91), d93 = at(93), ag = [at(99), at(101), at(103), at(105)], d107 = at(107);
  const spin = fr < d82 ? null : fr < d91 ? interpolate(fr, [d82, l[0], l[1], l[2], l[3], d91], [0, 0, 90, 180, 270, 360], clamp) : 360 + (fr - d91) * 9;
  const nAg = ag.filter((d) => fr >= d).length;
  return (
    <AbsoluteFill>
      <Header fr={fr} d={d76} icon="🧑‍🔬" t="Cientista de IA" sub="o ciclo, em 4 etapas" />
      <Ciclo fr={fr} lit={l} agents={ag} spin={spin} cy={810}
        label={
          <div style={{ position: "absolute", left: 400, width: 280, top: 745, textAlign: "center" }}>
            {fr >= d91 && fr < d93 + 2 && <In fr={fr} d={d91} dy={30}><Pill size={50} c={PINK} bg={PINKA(0.15)}>↻ repete</Pill></In>}
            {fr >= d93 + 2 && (
              <In fr={fr} d={d93 + 2} dy={30}>
                <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff", lineHeight: 1.1 }}>agentes</div>
                <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 64, color: GREEN }}>{nAg}/4</div>
              </In>
            )}
          </div>
        } />
      {fr >= d107 && <div style={{ position: "absolute", top: 1195, left: 0, right: 0, display: "flex", justifyContent: "center", zIndex: 6 }}><Stamp fr={fr} d={d107} c={GREEN} size={46} rot={-3}>todas as etapas ✓</Stamp></div>}
    </AbsoluteFill>
  );
};

// ---------- 4: autonomia e risco ----------
const Autonomia = ({ fr }) => {
  const d108 = at(108), d112 = at(112), d113 = at(113), d114 = at(114), d116 = at(116), d117 = at(117), d119 = at(119), d120 = at(120), d127 = at(127), d128 = at(128);
  const aut = lin(fr, d112, d119 + 3);
  const risk = lin(fr, d120, d128 + 4);
  const sw = [d113, d114 + 6, d116 + 2, d119 - 2];
  return (
    <AbsoluteFill>
      <Header fr={fr} d={d108} icon="⚠️" t="Mais autonomia" sub="nesse ciclo" c={AMBER} />
      <div style={{ position: "absolute", top: 470, left: 60, display: "flex", flexDirection: "column", gap: 34 }}>
        <In fr={fr} d={d108 + 3} dy={70}>
          <Card w={960} h={300} glow>
            <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: BODY, marginBottom: 14 }}>quem faz cada etapa</div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              {sw.map((d, k) => <div key={k}><Slot human fr={fr} d={d} /></div>)}
            </div>
          </Card>
        </In>
        <In fr={fr} d={d112 - 2} dy={70}>
          <Card w={960} h={190}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff", marginBottom: 18 }}><span>autonomia</span><span style={{ fontFamily: MONO, color: GREEN }}>↑</span></div>
            <div style={{ position: "relative", height: 30, borderRadius: 15, background: "rgba(255,255,255,0.1)" }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${aut * 100}%`, borderRadius: 15, background: GREEN }} />
              <div style={{ position: "absolute", left: `calc(${aut * 100}% - 30px)`, top: -15, width: 60, height: 60, borderRadius: 30, background: "#fff", boxShadow: `0 0 24px ${GREEN}` }} />
            </div>
          </Card>
        </In>
        {fr >= d120 - 2 && (
          <In fr={fr} d={d120 - 2} dy={70}>
            <Card w={960} h={190} c={fr >= d127 ? RED : undefined}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff", marginBottom: 18 }}><span>risco</span><span style={{ fontFamily: MONO, color: RED, transform: `scale(${fr >= d127 ? 1 + 0.25 * Math.max(0, 1 - (fr - d127) / 8) : 1})` }}>↑</span></div>
              <div style={{ position: "relative", height: 30, borderRadius: 15, background: "rgba(255,255,255,0.1)" }}>
                <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${risk * 100}%`, borderRadius: 15, background: `linear-gradient(90deg, ${AMBER}, ${RED})`, boxShadow: fr >= d127 ? `0 0 40px ${RED}` : "none" }} />
              </div>
            </Card>
          </In>
        )}
      </div>
    </AbsoluteFill>
  );
};

// ---------- 5: nervoso, prazo, espécie ----------
const Prazo = ({ fr }) => {
  const d129 = at(129), d131 = at(131), d132 = at(132), d133 = at(133), d134 = at(134), d136 = at(136), d138 = at(138), d140 = at(140), d141 = at(141), d144 = at(144), d147 = at(147), d149 = at(149), d151 = at(151), d153 = at(153);
  const months = Math.round(12 * ease(lin(fr, d140, d141 + 14)));
  const gaugeVis = fr < d134;
  return (
    <AbsoluteFill>
      {gaugeVis && (
        <div style={{ position: "absolute", top: 260, left: 60, width: 960, display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
          <In fr={fr} d={d129}>
            <Card w={960} h={720} glow c={fr >= d133 ? RED : undefined}>
              <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 52, color: "#fff", textAlign: "center", marginBottom: 10 }}>nervoso?</div>
              <div style={{ display: "flex", justifyContent: "center", transform: `translateX(${shake(fr, d133, 12)}px)` }}><Gauge fr={fr} d={d132} to={1} w={860} /></div>
              <div style={{ display: "flex", justifyContent: "center", gap: 20, marginTop: 14, minHeight: 100 }}>
                {fr >= d132 && <In fr={fr} d={d132} dy={30}><Pill size={50} c={AMBER} bg="rgba(251,191,36,0.15)">sim.</Pill></In>}
                {fr >= d133 && <Stamp fr={fr} d={d133} c={RED} size={60} rot={-4}>MUITO</Stamp>}
              </div>
            </Card>
          </In>
        </div>
      )}
      {!gaugeVis && (
        <div style={{ position: "absolute", top: 260, left: 60, width: 960 }}>
          <In fr={fr} d={d134} dy={70}>
            <Card w={960} h={470} glow c={AMBER}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 24, marginTop: 4 }}>
                <span style={{ fontSize: 76 }}>⏳</span>
                <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 150, color: AMBER, lineHeight: 1 }}>{fr >= d140 ? months : ["??", "07", "24", "03", "36", "12", "18"][Math.floor(fr / 3) % 7]}</span>
                <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 66, color: "#fff" }}>meses</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 14, marginTop: 34 }}>
                {Array.from({ length: 12 }, (_, k) => {
                  const on = fr >= d140 + k * 2 && fr >= d140;
                  return <div key={k} style={{ height: 76, borderRadius: 16, background: on ? (Math.floor(fr / 3) % 12 === k ? "#fff" : AMBER) : "rgba(255,255,255,0.07)", border: `3px solid ${on ? AMBER : LINE}`, opacity: on ? 1 : 0.8, boxShadow: on ? "0 0 18px rgba(251,191,36,0.5)" : "none" }} />;
                })}
              </div>
            </Card>
          </In>
          {fr >= d138 && <div style={{ position: "absolute", right: 20, top: -2 }}><In fr={fr} d={d138} dy={20}><Pill size={34} c={VIOLET} bg="rgba(180,140,255,0.14)">⚖️ decisões</Pill></In></div>}
        </div>
      )}
      {!gaugeVis && (
        <div style={{ position: "absolute", top: 780, left: 60, width: 960, display: "flex", gap: 26, justifyContent: "center" }}>
          {fr >= d144 && <In fr={fr} d={d144} dx={-160} dy={0}><div style={{ fontFamily: inter, fontWeight: 800, fontSize: 52, color: "#fff", background: WIN, border: `4px solid ${CYAN}`, padding: "20px 34px", borderRadius: 28 }}>🏭 indústria</div></In>}
          {fr >= d147 && <In fr={fr} d={d147} dx={160} dy={0}><div style={{ fontFamily: inter, fontWeight: 800, fontSize: 52, color: "#fff", background: WIN, border: `4px solid ${VIOLET}`, padding: "20px 34px", borderRadius: 28 }}>🏛️ reguladores</div></In>}
        </div>
      )}
      {fr >= at(148) && (
        <div style={{ position: "absolute", top: 930, left: 60, width: 960, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <In fr={fr} d={at(148)} dy={60}>
            <div style={{ fontSize: 210, lineHeight: 1, filter: `drop-shadow(0 0 ${40 + 20 * Math.sin(fr / 4)}px ${PINK})`, transform: `scale(${1 + 0.05 * Math.sin(fr / 5)})` }}>🌍</div>
          </In>
          {fr >= d151 && <In fr={fr} d={d151} dy={30}><div style={{ fontFamily: inter, fontWeight: 800, fontSize: 56, color: "#fff" }}>o futuro da <span style={{ fontFamily: lora, fontStyle: "italic", background: PINK, padding: "0 16px", borderRadius: 14 }}>espécie</span></div></In>}
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- 6: CTA ----------
const Cta = ({ fr }) => {
  const d155 = at(155), d157 = at(157), d159 = at(159), d161 = at(161), d163 = at(163), d165 = at(165);
  const Btn = ({ ic, t, c, on, d }) => (
    <In fr={fr} d={d}>
      <div style={{ width: 430, height: 300, borderRadius: 36, background: on ? `${c}33` : WIN, border: `5px solid ${on ? c : LINE}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, boxShadow: on ? `0 0 60px ${c}88` : "none", transform: `scale(${on ? 1.06 + 0.03 * Math.sin(fr / 3) : 1})` }}>
        <div style={{ fontSize: 120 }}>{ic}</div>
        <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 64, color: "#fff" }}>{t}</div>
      </div>
    </In>
  );
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 260, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 }}>
        <In fr={fr} d={d155}><div style={{ fontFamily: inter, fontWeight: 800, fontSize: 84, color: "#fff", textAlign: "center", lineHeight: 1.08 }}>E você?</div></In>
        <div style={{ display: "flex", gap: 30 }}>
          <Btn ic="🤩" t="anima" c={GREEN} on={fr >= d159 && fr < d161} d={d157 - 4} />
          <Btn ic="😨" t="assusta" c={RED} on={fr >= d161} d={d157} />
        </div>
        {fr >= d163 && (
          <In fr={fr} d={d163} dy={60}>
            <Janela title="comentários" w={900} h={190} glow>
              <div style={{ display: "flex", alignItems: "center", gap: 18, fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff" }}>
                <span style={{ fontSize: 56 }}>💬</span>{typed("responde aqui", fr, d163, d165 + 6)}{fr < d165 + 9 && <Caret fr={fr} />}
              </div>
            </Janela>
          </In>
        )}
        {fr >= d165 && <In fr={fr} d={d165} dy={40}><div style={{ fontFamily: inter, fontWeight: 800, fontSize: 38, color: "#fff", background: PINK, padding: "16px 24px", borderRadius: 20, whiteSpace: "nowrap", transform: `scale(${1 + 0.06 * Math.sin(fr / 3)})`, boxShadow: `0 0 ${30 + 20 * Math.sin(fr / 3)}px ${PINKA(0.7)}` }}>Seguir @phanteraicreative</div></In>}
      </div>
    </AbsoluteFill>
  );
};

// ---------- legendas ----------
const KEY = new Set(["comecou", "nervoso", "ia", "ciclo", "definitivamente", "misterio", "prazo", "agentes", "autonomia", "risco", "12", "30", "meses", "especie", "anima", "assusta", "ceo", "dados", "experimentos", "plano", "cientista", "mito", "simples", "sozinha", "escondida"]);
const norm = (w) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9+/ -]/g, "").trim();
const buildChunks = (words) => {
  const toks = [];
  const tail = (w) => (/\.\.\.$/.test(w.w) ? "..." : /[.,!?:;]$/.test(w.w) ? w.w.slice(-1) : "");
  const nn = (k) => (words[k] ? norm(words[k].w) : "");
  for (let k = 0; k < words.length; k++) {
    const x = words[k], n = norm(x.w);
    const push = (t, j) => { toks.push({ t: t + tail(words[j]), s: x.s, e: words[j].e, key: true }); k = j; };
    if (n === "i" && nn(k + 1) === "a") { push("IA", k + 1); continue; }
    if (n === "c" && nn(k + 1) === "e" && nn(k + 2) === "o") { push("CEO", k + 2); continue; }
    if (n === "suleiman") { toks.push({ t: "Suleyman" + tail(x), s: x.s, e: x.e, key: true }); continue; }
    if (n === "trinta") { toks.push({ t: "30" + tail(x), s: x.s, e: x.e, key: true }); continue; }
    if (n === "doze") { toks.push({ t: "12" + tail(x), s: x.s, e: x.e, key: true }); continue; }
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

export const ShortSuleyman = ({ words, endSec }) => {
  const fr = useCurrentFrame();
  W = {}; (words || []).forEach((x) => { W[x.i] = x; });
  if (!words || !words.length) return <AbsoluteFill style={{ background: "#0b0618" }} />;
  const end = Math.round(endSec * FPS);
  const B = [0, at(33), at(60), at(76), at(108), at(129), at(155), end];
  const scenes = [Hook, Entrevista, Mito, CicloCena, Autonomia, Prazo, Cta];
  const chunks = buildChunks(words);
  const S = (from, src, v, d = 20) => <Sequence key={src + from} from={Math.max(0, from)} durationInFrames={d}><Audio src={staticFile(`sfx/${src}.mp3`)} volume={v} /></Sequence>;
  return (
    <AbsoluteFill>
      <Fundo fr={fr} />
      <Logo fr={fr} />
      {scenes.map((Sc, k) => <Bloco key={k} first={k === 0} fr={fr} a={B[k]} b={B[k + 1]}><Sc fr={fr} /></Bloco>)}
      <Reacao fr={fr} a={0} b={at(10)} pose="surpresa" top={1250} />
      <Reacao fr={fr} a={at(119)} b={at(128)} pose="apontando" top={1235} left />
      <Reacao fr={fr} a={at(155)} b={end} pose="pensando" top={1250} />
      <Legendas chunks={chunks} fr={fr} />
      <Audio src={f("audio/narracao.mp3")} />
      <Audio src={staticFile(MUSIC)} loop volume={0.17} />
      {S(0, "whoosh", 1, 30)}
      {S(2, "error", 0.5, 15)}
      {S(at(1), "ding", 0.45)}
      {S(at(2), "pop", 0.4, 15)}
      {S(at(10), "whoosh", 0.55, 30)}
      {S(at(10) + 3, "error", 0.5, 15)}
      {S(at(12), "pop", 0.45, 15)}
      {S(at(12) + 26, "pop", 0.4, 15)}
      {S(at(12) + 48, "pop", 0.4, 15)}
      {S(at(20), "whoosh", 0.45, 30)}
      {S(at(23), "ding", 0.5)}
      {S(at(26), "riser", 0.3, 30)}
      {B.slice(1, -1).map((b) => S(b - 4, "whoosh", 0.35))}
      {S(at(33), "pop", 0.35, 15)}
      {S(at(36), "coin", 0.4, 15)}
      {S(at(39), "pop", 0.4, 15)}
      {S(at(49), "pop", 0.4, 15)}
      {S(at(58), "pop", 0.4, 15)}
      {S(at(59), "ding", 0.55)}
      {S(at(60), "error", 0.35, 15)}
      {S(at(66), "pop", 0.35, 15)}
      {S(at(69), "error", 0.5, 15)}
      {S(at(74), "ding", 0.45)}
      {S(at(83), "pop", 0.4, 15)}
      {S(at(85), "pop", 0.4, 15)}
      {S(at(87), "pop", 0.4, 15)}
      {S(at(88), "pop", 0.4, 15)}
      {S(at(91), "coin", 0.4, 15)}
      {S(at(99), "ding", 0.4)}
      {S(at(101), "ding", 0.4)}
      {S(at(103), "ding", 0.4)}
      {S(at(105), "ding", 0.45)}
      {S(at(112), "coin", 0.4, 15)}
      {S(at(113), "pop", 0.35, 15)}
      {S(at(120), "riser", 0.3, 30)}
      {S(at(127), "error", 0.5, 15)}
      {S(at(129), "pop", 0.35, 15)}
      {S(at(132), "whoosh", 0.4, 20)}
      {S(at(133), "error", 0.5, 15)}
      {S(at(134), "pop", 0.4, 15)}
      {S(at(140), "coin", 0.45, 15)}
      {S(at(144), "pop", 0.4, 15)}
      {S(at(147), "pop", 0.4, 15)}
      {S(at(149), "ding", 0.5)}
      {S(at(157), "pop", 0.4, 15)}
      {S(at(159), "ding", 0.4)}
      {S(at(161), "pop", 0.4, 15)}
      {S(at(163), "pop", 0.35, 15)}
      {S(at(165), "ding", 0.45)}
    </AbsoluteFill>
  );
};

export const CapaSuleyman = () => (
  <AbsoluteFill>
    <Fundo fr={40} />
    <Logo fr={999} />
    <div style={{ position: "absolute", top: 330, left: 0, right: 0, textAlign: "center" }}>
      <div style={{ display: "inline-block", whiteSpace: "nowrap", fontFamily: lora, fontStyle: "italic", fontSize: 175, color: "#fff", background: PINK, padding: "0 40px", borderRadius: 28, transform: "rotate(-3deg)", margin: "10px 0 30px" }}>já começou</div>
      <div style={{ whiteSpace: "nowrap", fontFamily: inter, fontWeight: 800, fontSize: 100, color: "#fff", lineHeight: 1.06, letterSpacing: -2 }}>a IA melhorando</div>
      <div style={{ whiteSpace: "nowrap", fontFamily: inter, fontWeight: 800, fontSize: 100, color: "#fff", lineHeight: 1.06, letterSpacing: -2 }}>a própria IA</div>
    </div>
    <div style={{ position: "absolute", top: 930, left: 60, width: 960 }}>
      <Card w={960} h={470} glow>
        <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 52, color: "#fff", textAlign: "center", marginTop: 4 }}>auto-melhoria da IA</div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 30 }}><Toggle fr={999} d={0} /></div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: 30 }}><Pill size={44} c={VIOLET} bg="rgba(180,140,255,0.14)">CEO da Microsoft AI</Pill></div>
      </Card>
    </div>
    <div style={{ position: "absolute", top: 1470, width: "100%", textAlign: "center" }}><Pill size={52} c={RED} bg="rgba(255,92,122,0.15)">😨 e ele está nervoso</Pill></div>
  </AbsoluteFill>
);
