import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadLora } from "@remotion/google-fonts/Lora";

// Reel 20/11/2026 18:00 — "Coloque sua empresa dentro do ChatGPT: o cadastro em 5 passos".
// Fatos conferidos nas fontes primárias (capturadas em fontes/ em 20/11/2026):
// - OpenAI Help Center, "Como configurar sua empresa no ChatGPT" (help.openai.com/pt-br/articles/20001635):
//   Central de Negócios na barra lateral; pesquisar pelo nome; selecionar o cadastro e confirmar a conta;
//   empresa on-line qualificada pode adicionar; verificação por telefone (SMS/chamada), e-mail comercial,
//   domínio do site (registro TXT no DNS) ou Shopify; Persona (documento, nome jurídico igual ao registro);
//   selo azul só após a Persona; perfil: site, descrição, categoria, logo, política de entrega/devolução;
//   insights de 28 dias (menções, cliques no site); reivindicar não garante mais visibilidade;
//   lojas físicas e restaurantes só reivindicam cadastro existente nos EUA.
// - Anúncio oficial no fórum da OpenAI (community.openai.com/t/1414865), 10/11: "Introducing Businesses in ChatGPT in beta".
// - Termos para Empresas no ChatGPT, 4.1: a OpenAI pode criar e exibir um perfil comercial independentemente de você reivindicar.
// Conteúdo dentro das demos ("Loja Aurora", e-mails, números de insights) é ilustrativo. Fontes só no texto do post.
// Palco contínuo com interface recriada em motion; ações disparadas pelo índice da palavra em words.json.
const inter = loadInter("normal", { weights: ["400", "800"] }).fontFamily;
const lora = loadLora("italic", { weights: ["500"] }).fontFamily;
const MONO = "'DejaVu Sans Mono', monospace";

export const SEC_SLUG = "phanterai/episodes/shorts-reels-tiktok/reel-2026-11-20-1800-empresa-no-chatgpt";
export const SEC_FPS = 30;
const FPS = SEC_FPS;
const f = (p) => staticFile(`${SEC_SLUG}/${p}`);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const PINK = "rgb(222,64,200)";
const PINKA = (a) => `rgba(222,64,200,${a})`;
const BODY = "rgb(205,202,222)";
const GREY = "rgb(140,136,170)";
const GREEN = "#34D399";
const RED = "#ff5c7a";
const YEL = "#febc2e";
const BLUE = "#3b9cff";
const WIN = "rgba(20,14,40,0.94)";
const MUSIC = "phanterai/music/CuriousFocus.mp3";
const TAIL = 0.6;

