// Peças genéricas de vídeo longo com imagem de IA e capturas de tela reais (criadas em 02/12/2026 no vídeo
// "Nichos virais com o Claude"). Tudo vem do `dados` do roteiro.json; tempos `em` são frames LOCAIS da cena
// (long-timeline.js resolve `{ ao: "palavra" }` em `em`).
//   imagem-ia     img, labels[{ em, txt, sub }] (ou label/sub/em), mov "in"|"out"|"esq"|"dir"|"cima", esc (escurecimento, 0.18)
//   versus        titulo, esq{ em, h, n, l1, l2 }, dir{ ... }, x2{ em, txt }, nota{ em, txt }
//   captura       telas[{ em, arq, crop[x,y,w], para[x,y,w] }], callouts[{ em, big, sub, cor }], selo
//                 (crop em px da captura 1918x1018, 16:9 pela largura w; `para` = enquadramento final)
//   formula       topo, formula{ em, txt }, linhas[{ em, txt, cor }], rodape{ em, txt }
//   titulo-grande kick, l1, l2, sub{ em, txt }
//   passos        titulo, etapas[{ em, t, sub }], rodape{ em, txt }
//   cta-comenta   l1{ em, txt }, palavra{ em, txt }, sub{ em, txt }, selo{ em, txt }
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors } from "../theme";
import { FONT, W, clamp, pasta, FundoMarca, Faiscas169, Pop, Pant, Texto } from "./base";

const COR = { verde: colors.green, violeta: colors.violetLight, roxo: colors.violet, ouro: colors.gold, ciano: "#22D3EE", vermelho: colors.red, branco: "#fff" };
const cor = (c, padrao = colors.violetLight) => COR[c] ?? c ?? padrao;
const CICLO = [colors.gold, colors.violetLight, colors.green, "#22D3EE"];
const ativo = (itens, frame) => { let k = -1; itens.forEach((x, i) => { if (frame >= (x.em ?? 0)) k = i; }); return k; };
const larg = (txt) => Math.max(...String(txt).split("\n").map((l) => l.length));

const Pilula = ({ children, fundo = colors.gold, size = 54, rot = 0, style = {} }) => {
  const claro = [colors.gold, colors.green, "#fff", "#22D3EE"].includes(fundo);
  return <div style={{ ...FONT, textTransform: "none", fontSize: size, color: claro ? "#140B2E" : "#fff", background: fundo, padding: "10px 40px", borderRadius: 60, transform: `rotate(${rot}deg)`, boxShadow: "0 12px 40px rgba(0,0,0,0.45)", ...style }}>{children}</div>;
};
const Centro = ({ y, children, style = {} }) => <div style={{ position: "absolute", left: 0, top: y, width: W, display: "flex", justifyContent: "center", ...style }}>{children}</div>;