export const calculateEmpresaChatGPTMetadata = async () => {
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
const In = ({ fr, d, children, dy = 50, style = {}, damping = 13 }) => {
  const p = pop(fr, d, damping);
  if (fr < d) return null;
  return <div style={{ opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * dy}px) scale(${0.85 + 0.15 * p})`, ...style }}>{children}</div>;
};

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
      <div style={{ position: "absolute", left: 20, top: 260, width: 1040, height: 1040, borderRadius: "50%",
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

const Janela = ({ title = "", children, w = 900, h = 760, style = {}, border }) => (
  <div style={{ width: w, height: h, borderRadius: 30, background: WIN, border: `2px solid ${border || "rgba(190,160,255,0.28)"}`, boxShadow: `0 30px 90px rgba(0,0,0,0.6), 0 0 60px ${PINKA(0.18)}`, overflow: "hidden", position: "relative", ...style }}>
    <div style={{ height: 64, display: "flex", alignItems: "center", gap: 12, padding: "0 26px", borderBottom: "2px solid rgba(190,160,255,0.15)" }}>
      {["#ff5f57", "#febc2e", "#28c840"].map((c) => <div key={c} style={{ width: 18, height: 18, borderRadius: 9, background: c }} />)}
      <div style={{ fontFamily: MONO, fontSize: 24, color: GREY, marginLeft: 14, whiteSpace: "nowrap" }}>{title}</div>
    </div>
    <div style={{ padding: 30, position: "relative", height: h - 64 }}>{children}</div>
  </div>
);

const Chip = ({ n, icon, titulo, sub, fr, d, warn }) => {
  const p = pop(fr, d, 13);
  const c = warn ? RED : PINK;
  return (
    <div style={{ position: "absolute", top: 190, left: 70, right: 70, display: "flex", alignItems: "center", gap: 24, padding: "18px 28px", borderRadius: 28, background: "rgba(30,18,60,0.92)", border: `2px solid ${warn ? RED : PINKA(0.6)}`, transform: `translateY(${(1 - p) * -60}px) scale(${0.9 + 0.1 * p})`, opacity: p }}>
      <div style={{ width: 96, height: 96, borderRadius: 24, background: c, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: inter, fontWeight: 800, fontSize: 58, color: "#fff", flexShrink: 0 }}>{n}</div>
      <div style={{ fontSize: 64 }}>{icon}</div>
      <div>
        <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 48, color: "#fff", lineHeight: 1.05 }}>{titulo}</div>
        <div style={{ fontFamily: lora, fontStyle: "italic", fontSize: 34, color: BODY, marginTop: 4 }}>{sub}</div>
      </div>
    </div>
  );
};

const Cena = ({ fr, a, b, children, first }) => {
  if (fr < a - 2 || fr > b + 10) return null;
  const pin = first ? 1 : ease(lin(fr, a - 2, a + 8)), pout = ease(lin(fr, b, b + 10));
  return <AbsoluteFill style={{ opacity: pin * (1 - pout), transform: `translateX(${(1 - pin) * 160 - pout * 160}px)` }}>{children}</AbsoluteFill>;
};

const Palco = ({ children, top = 420 }) => {
  const fr = useCurrentFrame();
  return <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 28, transform: `translateY(${Math.sin(fr / 18) * 6}px)` }}>{children}</div>;
};

const Big = ({ children, fr, d, top = 220, bg = PINK, rot = 0, size = 150 }) => (
  <div style={{ position: "absolute", top, width: "100%", textAlign: "center", transform: `scale(${d <= 0 ? interpolate(fr, [0, 8], [1.15, 1], clamp) : pop(fr, d, 9)})` }}>
    <span style={{ display: "inline-block", fontFamily: lora, fontStyle: "italic", fontSize: size, color: "#fff", background: bg, padding: "0 42px", borderRadius: 30, transform: `rotate(${rot}deg) translateX(${bg === RED ? shake(fr, d, 12) : 0}px)`, whiteSpace: "nowrap" }}>{children}</span>
  </div>
);

const Pill = ({ children, bg = "rgba(52,211,153,0.16)", c = GREEN, size = 40 }) => (
  <span style={{ display: "inline-block", fontFamily: inter, fontWeight: 800, fontSize: size, color: c, background: bg, border: `2px solid ${c}`, padding: "8px 26px", borderRadius: 40, whiteSpace: "nowrap" }}>{children}</span>
);

const Bolha = ({ children, me, fr, d, w = 760, border, size = 36 }) => {
  if (fr < d) return null;
  const p = pop(fr, d, 13);
  return (
    <div style={{ alignSelf: me ? "flex-end" : "flex-start", maxWidth: w, borderRadius: 28, padding: "22px 28px", background: me ? PINKA(0.9) : "rgba(255,255,255,0.08)", border: border ? `3px solid ${border}` : "none",
      fontFamily: inter, fontWeight: me ? 800 : 400, fontSize: size, color: "#fff", lineHeight: 1.25, opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>{children}</div>
  );
};

const Check = ({ size = 60, fr, d }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: BLUE, display: "inline-flex", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: inter, fontWeight: 800, fontSize: size * 0.6, flexShrink: 0,
    transform: `scale(${d === undefined ? 1 : pop(fr, d, 8)}) rotate(${d === undefined ? 0 : (1 - lin(fr, d, d + 10)) * -180}deg)`, boxShadow: `0 0 ${size / 2}px rgba(59,156,255,0.7)` }}>✓</div>
);

// Cartão de perfil comercial (genérico, cores da marca). Campos aparecem por "show" (0..n).
const Perfil = ({ fr, w = 880, nome = "Loja Aurora", selo, seloD, alerta, campos = [], extra }) => (
  <div style={{ width: w, borderRadius: 30, background: WIN, border: `3px solid ${alerta ? RED : selo ? BLUE : "rgba(190,160,255,0.3)"}`, padding: "26px 32px", boxShadow: `0 0 60px ${alerta ? "rgba(255,92,122,0.3)" : selo ? "rgba(59,156,255,0.3)" : PINKA(0.2)}` }}>
    <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
      <div style={{ width: 110, height: 110, borderRadius: 28, background: "linear-gradient(135deg,#ffb36b,#ff6fa8)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64 }}>☀️</div>
      <div style={{ flex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 52, color: "#fff" }}>{nome}</span>
          {selo && <Check size={56} fr={fr} d={seloD} />}
        </div>
        <div style={{ fontFamily: inter, fontSize: 30, color: GREY }}>Perfil comercial · ChatGPT</div>
      </div>
    </div>
    {campos.length > 0 && (
      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 20 }}>
        {campos.map(([ic, label, val, d, ok], k) => (
          fr >= d ? (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 18, padding: "12px 18px", borderRadius: 16, background: ok === false ? "rgba(255,92,122,0.14)" : "rgba(255,255,255,0.05)", opacity: pop(fr, d, 12), transform: `translateX(${(1 - pop(fr, d, 12)) * 80}px)` }}>
              <span style={{ fontSize: 34 }}>{ic}</span>
              <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 28, color: GREY, width: 220 }}>{label}</span>
              <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 32, color: ok === false ? RED : "#fff" }}>{typed(val, fr, d, d + 10)}</span>
              {ok === true && fr >= d + 10 && <span style={{ marginLeft: "auto", color: GREEN, fontSize: 36, transform: `scale(${pop(fr, d + 10, 9)})` }}>✓</span>}
            </div>
          ) : null
        ))}
      </div>
    )}
    {extra}
  </div>
);

const Dedo = ({ x, y, press }) => <div style={{ position: "absolute", left: x, top: y, fontSize: 76, zIndex: 6, transform: `scale(${press ? 0.85 : 1})` }}>👆</div>;

// ---------- 0: gancho ----------
const Hook = ({ fr }) => {
  const d5 = at(5), d8 = at(8), d13 = at(13), d18 = at(18), d23 = at(23);
  const flash = [d5, d8, d13, d23].reduce((s, d) => s + Math.max(0, 1 - Math.abs(fr - d) / 5) * 0.5, 0);
  let big, bigD, size = 150, bg = PINK, rot = 0;
  if (fr < d5) { big = "sua empresa"; bigD = 0; size = 140; rot = -3; }
  else if (fr < d8) { big = "sem você!"; bigD = d5; size = 170; bg = RED; rot = 2; }
  else if (fr < d13) { big = "no ChatGPT"; bigD = d8; size = 140; }
  else if (fr < d18) { big = "5 passos"; bigD = d13; size = 150; }
  else { big = "4º = selo azul"; bigD = d18; size = 110; bg = BLUE; }
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: PINKA(Math.min(0.5, flash)) }} />
      <Big fr={fr} d={bigD} size={size} top={210} rot={rot} bg={bg}>{big}</Big>
      {fr < d13 && (
        <Palco top={470}>
          <div style={{ transform: `scale(${interpolate(fr, [0, 8], [1.15, 1], clamp)}) translateX(${shake(fr, d5, 16)}px)`, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
            <Perfil fr={fr} alerta={fr >= d5}
              campos={[
                ["🌐", "site", "lojaaurora.exemplo", -10],
                ["🕘", "horário", "seg a sáb, 9h–19h", 4],
                ["⭐", "descrição", "gerada por outras fontes", 12],
                ["👤", "responsável", fr >= d5 ? "ninguém reivindicou" : "—", d5 - 2, false],
              ]} />
            {fr >= d8 && (
              <div style={{ width: 880, display: "flex", flexDirection: "column", gap: 14 }}>
                <Bolha me fr={fr} d={d8} size={34}>{typed("Qual loja boa aqui perto?", fr, d8, d8 + 14)}</Bolha>
                <Bolha fr={fr} d={d8 + 16} size={34}>A <b style={{ color: PINK }}>Loja Aurora</b> aparece bem avaliada…</Bolha>
              </div>
            )}
          </div>
        </Palco>
      )}
      {fr >= d13 && (
        <Palco top={520}>
          <div style={{ display: "flex", gap: 22 }}>
            {[1, 2, 3, 4, 5].map((n, k) => {
              const p = pop(fr, d13 + k * 3, 11);
              const hot = n === 4 && fr >= d18;
              return (
                <div key={k} style={{ width: 160, height: 230, borderRadius: 26, background: hot ? "rgba(59,156,255,0.25)" : "rgba(30,18,60,0.92)", border: `3px solid ${hot ? BLUE : PINKA(0.6)}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, opacity: p,
                  transform: `scale(${(0.6 + 0.4 * p) * (hot ? 1.15 + 0.05 * Math.sin(fr / 3) : 1)}) translateY(${hot ? -20 : 0}px)` }}>
                  <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 80, color: "#fff" }}>{n}</div>
                  {hot ? <Check size={64} fr={fr} d={d23} /> : <div style={{ fontSize: 50 }}>{["🔎", "📇", "🔐", "🪪", "📈"][k]}</div>}
                </div>
              );
            })}
          </div>
          {fr >= d18 + 4 && <In fr={fr} d={d18 + 4}><Pill c={YEL} bg="rgba(254,188,46,0.15)" size={44}>⏳ fica até o 4º</Pill></In>}
        </Palco>
      )}
    </AbsoluteFill>
  );
};

// ---------- intro: Empresas no ChatGPT, beta ----------
const Intro = ({ fr }) => {
  const d0 = at(25), dE = at(27), dB = at(34), dD = at(36), dN = at(38);
  const dia = fr < dD ? 1 + Math.floor(9 * lin(fr, dD - 10, dD)) : 10;
  return (
    <AbsoluteFill>
      <Palco top={330}>
        <div style={{ width: 900, borderRadius: 34, background: WIN, border: `3px solid ${PINKA(0.7)}`, padding: "40px 40px", display: "flex", alignItems: "center", gap: 30, transform: `scale(${pop(fr, d0, 11)})` }}>
          <div style={{ width: 150, height: 150, borderRadius: 40, background: PINK, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 90, transform: `rotate(${Math.sin(fr / 7) * 6}deg)` }}>🏪</div>
          <div>
            <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 62, color: "#fff", lineHeight: 1.05 }}>{typed("Empresas", fr, dE, dE + 8)}</div>
            <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 62, color: PINK, lineHeight: 1.05 }}>{typed("no ChatGPT", fr, dE + 8, at(33))}</div>
          </div>
          {fr >= dB && (
            <div style={{ marginLeft: "auto", alignSelf: "flex-start", transform: `translateY(${(1 - pop(fr, dB, 8)) * -300}px) rotate(${8 + Math.sin((fr - dB) / 4) * 10 * Math.exp(-(fr - dB) / 20)}deg)` }}>
              <Pill c="#fff" bg={YEL} size={46}>BETA</Pill>
            </div>
          )}
        </div>
        {fr >= dD - 12 && (
          <In fr={fr} d={dD - 12}>
            <div style={{ display: "flex", gap: 40, alignItems: "center" }}>
              <div style={{ width: 300, borderRadius: 30, overflow: "hidden", background: "#fff", boxShadow: `0 0 60px ${PINKA(0.4)}` }}>
                <div style={{ background: RED, color: "#fff", fontFamily: inter, fontWeight: 800, fontSize: 44, textAlign: "center", padding: "12px 0" }}>NOV</div>
                <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 170, color: "#1a1030", textAlign: "center", lineHeight: 1.1, transform: `scale(${fr >= dD ? pop(fr, dD, 8) : 1})` }}>{dia}</div>
              </div>
              {fr >= dN && (
                <In fr={fr} d={dN}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    {["reivindicar", "gerenciar", "ver insights"].map((t, k) => (
                      fr >= dN + k * 4 ? <div key={k} style={{ transform: `scale(${pop(fr, dN + k * 4, 10)})` }}><Pill size={38}>✓ {t}</Pill></div> : null
                    ))}
                  </div>
                </In>
              )}
            </div>
          </In>
        )}
      </Palco>
    </AbsoluteFill>
  );
};