// ---------- imagem de IA em tela cheia (Ken Burns + legenda) ----------
export const ImagemIA = ({ slug, d, dur }) => {
  const frame = useCurrentFrame();
  const n = Math.max(30, dur ?? 300);
  const p = Math.min(1, frame / n);
  const mov = d.mov ?? "in";
  const z = mov === "out" ? 1.17 - 0.13 * p : 1.05 + 0.13 * p;
  const dx = mov === "esq" ? 40 - 80 * p : mov === "dir" ? -40 + 80 * p : 0;
  const dy = mov === "cima" ? 30 - 60 * p : 0;
  const labels = d.labels ?? (d.label ? [{ em: d.em ?? 8, txt: d.label, sub: d.sub }] : []);
  const k = ativo(labels, frame);
  const L = k >= 0 ? labels[k] : null;
  const size = L ? Math.min(d.size ?? 124, Math.floor(1700 / (larg(L.txt) * 0.78))) : 0;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px, ${dy}px) scale(${z})` }}>
        <Img src={pasta(slug, d.img)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(5,4,12,${d.esc ?? 0.12})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(5,4,12,0.88) 0%, rgba(5,4,12,0.45) 30%, transparent 55%)" }} />
      <Faiscas169 n={9} cor={colors.violetLight} />
      {L ? <Texto key={k} em={L.em} y={560} size={size} color="#fff">{L.txt}</Texto> : null}
      {L?.sub ? <Texto key={`s${k}`} em={L.em + 8} y={560 + size * 1.22} size={46} color={colors.violetLight}>{L.sub}</Texto> : null}
    </AbsoluteFill>
  );
};

// ---------- comparação em dois cartões ----------
export const Versus = ({ d, pose }) => {
  const lado = (L, x, c) => (
    <Pop em={L.em} sfx="pop" style={{ position: "absolute", left: x, top: 210, width: 760, height: 450, borderRadius: 44, background: `linear-gradient(160deg, ${c}38, #140B2Eee)`, border: `6px solid ${c}`, boxShadow: `0 0 70px ${c}55`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, padding: 24 }}>
      <div style={{ ...FONT, fontSize: 44, color: c }}>{L.h}</div>
      <div style={{ ...FONT, fontSize: 150, color: "#fff", lineHeight: 1.05 }}>{L.n}</div>
      <div style={{ ...FONT, textTransform: "none", fontSize: 54, color: "#fff" }}>{L.l1}</div>
      <div style={{ ...FONT, textTransform: "none", fontSize: 42, color: c }}>{L.l2}</div>
    </Pop>
  );
  return (
    <>
      <FundoMarca />
      <Faiscas169 n={12} />
      <Texto em={2} y={50} size={92} rot={-1} fundo={colors.violet}>{d.titulo}</Texto>
      {lado(d.esq, 150, colors.violetLight)}
      {lado(d.dir, 1010, colors.gold)}
      {d.x2 ? <Pop em={d.x2.em} sfx="coin" style={{ position: "absolute", left: 860, top: 370, width: 200 }}><Pilula fundo={colors.gold} size={92} rot={-6} style={{ padding: "6px 30px", textAlign: "center" }}>{d.x2.txt}</Pilula></Pop> : null}
      {d.nota ? <Pop em={d.nota.em} sfx={null} style={{ position: "absolute", left: 150, width: 1400, top: 700, textAlign: "center", ...FONT, textTransform: "none", fontSize: 32, color: "#C4B5FD" }}>{d.nota.txt}</Pop> : null}
      <Pant pose={pose ?? "surpresa"} x={1700} y={850} w={300} em={12} />
    </>
  );
};

// ---------- captura de tela real (recorte 16:9 com enquadramento animado) + destaques ----------
const IW = 1918, IH = 1018;
const CARD = { x: 60, y: 54, w: 1380 };
CARD.h = Math.round((CARD.w * 9) / 16);

const Tela = ({ slug, t, p, op }) => {
  const c0 = t.crop;
  const c1 = t.para ?? [c0[0] + c0[2] * 0.03, c0[1] + c0[2] * (9 / 16) * 0.03, c0[2] * 0.94];
  const e = 1 - Math.pow(1 - p, 1.5);
  const x = c0[0] + (c1[0] - c0[0]) * e, y = c0[1] + (c1[1] - c0[1]) * e, w = c0[2] + (c1[2] - c0[2]) * e;
  const sc = CARD.w / w;
  return <Img src={pasta(slug, `capturas/${t.arq}`)} style={{ position: "absolute", left: -x * sc, top: -y * sc, width: IW * sc, height: IH * sc, opacity: op, maxWidth: "none" }} />;
};