// ---------- 1: Central de Negócios ----------
const Item1 = ({ fr }) => {
  const d0 = at(39), dA = at(41), dC = at(43), dBar = at(47), dP = at(50), dE = at(52);
  const opened = fr >= dBar + 6;
  const menu = ["Nova conversa", "Pesquisar conversas", "Central de Negócios", "Projetos"];
  return (
    <AbsoluteFill>
      <Chip n={1} icon="🔎" titulo="Central de Negócios" sub="na barra lateral do ChatGPT" fr={fr} d={d0} />
      <Palco top={430}>
        <Janela title="ChatGPT" w={920} h={880}>
          {!opened ? (
            <div style={{ display: "flex", gap: 26, height: "100%" }}>
              <div style={{ width: 430, display: "flex", flexDirection: "column", gap: 14, transform: `translateX(${(1 - pop(fr, dA, 12)) * -460}px)` }}>
                {menu.map((t, k) => {
                  const hi = k === 2 && fr >= dC;
                  return (
                    <div key={k} style={{ padding: "22px 20px", borderRadius: 18, background: hi ? PINKA(0.3) : "rgba(255,255,255,0.05)", border: `3px solid ${hi ? PINK : "transparent"}`, fontFamily: inter, fontWeight: 800, fontSize: 30, color: "#fff", display: "flex", gap: 14, alignItems: "center",
                      transform: `scale(${hi ? 1.04 + 0.03 * Math.sin(fr / 4) : 1})` }}>
                      <span>{["✏️", "🔍", "🏪", "📁"][k]}</span>{t}
                    </div>
                  );
                })}
              </div>
              <div style={{ flex: 1, borderRadius: 20, background: "rgba(255,255,255,0.03)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: inter, fontSize: 30, color: GREY }}>
                {fr >= dBar ? <span style={{ color: PINK, fontWeight: 800 }}>abrindo…</span> : "Como posso ajudar?"}
              </div>
              {fr >= dC - 4 && <Dedo x={interpolate(fr, [dC - 4, dC + 4], [700, 300], clamp)} y={interpolate(fr, [dC - 4, dC + 4], [700, 260], clamp)} press={fr >= dBar && fr < dBar + 6} />}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff" }}>🏪 Central de Negócios</div>
              <div style={{ height: 96, borderRadius: 48, background: "#fff", display: "flex", alignItems: "center", gap: 18, padding: "0 30px" }}>
                <span style={{ fontSize: 40 }}>🔎</span>
                <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#1a1030" }}>{typed("Loja Aurora", fr, dP, dP + 14)}{blink(fr)}</span>
              </div>
              {fr >= dE && ["Loja Aurora · lojaaurora.exemplo", "Loja Aurora Moda · Curitiba", "Aurora Café · Recife"].map((t, k) => (
                <div key={k} style={{ padding: "22px 24px", borderRadius: 18, background: "rgba(255,255,255,0.06)", fontFamily: inter, fontWeight: 800, fontSize: 32, color: "#fff", opacity: pop(fr, dE + k * 3, 12), transform: `translateY(${(1 - pop(fr, dE + k * 3, 12)) * 40}px)` }}>🏷️ {t}</div>
              ))}
            </div>
          )}
        </Janela>
      </Palco>
    </AbsoluteFill>
  );
};

// ---------- 2: escolhe o cadastro, confirma a conta; não achou? adicionar ----------
const Item2 = ({ fr }) => {
  const d0 = at(53), dS = at(55), dCad = at(58), dConf = at(60), dNao = at(63), dOn = at(66), dAd = at(68);
  return (
    <AbsoluteFill>
      <Chip n={2} icon="📇" titulo="Escolhe o cadastro" sub="e confirma a conta" fr={fr} d={d0} />
      <Palco top={430}>
        <Janela title="Central de Negócios" w={920} h={880}>
          {fr < dNao ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              {["Loja Aurora · lojaaurora.exemplo", "Loja Aurora Moda · Curitiba", "Aurora Café · Recife"].map((t, k) => {
                const sel = k === 0 && fr >= dCad;
                return (
                  <div key={k} style={{ padding: "22px 24px", borderRadius: 18, background: sel ? PINKA(0.28) : "rgba(255,255,255,0.06)", border: `3px solid ${sel ? PINK : "transparent"}`, fontFamily: inter, fontWeight: 800, fontSize: 32, color: "#fff", display: "flex", alignItems: "center", gap: 14,
                    opacity: fr >= dCad && k > 0 ? 0.35 : 1, transform: `scale(${sel ? 1.03 : 1}) translateX(${k === 0 && fr >= dS && fr < dCad ? Math.sin(fr / 3) * 6 : 0}px)` }}>
                    🏷️ {t}{sel && <span style={{ marginLeft: "auto", color: GREEN, fontSize: 40, transform: `scale(${pop(fr, dCad, 9)})` }}>✓</span>}
                  </div>
                );
              })}
              {fr >= dConf - 4 && (
                <In fr={fr} d={dConf - 4}>
                  <div style={{ marginTop: 14, padding: "26px 28px", borderRadius: 24, background: "rgba(255,255,255,0.06)", border: `2px solid ${fr >= dConf + 10 ? GREEN : "rgba(190,160,255,0.3)"}` }}>
                    <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 30, color: GREY }}>Conta que vai gerenciar</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 14 }}>
                      <div style={{ width: 70, height: 70, borderRadius: 35, background: PINK, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: inter, fontWeight: 800, fontSize: 36, color: "#fff" }}>A</div>
                      <span style={{ fontFamily: MONO, fontSize: 32, color: "#fff" }}>ana@lojaaurora.exemplo</span>
                    </div>
                    <div style={{ marginTop: 20, fontFamily: inter, fontWeight: 800, fontSize: 36, color: "#fff", background: fr >= dConf + 10 ? GREEN : PINK, padding: "16px 0", borderRadius: 18, textAlign: "center", transform: `scale(${fr >= dConf + 6 && fr < dConf + 10 ? 0.92 : 1})` }}>
                      {fr >= dConf + 10 ? "✓ Conta confirmada" : "Confirmar"}
                    </div>
                  </div>
                </In>
              )}
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 26, alignItems: "center", paddingTop: 20 }}>
              <div style={{ height: 96, width: 840, borderRadius: 48, background: "#fff", display: "flex", alignItems: "center", gap: 18, padding: "0 30px" }}>
                <span style={{ fontSize: 40 }}>🔎</span>
                <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#1a1030" }}>Ateliê Lua Nova</span>
              </div>
              <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 52, color: RED, transform: `translateX(${shake(fr, dNao + 3, 14)}px)` }}>0 resultados</div>
              {fr >= dOn - 3 && <In fr={fr} d={dOn - 3}><Pill size={40} c={BLUE} bg="rgba(59,156,255,0.15)">🌐 negócio on-line</Pill></In>}
              {fr >= dAd - 4 && (
                <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 48, color: "#fff", background: fr >= dAd + 6 ? GREEN : PINK, padding: "26px 60px", borderRadius: 24, transform: `scale(${pop(fr, dAd - 4, 9) * (fr >= dAd + 2 && fr < dAd + 6 ? 0.9 : 1)})` }}>
                  {fr >= dAd + 6 ? "✓ Empresa adicionada" : "＋ Adicionar empresa"}
                </div>
              )}
            </div>
          )}
        </Janela>
      </Palco>
    </AbsoluteFill>
  );
};