export const Captura = ({ slug, d, dur }) => {
  const frame = useCurrentFrame();
  const telas = d.telas;
  const i = Math.max(0, ativo(telas, frame));
  const ini = telas[i].em ?? 0;
  const fim = telas[i + 1]?.em ?? dur ?? 300;
  const p = Math.min(1, Math.max(0, (frame - ini) / Math.max(1, fim - ini)));
  const ent = interpolate(frame - ini, [0, 7], [0, 1], clamp);
  const callouts = d.callouts ?? [];
  const k = ativo(callouts, frame);
  const C = k >= 0 ? callouts[k] : null;
  const cc = C ? cor(C.cor, CICLO[k % 4]) : colors.gold;
  const tam = C ? Math.min(88, Math.floor(330 / (larg(C.big) * 0.8))) : 0;
  return (
    <>
      <FundoMarca />
      <Faiscas169 n={8} />
      <div style={{ position: "absolute", left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, borderRadius: 26, overflow: "hidden", background: "#0b0a14", border: `3px solid ${colors.violetLight}`, boxShadow: `0 30px 90px rgba(0,0,0,0.65), 0 0 60px ${colors.violet}66` }}>
        {i > 0 ? <Tela slug={slug} t={telas[i - 1]} p={1} op={1} /> : null}
        <Tela slug={slug} t={telas[i]} p={p} op={i > 0 ? ent : 1} />
        {d.selo ? (
          <div style={{ position: "absolute", left: 18, top: 16, display: "flex", alignItems: "center", gap: 10, background: "rgba(5,4,12,0.78)", borderRadius: 30, padding: "8px 20px", ...FONT, textTransform: "none", fontSize: 26, color: "#fff" }}>
            <span style={{ width: 14, height: 14, borderRadius: 7, background: colors.green, boxShadow: `0 0 12px ${colors.green}` }} />{d.selo}
          </div>
        ) : null}
      </div>
      <div style={{ position: "absolute", left: 1470, top: CARD.y, width: 410, height: CARD.h, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {C ? (
          <Pop em={C.em} sfx="pop" style={{ width: 400, borderRadius: 34, background: `linear-gradient(150deg, ${cc}40, #140B2Eee)`, border: `5px solid ${cc}`, boxShadow: `0 0 55px ${cc}55`, padding: "26px 26px", textAlign: "center" }}>
            <div style={{ ...FONT, ...(C.raw ? { textTransform: "none" } : {}), fontSize: tam, color: cc, whiteSpace: "pre-line", lineHeight: 1.04 }}>{C.big}</div>
            {C.sub ? <div style={{ ...FONT, textTransform: "none", fontSize: 32, color: "#fff", marginTop: 12, lineHeight: 1.15, whiteSpace: "pre-line" }}>{C.sub}</div> : null}
          </Pop>
        ) : null}
      </div>
    </>
  );
};

// ---------- fórmula / regra ----------
export const Formula = ({ d, pose }) => {
  const f = d.formula;
  const tf = Math.min(112, Math.floor(1700 / (f.txt.length * 0.78)));
  return (
    <>
      <FundoMarca />
      <Faiscas169 n={12} />
      <Texto em={d.topoEm ?? 2} y={110} size={54} color="#140B2E" fundo={colors.gold} rot={-2}>{d.topo}</Texto>
      <Texto em={f.em} y={290} size={tf} color="#fff">{f.txt}</Texto>
      {(d.linhas ?? []).map((l, i) => (
        <Pop key={i} em={l.em} sfx={i === 0 ? "pop" : "ding"} style={{ position: "absolute", left: 0, top: 520 + i * 135, width: W, display: "flex", justifyContent: "center" }}>
          <Pilula fundo={cor(l.cor, CICLO[(i + 1) % 4])} size={58} rot={i % 2 ? 1.5 : -1.5}>{l.txt}</Pilula>
        </Pop>
      ))}
      {d.rodape ? <Texto em={d.rodape.em} y={800} size={38} color={colors.violetLight}>{d.rodape.txt}</Texto> : null}
      <Pant pose={pose ?? "apontando"} x={1750} y={800} w={300} em={10} />
    </>
  );
};

// ---------- título grande ----------
export const TituloGrande = ({ d, pose }) => (
  <>
    <FundoMarca />
    <Faiscas169 n={16} />
    {d.kick ? <Texto em={3} y={190} size={56} color="#140B2E" fundo={colors.gold} rot={-2}>{d.kick}</Texto> : null}
    <Texto em={6} y={330} size={Math.min(150, Math.floor(1500 / (larg(d.l1) * 0.78)))} color="#fff">{d.l1}</Texto>
    <Texto em={11} y={520} size={Math.min(150, Math.floor(1500 / (larg(d.l2) * 0.78)))} color={colors.violetLight}>{d.l2}</Texto>
    {d.sub ? <Texto em={d.sub.em} y={760} size={52} color="#fff">{d.sub.txt}</Texto> : null}
    <Pant pose={pose ?? "feliz"} x={1720} y={830} w={320} em={8} />
  </>
);

// ---------- passos em linha (3 a 5 cartões, largura automática) ----------
export const Passos = ({ d, pose }) => {
  const frame = useCurrentFrame();
  const n = d.etapas.length;
  const gap = 56;
  const bw = Math.min(380, Math.floor((W - 200 - (n - 1) * gap) / n));
  const x0 = (W - (n * bw + (n - 1) * gap)) / 2;
  const sT = n >= 5 ? 44 : 54, sS = n >= 5 ? 28 : 32;
  return (
    <>
      <FundoMarca />
      <Faiscas169 n={12} />
      <Texto em={2} y={50} size={90} rot={-1} fundo={colors.violet}>{d.titulo}</Texto>
      {d.etapas.map((e, i) => {
        const c = CICLO[i % 4];
        const x = x0 + i * (bw + gap);
        const prox = d.etapas[i + 1];
        const pulso = prox && frame >= prox.em - 12 ? ((frame - prox.em + 12) / 18) % 1 : null;
        return (
          <div key={i}>
            <Pop em={e.em} sfx={i === n - 1 ? "ding" : "pop"} style={{ position: "absolute", left: x, top: 270, width: bw, height: 380, borderRadius: 40, background: `linear-gradient(160deg, ${c}40, #140B2Eee)`, border: `5px solid ${c}`, boxShadow: `0 0 60px ${c}55`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: 16 }}>
              <div style={{ ...FONT, fontSize: 90, color: c }}>{i + 1}</div>
              <div style={{ ...FONT, textTransform: "none", fontSize: sT, color: "#fff", lineHeight: 1.05, whiteSpace: "pre-line" }}>{e.t}</div>
              {e.sub ? <div style={{ ...FONT, textTransform: "none", fontSize: sS, color: c, lineHeight: 1.1, whiteSpace: "pre-line" }}>{e.sub}</div> : null}
            </Pop>
            {prox && frame >= prox.em - 12 ? (
              <div style={{ position: "absolute", left: x + bw + 6, top: 450, width: gap - 12, height: 14, borderRadius: 7, background: "#ffffff33" }}>
                <div style={{ position: "absolute", left: `${pulso * 70}%`, top: -8, width: 26, height: 30, borderRadius: 15, background: colors.gold, boxShadow: `0 0 20px ${colors.gold}` }} />
              </div>
            ) : null}
          </div>
        );
      })}
      {d.rodape ? <Pop em={d.rodape.em} sfx="pop" style={{ position: "absolute", left: 0, top: 740, width: W, display: "flex", justifyContent: "center" }}><Pilula fundo={colors.gold} size={46} rot={-1}>{d.rodape.txt}</Pilula></Pop> : null}
      <Pant pose={pose ?? "pensando"} x={1740} y={870} w={280} em={10} />
    </>
  );
};

// ---------- CTA com uma palavra gigante ----------
export const CtaComenta = ({ d, pose }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <FundoMarca />
      <Faiscas169 n={24} />
      <Texto em={d.l1.em} y={170} size={100} color="#fff">{d.l1.txt}</Texto>
      <Pop em={d.palavra.em} sfx="coin" style={{ position: "absolute", left: 0, top: 300, width: W, textAlign: "center", ...FONT, fontSize: 320, color: colors.violetLight, WebkitTextStroke: "6px #05040C", paintOrder: "stroke fill", textShadow: `0 0 ${50 + 20 * Math.sin(frame / 8)}px ${colors.violet}` }}>{d.palavra.txt}</Pop>
      {d.sub ? <Texto em={d.sub.em} y={690} size={48} color="#fff">{d.sub.txt}</Texto> : null}
      {d.selo ? <Pop em={d.selo.em} sfx="ding" style={{ position: "absolute", left: 0, top: 790, width: W, display: "flex", justifyContent: "center" }}><Pilula fundo={colors.gold} size={54} rot={-1.5}>{d.selo.txt}</Pilula></Pop> : null}
      <Pant pose={pose ?? "apontando"} x={1740} y={850} w={300} em={8} />
    </>
  );
};