// ---------- 3: verificação: telefone, e-mail, TXT, Shopify ----------
const METODOS = [["📱", "Telefone"], ["✉️", "E-mail"], ["🌐", "Domínio"], ["🛍️", "Shopify"]];
const Item3 = ({ fr }) => {
  const d0 = at(69), dP = at(71), dCod = at(75), dTel = at(77), dMail = at(79), dReg = at(82), dTxt = at(83), dShop = at(89);
  const ativo = fr >= dShop ? 3 : fr >= dReg ? 2 : fr >= dMail ? 1 : fr >= dCod ? 0 : -1;
  const code = "482917";
  return (
    <AbsoluteFill>
      <Chip n={3} icon="🔐" titulo="Prova que é seu" sub="4 jeitos de verificar" fr={fr} d={d0} />
      <Palco top={420}>
        <div style={{ display: "flex", gap: 18 }}>
          {METODOS.map(([ic, t], k) => {
            const on = ativo === k, done = ativo > k;
            return (
              <div key={k} style={{ width: 205, height: 190, borderRadius: 26, background: on ? PINKA(0.3) : WIN, border: `3px solid ${on ? PINK : done ? GREEN : "rgba(190,160,255,0.3)"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8,
                opacity: pop(fr, dP + k * 2, 12), transform: `scale(${(0.7 + 0.3 * pop(fr, dP + k * 2, 12)) * (on ? 1.08 : 1)})` }}>
                <div style={{ fontSize: 66 }}>{done ? "✅" : ic}</div>
                <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 30, color: "#fff" }}>{t}</div>
              </div>
            );
          })}
        </div>
        <div style={{ width: 920, height: 600, borderRadius: 30, background: WIN, border: "2px solid rgba(190,160,255,0.28)", padding: 34, position: "relative", overflow: "hidden" }}>
          {ativo < 0 && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 20, paddingTop: 50 }}>
              <div style={{ fontSize: 170, transform: `rotate(${Math.sin(fr / 3) * 10}deg) scale(${pop(fr, dP, 9)})` }}>🔒</div>
              <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 46, color: "#fff" }}>{typed("Verificar vínculo", fr, dP + 4, dP + 16)}</div>
            </div>
          )}
          {ativo === 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
              <Bolha fr={fr} d={dCod} size={36}>💬 SMS: seu código é <b>{code}</b></Bolha>
              <div style={{ display: "flex", gap: 16, justifyContent: "center" }}>
                {code.split("").map((c, k) => {
                  const shown = fr >= dTel + k * 2;
                  return <div key={k} style={{ width: 110, height: 140, borderRadius: 20, border: `3px solid ${shown ? PINK : "rgba(255,255,255,0.2)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 72, color: "#fff", transform: `scale(${shown ? pop(fr, dTel + k * 2, 9) : 1})` }}>{shown ? c : ""}</div>;
                })}
              </div>
              <div style={{ fontFamily: inter, fontSize: 30, color: GREY, textAlign: "center" }}>ou chamada automática</div>
            </div>
          )}
          {ativo === 1 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 24, alignItems: "center" }}>
              <div style={{ fontSize: 160, transform: `translateY(${interpolate(fr, [dMail, dMail + 10], [200, 0], clamp)}px) rotate(${Math.sin(fr / 4) * 6}deg)` }}>✉️</div>
              <div style={{ fontFamily: MONO, fontSize: 36, color: "#fff" }}>{typed("contato@lojaaurora.exemplo", fr, dMail + 2, dMail + 14)}</div>
              <Pill size={38}>código enviado ✓</Pill>
            </div>
          )}
          {ativo === 2 && (
            <div style={{ fontFamily: MONO, fontSize: 32, color: "#fff", display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ color: GREY }}>DNS · lojaaurora.exemplo</div>
              <div style={{ display: "grid", gridTemplateColumns: "140px 120px 1fr", gap: 14, padding: "18px 20px", borderRadius: 16, background: "rgba(255,255,255,0.06)" }}>
                <span style={{ color: GREY }}>tipo</span><span style={{ color: GREY }}>host</span><span style={{ color: GREY }}>valor</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "140px 120px 1fr", gap: 14, padding: "18px 20px", borderRadius: 16, border: `3px solid ${fr >= dTxt ? PINK : "transparent"}`, background: PINKA(0.12) }}>
                <span style={{ color: PINK, fontWeight: 800 }}>{typed("TXT", fr, dTxt, dTxt + 6)}</span>
                <span>{typed("@", fr, dTxt + 6, dTxt + 8)}</span>
                <span style={{ overflow: "hidden", whiteSpace: "nowrap" }}>{typed("verificacao-•••••••", fr, dTxt + 8, dTxt + 20)}{blink(fr)}</span>
              </div>
              {fr >= dTxt + 22 && <div style={{ alignSelf: "center", marginTop: 20, fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff", background: GREEN, padding: "18px 44px", borderRadius: 20, transform: `scale(${pop(fr, dTxt + 22, 9)})` }}>✓ Verificar domínio</div>}
            </div>
          )}
          {ativo === 3 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 30, alignItems: "center", paddingTop: 30 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
                <div style={{ width: 150, height: 150, borderRadius: 36, background: "#5e8e3e", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 90 }}>🛍️</div>
                <div style={{ display: "flex", gap: 10 }}>{[0, 1, 2].map((k) => <div key={k} style={{ width: 22, height: 22, borderRadius: 11, background: (Math.floor((fr - dShop) / 4) % 3) === k ? PINK : "rgba(255,255,255,0.2)" }} />)}</div>
                <div style={{ width: 150, height: 150, borderRadius: 36, background: PINK, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 90 }}>🏪</div>
              </div>
              <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 44, color: "#fff", background: fr >= dShop + 14 ? GREEN : "rgba(255,255,255,0.12)", padding: "20px 50px", borderRadius: 20 }}>{fr >= dShop + 14 ? "✓ Loja conectada" : "Conectar Shopify"}</div>
            </div>
          )}
        </div>
      </Palco>
    </AbsoluteFill>
  );
};

// ---------- 4: Persona + selo azul ----------
const Item4 = ({ fr }) => {
  const d0 = at(90), dPer = at(93), dDoc = at(96), dNome = at(99), dReg = at(102), dLib = at(106), dSelo = at(108);
  const scan = lin(fr, dDoc, dDoc + 24);
  return (
    <AbsoluteFill>
      <Chip n={4} icon="🪪" titulo="Verificação Persona" sub="é ela que dá o selo azul" fr={fr} d={d0} />
      <Palco top={420}>
        {fr < dLib ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20, transform: `scale(${pop(fr, dPer - 4, 11)})` }}>
              <div style={{ width: 90, height: 90, borderRadius: 24, background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: inter, fontWeight: 800, fontSize: 52, color: "#1a1030" }}>P</div>
              <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 56, color: "#fff" }}>Persona</span>
              <Pill size={30} c={YEL} bg="rgba(254,188,46,0.15)">verificação de identidade</Pill>
            </div>
            {fr >= dDoc - 4 && (
              <div style={{ position: "relative", width: 760, height: 380, borderRadius: 30, background: "linear-gradient(135deg,#2a2060,#3d2a7a)", border: "3px solid rgba(190,160,255,0.4)", padding: 30, overflow: "hidden", transform: `translateX(${(1 - pop(fr, dDoc - 4, 12)) * 700}px) rotate(${(1 - pop(fr, dDoc - 4, 12)) * 10}deg)` }}>
                <div style={{ display: "flex", gap: 30 }}>
                  <div style={{ width: 200, height: 250, borderRadius: 20, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 120 }}>👤</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 18, paddingTop: 20 }}>
                    <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 30, color: GREY }}>DOCUMENTO OFICIAL</div>
                    {[340, 280, 380, 220].map((w, k) => <div key={k} style={{ width: w, height: 22, borderRadius: 11, background: "rgba(255,255,255,0.25)" }} />)}
                  </div>
                </div>
                {fr < dDoc + 26 && <div style={{ position: "absolute", left: 0, right: 0, top: scan * 360, height: 8, background: GREEN, boxShadow: `0 0 30px ${GREEN}` }} />}
                {fr >= dDoc + 26 && <div style={{ position: "absolute", right: 30, bottom: 26, transform: `scale(${pop(fr, dDoc + 26, 9)})` }}><Pill size={34}>✓ conferido</Pill></div>}
              </div>
            )}
            {fr >= dNome - 2 && (
              <div style={{ width: 860, display: "flex", flexDirection: "column", gap: 14 }}>
                {[["nome jurídico", "Aurora Comércio Ltda", dNome], ["no registro", "Aurora Comércio Ltda", dReg]].map(([l, v, d], k) => (
                  fr >= d - 2 ? (
                    <div key={k} style={{ display: "flex", alignItems: "center", gap: 18, padding: "18px 24px", borderRadius: 18, background: "rgba(255,255,255,0.06)", border: `3px solid ${fr >= dReg + 6 ? GREEN : PINKA(0.5)}`, transform: `scale(${pop(fr, d - 2, 11)})` }}>
                      <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 30, color: GREY, width: 240 }}>{l}</span>
                      <span style={{ fontFamily: MONO, fontSize: 34, color: "#fff" }}>{typed(v, fr, d, d + 10)}</span>
                      {fr >= dReg + 6 && <span style={{ marginLeft: "auto", fontFamily: inter, fontWeight: 800, fontSize: 36, color: GREEN }}>{k ? "=" : "✓"}</span>}
                    </div>
                  ) : null
                ))}
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40, paddingTop: 40 }}>
            <Perfil fr={fr} selo={fr >= dSelo} seloD={dSelo} />
            <div style={{ transform: `scale(${pop(fr, dLib + 2, 9)})` }}><Pill size={50} c={BLUE} bg="rgba(59,156,255,0.15)">selo azul liberado</Pill></div>
          </div>
        )}
      </Palco>
    </AbsoluteFill>
  );
};

// ---------- 5: completa o perfil + insights 28 dias ----------
const Item5 = ({ fr }) => {
  const d0 = at(110), dComp = at(112), dSite = at(115), dDesc = at(116), dLogo = at(117), dPol = at(118), dIns = at(124), dMen = at(125), dCli = at(127), d28 = at(129);
  const count = (d, n) => Math.round(n * ease(lin(fr, d, d + 30))).toLocaleString("pt-BR");
  return (
    <AbsoluteFill>
      <Chip n={5} icon="📈" titulo="Completa o perfil" sub="e acompanha os insights" fr={fr} d={d0} />
      <Palco top={430}>
        {fr < dIns ? (
          <div style={{ transform: `scale(${pop(fr, dComp - 2, 12)})` }}>
            <Perfil fr={fr} selo campos={[
              ["🌐", "site", "lojaaurora.exemplo", dSite, true],
              ["📝", "descrição", "Roupas leves e artesanais", dDesc, true],
              ["🎨", "logo", "logo-aurora.png", dLogo, true],
              ["↩️", "política de troca", "30 dias, sem custo", dPol, true],
            ]} />
          </div>
        ) : (
          <Janela title="Central de Negócios · Insights" w={920} h={880}>
            <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 42, color: "#fff" }}>Insights</span>
                {fr >= d28 && <span style={{ marginLeft: "auto", transform: `scale(${pop(fr, d28, 9)})` }}><Pill size={34} c={PINK} bg={PINKA(0.15)}>últimos 28 dias</Pill></span>}
              </div>
              <div style={{ display: "flex", gap: 20 }}>
                {[["💬 menções", dMen, 1240], ["🖱️ cliques no site", dCli, 386]].map(([l, d, n], k) => (
                  <div key={k} style={{ flex: 1, padding: "24px 26px", borderRadius: 24, background: "rgba(255,255,255,0.06)", border: `3px solid ${fr >= d ? PINK : "transparent"}`, opacity: fr >= d - 4 ? 1 : 0.3 }}>
                    <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 30, color: GREY }}>{l}</div>
                    <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 86, color: "#fff" }}>{fr >= d ? count(d, n) : "0"}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 300, padding: "0 10px" }}>
                {Array.from({ length: 14 }, (_, k) => {
                  const h = (0.3 + 0.7 * Math.abs(Math.sin(k * 1.7 + 0.4))) * 260 * ease(lin(fr, dIns + 4 + k * 2, dIns + 16 + k * 2));
                  return <div key={k} style={{ flex: 1, height: h, borderRadius: 10, background: k % 2 ? PINK : "rgba(222,64,200,0.55)" }} />;
                })}
              </div>
              <div style={{ fontFamily: inter, fontSize: 26, color: GREY }}>números ilustrativos</div>
            </div>
          </Janela>
        )}
      </Palco>
    </AbsoluteFill>
  );
};

// ---------- virada: não garante recomendação; loja física só EUA ----------
const Virada = ({ fr }) => {
  const d0 = at(133), dAt = at(134), dRe = at(135), dNao = at(136), dRec = at(144), dLoja = at(147), dPor = at(149), dEua = at(153);
  const rank = ["Loja Sol", "Ateliê Mar", "Loja Aurora ✓", "Casa Brisa"];
  return (
    <AbsoluteFill>
      <Big fr={fr} d={dAt} top={200} size={110} bg={RED}>atenção</Big>
      <Palco top={430}>
        {fr < dLoja ? (
          <div style={{ width: 920, borderRadius: 30, background: WIN, border: `3px solid ${fr >= dNao ? RED : "rgba(190,160,255,0.3)"}`, padding: 30, display: "flex", flexDirection: "column", gap: 14, transform: `scale(${pop(fr, d0, 12)})` }}>
            <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 34, color: GREY }}>{fr >= dRe ? "reivindicou ✓ … e o ranking?" : "resposta do ChatGPT"}</div>
            {rank.map((t, k) => {
              const me = k === 2;
              const jump = me && fr >= dRe && fr < dNao + 4 ? -lin(fr, dRe, dNao) * 40 : 0;
              return (
                <div key={k} style={{ display: "flex", alignItems: "center", gap: 20, padding: "20px 24px", borderRadius: 18, background: me ? PINKA(0.22) : "rgba(255,255,255,0.05)", border: `3px solid ${me ? PINK : "transparent"}`, transform: `translateY(${jump}px) translateX(${me ? shake(fr, dNao + 4, 14) : 0}px)` }}>
                  <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: GREY, width: 60 }}>{k + 1}º</span>
                  <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 38, color: "#fff" }}>{t}</span>
                  {me && fr >= dNao + 4 && <span style={{ marginLeft: "auto", fontFamily: inter, fontWeight: 800, fontSize: 32, color: RED }}>continua 3º</span>}
                </div>
              );
            })}
            {fr >= dRec - 6 && <div style={{ alignSelf: "center", marginTop: 10, transform: `scale(${pop(fr, dRec - 6, 10)})` }}><Pill size={38} c={YEL} bg="rgba(254,188,46,0.15)">a IA decide sozinha</Pill></div>}
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30 }}>
            <div style={{ display: "flex", gap: 30 }}>
              {[["🏬", "loja física"], ["🍽️", "restaurante"]].map(([ic, t], k) => (
                <div key={k} style={{ width: 400, height: 330, borderRadius: 30, background: WIN, border: `3px solid ${fr >= dEua ? YEL : "rgba(190,160,255,0.3)"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, transform: `scale(${pop(fr, dLoja + k * 4, 11)})` }}>
                  <div style={{ fontSize: 130 }}>{ic}</div>
                  <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff" }}>{t}</div>
                </div>
              ))}
            </div>
            {fr >= dPor && <In fr={fr} d={dPor}><Pill size={44} c={YEL} bg="rgba(254,188,46,0.15)">⏳ por enquanto</Pill></In>}
            {fr >= dEua && (
              <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 64, color: "#fff", background: "rgba(255,255,255,0.08)", padding: "18px 44px", borderRadius: 26, transform: `scale(${pop(fr, dEua, 9)})` }}>🇺🇸 só nos EUA</div>
            )}
          </div>
        )}
      </Palco>
    </AbsoluteFill>
  );
};

// ---------- CTA ----------
const PASSOS = ["Central de Negócios", "Escolhe o cadastro", "Prova que é seu", "Persona + selo azul", "Perfil + insights"];
const CTA = ({ fr }) => {
  const d0 = at(155), dD = at(162), dC = at(163), dS = at(166);
  return (
    <AbsoluteFill>
      <Big fr={fr} d={d0} top={200} size={96}>5 passos</Big>
      <Palco top={420}>
        <div style={{ width: 880, borderRadius: 30, background: WIN, border: `2px solid ${PINKA(0.6)}`, padding: "22px 30px", display: "flex", flexDirection: "column", gap: 12 }}>
          {PASSOS.map((p, k) => {
            const ok = fr >= d0 + 3 + k * 4;
            return (
              <div key={k} style={{ display: "flex", alignItems: "center", gap: 20 }}>
                <div style={{ width: 54, height: 54, borderRadius: 14, background: ok ? (k === 3 ? BLUE : GREEN) : "rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: inter, fontWeight: 800, fontSize: 32, color: "#fff", transform: `scale(${ok ? pop(fr, d0 + 3 + k * 4, 9) : 1})` }}>{ok ? "✓" : k + 1}</div>
                <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 40, color: "#fff" }}>{p}</span>
              </div>
            );
          })}
        </div>
        {fr >= dD - 6 && <In fr={fr} d={dD - 6}><Pill size={42} c={PINK} bg={PINKA(0.15)}>📝 passo a passo na descrição ↓</Pill></In>}
        <div style={{ width: 880, display: "flex", alignItems: "center", gap: 20, padding: "20px 26px", borderRadius: 26, background: WIN, border: `2px solid ${fr >= dC ? PINK : "rgba(190,160,255,0.28)"}`, opacity: lin(fr, dC - 6, dC) }}>
          <span style={{ fontSize: 50 }}>💬</span>
          <span style={{ fontFamily: inter, fontWeight: 800, fontSize: 52, color: "#fff" }}>{typed("EMPRESA", fr, dC, dC + 10)}{blink(fr)}</span>
          {fr >= dC + 14 && <span style={{ marginLeft: "auto", fontSize: 50, transform: `scale(${pop(fr, dC + 14, 9)})` }}>❤️</span>}
        </div>
        <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 48, color: "#fff", background: fr >= dS + 6 ? "rgba(255,255,255,0.15)" : PINK, padding: "16px 60px", borderRadius: 20, transform: `scale(${fr >= dS + 6 ? pop(fr, dS + 6, 9) : 1 + 0.05 * Math.sin(fr / 4)})`, opacity: lin(fr, dS - 6, dS) }}>{fr >= dS + 6 ? "✓ Seguindo" : "Seguir"}</div>
      </Palco>
    </AbsoluteFill>
  );
};

const Reacao = ({ fr, a, b, pose, top = 1150 }) => {
  if (fr < a || fr > b + 12) return null;
  const pin = pop(fr, a, 12), pout = ease(lin(fr, b, b + 12));
  return <Img src={staticFile(`phanterai/pantera/${pose}.png`)} style={{ position: "absolute", height: 330, right: 20 - (1 - pin) * 420 - pout * 420, top }} />;
};

// ---------- legendas ----------
const KEY = new Set(["empresa", "perfil", "sem", "voce", "saber", "cinco", "passos", "quarto", "selo", "azul", "empresas", "beta", "dez", "central", "negocios", "lateral", "pesquisa", "cadastro", "conta", "adicionar", "online", "seu", "codigo", "telefone", "email", "registro", "dominio", "shopify", "persona", "documento", "juridico", "libera", "perfil", "site", "logo", "insights", "mencoes", "cliques", "atencao", "reivindicar", "recomendar", "loja", "fisica", "unidos", "descricao", "comenta", "segue", "txt"]);
const norm = (w) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");
const NUM = { um: "1", dois: "2", tres: "3", quatro: "4", cinco: "5" };
const buildChunks = (words) => {
  const toks = [];
  for (let k = 0; k < words.length; k++) {
    const x = words[k], n = norm(x.w);
    const nx = words[k + 1] && norm(words[k + 1].w), nx2 = words[k + 2] && norm(words[k + 2].w), nx3 = words[k + 3] && norm(words[k + 3].w);
    const tail = (w) => (/[.,!?:;]$/.test(w.w) ? w.w.slice(-1) : "");
    if (n === "numero" && NUM[nx]) { toks.push({ t: "Nº " + NUM[nx] + tail(words[k + 1]), s: x.s, e: words[k + 1].e, key: true }); k += 1; continue; }
    if (n === "chat" && nx === "g" && nx2 === "p" && nx3 === "t") { toks.push({ t: "ChatGPT" + tail(words[k + 3]), s: x.s, e: words[k + 3].e, key: true }); k += 3; continue; }
    if (n === "t" && nx === "x" && nx2 === "t") { toks.push({ t: "TXT", s: x.s, e: words[k + 2].e, key: true }); k += 2; continue; }
    if (n === "cinco" && nx === "passos") { toks.push({ t: "5", s: x.s, e: x.e, key: true }); continue; }
    if (n === "dez" && nx === "de" && nx2 === "novembro") { toks.push({ t: "10/11.", s: x.s, e: words[k + 2].e, key: true }); k += 2; continue; }
    if (n === "vinte" && nx === "e" && nx2 === "oito") { toks.push({ t: "28", s: x.s, e: words[k + 2].e, key: true }); k += 2; continue; }
    toks.push({ t: x.w.replace(/^"|"(?=[.,!?:;]*$)/g, ""), s: x.s, e: x.e });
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
    <div style={{ position: "absolute", left: 50, right: 50, top: 1550, display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 18, transform: `scale(${0.85 + 0.15 * p})` }}>
      {chunk.map((w, i) => {
        const shown = w.t.replace(/\.\.\.$/, "").replace(/[,!?:;…"]+$/g, "").replace(/\.$/, "").replace(/"/g, "");
        const key = w.key || KEY.has(norm(shown));
        return key
          ? <span key={i} style={{ fontFamily: lora, fontStyle: "italic", fontWeight: 500, fontSize: 82, color: "#fff", background: PINK, padding: "0 18px", borderRadius: 14, lineHeight: 1.2 }}>{shown}</span>
          : <span key={i} style={{ fontFamily: inter, fontWeight: 800, fontSize: 78, color: "#fff", lineHeight: 1.2, textShadow: "0 4px 22px rgba(0,0,0,0.9)" }}>{shown}</span>;
      })}
    </div>
  );
};

export const ShortEmpresaChatGPT = ({ words, endSec }) => {
  const fr = useCurrentFrame();
  W = {}; (words || []).forEach((x) => { W[x.i] = x; });
  if (!words || !words.length) return <AbsoluteFill style={{ background: "#0b0618" }} />;
  const end = Math.round(endSec * FPS);
  const B = [0, at(25), at(39), at(53), at(69), at(90), at(110), at(133), at(155), end];
  const scenes = [Hook, Intro, Item1, Item2, Item3, Item4, Item5, Virada, CTA];
  const chunks = buildChunks(words);
  return (
    <AbsoluteFill>
      <Fundo fr={fr} />
      <Logo fr={fr} />
      {scenes.map((S, k) => <Cena key={k} first={k === 0} fr={fr} a={B[k]} b={B[k + 1]}><S fr={fr} /></Cena>)}
      <Reacao fr={fr} a={0} b={at(8)} pose="surpresa" top={1170} />
      <Reacao fr={fr} a={at(106)} b={at(110) + 10} pose="apontando" top={1200} />
      <Reacao fr={fr} a={at(163)} b={end} pose="comemorando" top={1180} />
      {fr >= 2 && <Legendas chunks={chunks} fr={fr} />}
      <Audio src={f("audio/narracao.mp3")} />
      <Audio src={staticFile(MUSIC)} loop volume={0.2} />
      <Sequence from={0} durationInFrames={30}><Audio src={staticFile("sfx/whoosh.mp3")} volume={1} /></Sequence>
      <Sequence from={at(5)} durationInFrames={15}><Audio src={staticFile("sfx/error.mp3")} volume={0.6} /></Sequence>
      <Sequence from={at(8)} durationInFrames={15}><Audio src={staticFile("sfx/pop.mp3")} volume={0.6} /></Sequence>
      <Sequence from={at(13)} durationInFrames={30}><Audio src={staticFile("sfx/whoosh.mp3")} volume={0.6} /></Sequence>
      <Sequence from={at(23)} durationInFrames={20}><Audio src={staticFile("sfx/ding.mp3")} volume={0.4} /></Sequence>
      {B.slice(1, -1).map((b, k) => <Sequence key={k} from={Math.max(0, b - 4)} durationInFrames={20}><Audio src={staticFile("sfx/whoosh.mp3")} volume={0.25} /></Sequence>)}
      {[at(43), at(58), at(60) + 6, at(68) + 2, at(77), at(83), at(89)].map((b, k) => <Sequence key={"p" + k} from={b} durationInFrames={15}><Audio src={staticFile("sfx/pop.mp3")} volume={0.35} /></Sequence>)}
      {[at(108), at(166) + 6].map((b, k) => <Sequence key={"d" + k} from={b} durationInFrames={20}><Audio src={staticFile("sfx/ding.mp3")} volume={0.35} /></Sequence>)}
      {[at(136) + 4, at(63) + 3].map((b, k) => <Sequence key={"e" + k} from={b} durationInFrames={15}><Audio src={staticFile("sfx/error.mp3")} volume={0.35} /></Sequence>)}
    </AbsoluteFill>
  );
};

export const CapaEmpresaChatGPT = () => (
  <AbsoluteFill>
    <Fundo fr={40} />
    <Logo fr={999} />
    <div style={{ position: "absolute", top: 300, left: 50, right: 50, textAlign: "center" }}>
      <div style={{ fontFamily: inter, fontWeight: 800, fontSize: 96, color: "#fff", lineHeight: 1.05, letterSpacing: -2 }}>Sua empresa<br />no ChatGPT</div>
      <div style={{ display: "inline-block", fontFamily: lora, fontStyle: "italic", fontSize: 140, color: "#fff", background: RED, padding: "0 40px", borderRadius: 26, transform: "rotate(-3deg)", marginTop: 30 }}>sem você?</div>
      <div style={{ fontFamily: lora, fontStyle: "italic", fontSize: 56, color: BODY, marginTop: 30 }}>o cadastro em 5 passos</div>
    </div>
    <div style={{ position: "absolute", top: 1030, left: 90 }}>
      <Perfil fr={999} w={720} selo />
    </div>
    <Img src={staticFile("phanterai/pantera/surpresa.png")} style={{ position: "absolute", height: 340, right: 20, top: 1290 }} />
  </AbsoluteFill>
);
