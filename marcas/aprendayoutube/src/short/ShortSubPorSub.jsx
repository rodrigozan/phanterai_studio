// Short "Sub por sub derruba canal? 2 regras" (Aprenda YouTube, 01/12/2026 17:00). Estrutura: mito vs. realidade com carimbos
// (dois mitos, cada um confrontado com o texto das duas páginas da Central de Ajuda).
// Fatos: support.google.com/youtube/answer/3399767 (política contra engajamento falso: não é permitido prometer se inscrever
// no canal de outros em troca de inscrições no próprio, o "sub4sub"; pode incentivar a se inscrever, curtir, compartilhar e
// comentar; primeira violação: é provável só um alerta, sem penalidade; treinamento faz o alerta expirar após 90 dias;
// 3 advertências em 90 dias: o canal poderá ser encerrado) e support.google.com/youtube/answer/2801973 (política contra spam:
// manipulação do engajamento, exemplo "esquemas coordenados de trocar inscrições"; sempre pode pedir para se inscrever).
// Só peças da identidade do canal. Sem mascote, print, IA, personagem ou crédito na tela.
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CenaInterna, Forma, FundoAY, LegendaCurta, Logo, Play, Sfx, Texto } from "../components/identidade";
import { AMARELO, BRANCO, FONT, MAGENTA, MUSIC_VOLUME, PLAY, colors } from "../theme";

export const SPS_FPS = 30;
const FPS = SPS_FPS;
const TAIL = 0.9;
const SLUG = "yt-short-2026-12-01-1700-sub-por-sub";
const f = (p) => staticFile(`aprendayoutube/episodes/shorts-reels-tiktok/${SLUG}/${p}`);
const MUSICA = "aprendayoutube/music/CuriousFocus.mp3";
const F = (s) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ESCURO = colors.fundoEscuro;
const VERDE = colors.verde;
const CINZA = "#B9A3B0";

export const calculateSubPorSubMetadata = async () => {
  const wj = await fetch(f("audio/words.json")).then((r) => r.json());
  const words = wj.words.map((w) => ({ w: w.w, start: w.s, end: w.e }));
  const end = words[words.length - 1].end;
  return { durationInFrames: Math.ceil((end + TAIL) * FPS), props: { words, endSec: end + TAIL } };
};

// ---------- peças ----------
const mola = (frame, q, cfg = { damping: 11, mass: 0.6 }) => (frame < q ? 0 : spring({ frame: frame - q, fps: FPS, config: cfg }));
const em = (t, ini) => F(t) - F(ini);

const Carimbo = ({ em: q, children, cor = PLAY, y = 900, size = 120, rot = -8, txt = BRANCO }) => {
  const frame = useCurrentFrame();
  if (frame < q) return null;
  const s = interpolate(frame - q, [0, 6], [2.2, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${s}) rotate(${rot}deg)` }}>
      <div style={{ ...FONT, fontSize: size, color: txt, background: cor, padding: "10px 46px", borderRadius: 30, border: `8px solid ${BRANCO}`, whiteSpace: "nowrap" }}>{children}</div>
    </div>
  );
};

const Flash = ({ em: q, cor = AMARELO, forca = 0.55 }) => {
  const frame = useCurrentFrame();
  if (frame < q || frame > q + 8) return null;
  return <AbsoluteFill style={{ background: cor, opacity: interpolate(frame, [q, q + 6], [forca, 0], clamp) }} />;
};

const PlayDispara = ({ em: q, x = 445, de = 1500 }) => {
  const frame = useCurrentFrame();
  const t = frame - q;
  if (t < 0 || t > 40) return null;
  const y = interpolate(t, [0, 40], [de, -300], { easing: (v) => v * v });
  return <Play size={190} style={{ position: "absolute", left: x, top: y, transform: `rotate(${t * 9}deg)` }} />;
};

const Treme = ({ em: q, forca = 12, children, style = {} }) => {
  const frame = useCurrentFrame();
  const dx = frame >= q ? Math.sin(frame * 2.3) * interpolate(frame, [q, q + 20], [forca, 3], clamp) : 0;
  return <div style={{ transform: `translateX(${dx}px) rotate(${dx / 4}deg)`, ...style }}>{children}</div>;
};

const Pilula = ({ children, cor = AMARELO, txt = MAGENTA, em: q = 0, y = 300, size = 60, rot = 0 }) => {
  const frame = useCurrentFrame();
  const s = mola(frame, q, { damping: 10 });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${s}) rotate(${rot}deg)` }}>
      <div style={{ ...FONT, fontSize: size, color: txt, background: cor, padding: "12px 44px", borderRadius: 60, whiteSpace: "nowrap" }}>{children}</div>
    </div>
  );
};

// ---------- ícones (todos desenhados aqui, nada de print) ----------
const Avatar = ({ size = 130, cor = AMARELO, fundo = MAGENTA }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="19" fill={cor} />
    <circle cx="20" cy="15" r="6.5" fill={fundo} />
    <path d="M7 34 C8 26 14 23 20 23 C26 23 32 26 33 34 Z" fill={fundo} />
  </svg>
);

const Xis = ({ size = 160, cor = PLAY, style = {} }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={style}>
    <circle cx="20" cy="20" r="19" fill={BRANCO} stroke={cor} strokeWidth="2.4" />
    <path d="M11 11 L29 29 M29 11 L11 29" stroke={cor} strokeWidth="5.4" strokeLinecap="round" />
  </svg>
);

const Marca = ({ size = 70, cor = VERDE }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="19" fill={cor} />
    <path d="M11 21 L18 28 L30 12" stroke={BRANCO} strokeWidth="5.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const SetaTroca = ({ size = 200, cor = AMARELO, graus = 0 }) => (
  <svg width={size} height={size * 0.62} viewBox="0 0 60 38" style={{ transform: `rotate(${graus}deg)` }}>
    <path d="M6 12 H44 M36 4 L46 12 L36 20" stroke={cor} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M54 26 H16 M24 18 L14 26 L24 34" stroke={BRANCO} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Alerta = ({ size = 220 }) => (
  <svg width={size} height={size * 0.9} viewBox="0 0 44 40">
    <path d="M22 3 L41 36 H3 Z" fill={AMARELO} stroke={BRANCO} strokeWidth="2.4" strokeLinejoin="round" />
    <rect x="20" y="14" width="4.2" height="12" rx="2" fill={MAGENTA} />
    <circle cx="22" cy="30.4" r="2.5" fill={MAGENTA} />
  </svg>
);

const Doc = ({ x, y, w = 440, h = 560, titulo, em: q = 0, children, rot = 0 }) => {
  const frame = useCurrentFrame();
  if (frame < q) return null;
  const s = mola(frame, q, { damping: 11, mass: 0.6 });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 36, background: BRANCO, boxShadow: `0 20px 50px ${ESCURO}aa`, transform: `scale(${0.4 + 0.6 * s}) rotate(${rot * s}deg)`, opacity: Math.min(1, s * 1.4), overflow: "hidden", display: "flex", flexDirection: "column" }}>
      <div style={{ ...FONT, fontSize: 38, color: BRANCO, background: MAGENTA, padding: "16px 22px", textAlign: "left" }}>{titulo}</div>
      <div style={{ padding: "18px 22px", display: "flex", flexDirection: "column", gap: 16, flex: 1 }}>{children}</div>
    </div>
  );
};

const Linha = ({ larg = "80%", cor = `${MAGENTA}26` }) => <div style={{ height: 22, borderRadius: 11, background: cor, width: larg }} />;

// ---------- cenas ----------
// C1 0 s: "Sub por sub é PROIBIDO! Está escrito! Abri as duas regras do YouTube, e o castigo não é o que o povo conta..."
// (Sub 0; PROIBIDO 1,48; Está 2,4; escrito 2,85; Abri 3,76; duas 4,32; regras 4,64; castigo 5,84; povo 7,28; conta 7,52)
const Cena1 = () => {
  const frame = useCurrentFrame();
  const proib = em(1.48, 0);
  const escr = em(2.85, 0);
  const docs = em(3.76, 0);
  const cast = em(5.84, 0);
  const conta = em(7.52, 0);
  const troca = (frame % 16) < 8;
  const mais1 = (i) => (frame >= 4 + i * 8 && frame < proib + 6 ? ((frame + i * 8) % 16 < 8 ? 1 : 0.35) : 0);
  return (
    <AbsoluteFill style={{ transform: `scale(${interpolate(frame, [0, 8], [1.15, 1], clamp)})` }}>
      <Sfx name="whoosh" atFrame={0} />
      {frame < docs - 2 ? (
        <Treme em={proib} forca={18}>
          <div style={{ position: "absolute", left: 80, top: 360, width: 400, height: 330, borderRadius: 44, background: BRANCO, boxShadow: `0 24px 60px ${ESCURO}aa`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
            <Avatar size={150} />
            <div style={{ ...FONT, fontSize: 46, color: MAGENTA }}>canal A</div>
            <div style={{ ...FONT, fontSize: 66, color: PLAY, opacity: mais1(0) }}>+1</div>
          </div>
          <div style={{ position: "absolute", left: 600, top: 360, width: 400, height: 330, borderRadius: 44, background: BRANCO, boxShadow: `0 24px 60px ${ESCURO}aa`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
            <Avatar size={150} cor={PLAY} fundo={BRANCO} />
            <div style={{ ...FONT, fontSize: 46, color: MAGENTA }}>canal B</div>
            <div style={{ ...FONT, fontSize: 66, color: PLAY, opacity: mais1(1) }}>+1</div>
          </div>
          <div style={{ position: "absolute", left: 440, top: 470, transform: `scale(${troca ? 1 : 1.12})` }}><SetaTroca size={200} /></div>
        </Treme>
      ) : null}
      {frame < proib ? (
        <Texto em={0} y={780} size={190} fundo={AMARELO} rot={-4} style={{ whiteSpace: "nowrap" }}>SUB4SUB</Texto>
      ) : null}
      <Sfx name="pop" atFrame={0} />
      <PlayDispara em={0} x={800} />
      {frame < docs - 2 ? <Carimbo em={proib} y={760} size={190} rot={-8} cor={PLAY}>PROIBIDO!</Carimbo> : null}
      <Sfx name="error" atFrame={proib} />
      <Sfx name="whoosh" atFrame={proib} />
      <Flash em={proib} cor={PLAY} forca={0.5} />
      {frame >= escr && frame < docs - 2 ? <Texto em={escr} saiEm={docs - 4} y={1100} size={130} fundo={AMARELO} rot={3}>ESTÁ ESCRITO!</Texto> : null}
      <Sfx name="pop" atFrame={escr} />
      <Flash em={escr} />
      {frame >= docs ? (
        <>
          <Doc x={70} y={400} w={450} h={560} titulo="engajamento falso" em={docs} rot={-4}>
            <Linha /><Linha larg="62%" /><Linha larg="74%" /><Linha larg="50%" />
          </Doc>
          <Doc x={560} y={400} w={450} h={560} titulo="spam" em={em(4.4, 0)} rot={4}>
            <Linha /><Linha larg="70%" /><Linha larg="58%" /><Linha larg="80%" />
          </Doc>
          <Sfx name="pop" atFrame={docs} />
          <Sfx name="pop" atFrame={em(4.4, 0)} />
          <Texto em={em(4.64, 0)} saiEm={cast - 2} y={1060} size={100} fundo={AMARELO} rot={-3}>2 regras</Texto>
        </>
      ) : null}
      {frame >= cast ? <Texto em={cast} saiEm={conta + 40} y={1060} size={150} fundo={PLAY} rot={-3} color={BRANCO}>CASTIGO?</Texto> : null}
      <Sfx name="riser" atFrame={cast} />
      <Flash em={cast} cor={PLAY} forca={0.4} />
      {frame >= conta ? [0, 1, 2].map((i) => (
        <div key={i} style={{ ...FONT, position: "absolute", left: 130 + i * 340, top: 1180 + Math.sin((frame + i * 9) / 5) * 24, fontSize: 200, color: AMARELO, textShadow: `0 8px 0 ${ESCURO}`, transform: `scale(${mola(frame, conta + i * 4, { damping: 7 })}) rotate(${(i - 1) * 8}deg)` }}>?</div>
      )) : null}
    </AbsoluteFill>
  );
};

// C2 8,52 s: "Mito: é só troca de favor. Realidade: a política de engajamento falso proíbe prometer se inscrever no canal de
// outro em troca de inscrições no seu!" (Mito 8,52; é 9,28; favor 10,28; Realidade 10,96; política 12,16; engajamento 12,75;
// proíbe 13,92; prometer 14,48; inscrever 15,04; outro 16,0; troca 16,64; inscrições 17,07; seu 17,76)
const C2 = 8.52;
const Cena2 = () => {
  const frame = useCurrentFrame();
  const real = em(10.96, C2);
  const poli = em(12.16, C2);
  const prom = em(14.48, C2);
  const troc = em(16.64, C2);
  const seu = em(17.76, C2);
  return (
    <AbsoluteFill>
      {frame < real - 2 ? (
        <>
          <Pilula em={0} y={300} cor={PLAY} txt={BRANCO} size={110} rot={-3}>MITO</Pilula>
          <Sfx name="pop" atFrame={0} />
          <div style={{ position: "absolute", left: 90, right: 90, top: 560, borderRadius: 56, background: BRANCO, padding: "40px 40px", boxShadow: `0 24px 60px ${ESCURO}aa`, transform: `scale(${mola(frame, 4, { damping: 10 })})` }}>
            <div style={{ ...FONT, fontSize: 40, color: CINZA, textAlign: "left" }}>o que o povo diz</div>
            <div style={{ ...FONT, fontSize: 84, color: MAGENTA, marginTop: 10 }}>"é só troca de favor"</div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 940, display: "flex", justifyContent: "center", gap: 60, alignItems: "center", opacity: mola(frame, em(9.7, C2)) }}>
            <Avatar size={170} /><SetaTroca size={220} graus={Math.sin(frame / 4) * 6} /><Avatar size={170} cor={PLAY} fundo={BRANCO} />
          </div>
          <Sfx name="ding" atFrame={em(9.7, C2)} />
        </>
      ) : (
        <>
          <Pilula em={real} y={290} size={96} rot={3}>REALIDADE</Pilula>
          <Sfx name="ding" atFrame={real} />
          <Flash em={real} />
          <Doc x={90} y={470} w={900} h={760} titulo="política contra engajamento falso" em={poli - 6} rot={-2}>
            <Linha larg="86%" /><Linha larg="64%" />
            {frame >= prom ? (
              <div style={{ borderRadius: 30, background: AMARELO, padding: "22px 22px", transform: `scale(${mola(frame, prom, { damping: 9 })})`, display: "flex", alignItems: "center", gap: 18 }}>
                <Avatar size={96} fundo={AMARELO} cor={MAGENTA} />
                <SetaTroca size={130} cor={MAGENTA} />
                <Avatar size={96} cor={PLAY} fundo={AMARELO} />
                <div style={{ ...FONT, fontSize: 48, color: MAGENTA, textAlign: "left", flex: 1 }}>prometer se inscrever em troca de inscrições</div>
              </div>
            ) : null}
            <Linha larg="72%" /><Linha larg="54%" />
          </Doc>
          <Sfx name="pop" atFrame={poli - 6} />
          <Sfx name="pop" atFrame={prom} />
          <Texto em={troc} saiEm={seu - 2} y={1290} size={64} fundo={AMARELO} rot={-2}>sub4sub</Texto>
          <Carimbo em={seu} y={1210} size={130} rot={-7}>PROIBIDO</Carimbo>
          <Sfx name="error" atFrame={seu} />
          <Flash em={seu} cor={PLAY} forca={0.45} />
        </>
      )}
    </AbsoluteFill>
  );
};

// C3 18,4 s: "A de spam repete! Cita esquemas coordenados de trocar inscrições. Inscrito não é figurinha de álbum!"
// (spam 18,64; repete 19,0; esquemas 20,24; coordenados 20,72; trocar 21,6; inscrições 22,0; Inscrito 22,96; figurinha 24,24; álbum 24,92)
const C3 = 18.4;
const Cena3 = () => {
  const frame = useCurrentFrame();
  const rep = em(19.0, C3);
  const coord = em(20.72, C3);
  const trocar = em(21.6, C3);
  const insc = em(22.96, C3);
  const fig = em(24.24, C3);
  const alb = em(24.92, C3);
  const nos = [[220, 640], [520, 560], [820, 650], [380, 860], [700, 900]];
  const arestas = [[0, 1], [1, 2], [0, 3], [1, 4], [3, 4], [2, 4]];
  return (
    <AbsoluteFill>
      {frame < insc - 2 ? (
        <>
          <Pilula em={0} y={290} size={70}>política contra spam</Pilula>
          <Sfx name="pop" atFrame={0} />
          <Doc x={110} y={420} w={860} h={330} titulo="manipulação do engajamento" em={4} rot={2}>
            <Linha larg="84%" />
            {frame >= rep ? <div style={{ ...FONT, fontSize: 50, color: MAGENTA, background: AMARELO, borderRadius: 24, padding: "14px 22px", textAlign: "left", transform: `scale(${mola(frame, rep, { damping: 9 })})` }}>mesma resposta!</div> : null}
          </Doc>
          {frame >= coord ? (
            <svg width={1080} height={560} viewBox="0 0 1080 560" style={{ position: "absolute", left: 0, top: 760 }}>
              {arestas.map(([a, b], i) => {
                const k = interpolate(frame, [coord + i * 3, coord + i * 3 + 10], [0, 1], clamp);
                const [x1, y1] = nos[a]; const [x2, y2] = nos[b];
                return <line key={i} x1={x1} y1={y1 - 380} x2={x1 + (x2 - x1) * k} y2={y1 - 380 + (y2 - y1) * k} stroke={AMARELO} strokeWidth="9" strokeLinecap="round" />;
              })}
              {nos.map(([x, y], i) => (
                <g key={i} transform={`translate(${x} ${y - 380}) scale(${mola(frame, coord + i * 3, { damping: 8 })})`}>
                  <circle r="62" fill={BRANCO} stroke={AMARELO} strokeWidth="8" />
                  <circle r="20" cy="-12" fill={i % 2 ? PLAY : MAGENTA} />
                  <path d="M-32 36 C-28 14 -14 10 0 10 C14 10 28 14 32 36 Z" fill={i % 2 ? PLAY : MAGENTA} />
                </g>
              ))}
            </svg>
          ) : null}
          <Sfx name="riser" atFrame={coord} />
          <Texto em={trocar} y={1330} size={74} fundo={PLAY} rot={-2} color={BRANCO}>trocar inscrições</Texto>
          <Sfx name="error" atFrame={trocar} />
        </>
      ) : (
        <>
          <Pilula em={0} y={290} size={68}>inscrito é gente de verdade</Pilula>
          <Sfx name="pop" atFrame={0} />
          <div style={{ position: "absolute", left: 100, top: 440, width: 880, height: 700, borderRadius: 50, background: BRANCO, boxShadow: `0 24px 60px ${ESCURO}aa`, padding: 30, boxSizing: "border-box", transform: `scale(${mola(frame, 2, { damping: 10 })}) rotate(-2deg)`, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 22 }}>
            <div style={{ ...FONT, gridColumn: "1 / 4", fontSize: 40, color: CINZA, textAlign: "left" }}>álbum</div>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} style={{ borderRadius: 26, background: i === 4 ? `${AMARELO}` : `${MAGENTA}14`, display: "flex", alignItems: "center", justifyContent: "center", border: i === 4 ? `6px solid ${PLAY}` : `4px dashed ${MAGENTA}44`, transform: i === 4 && frame >= fig ? `rotate(${Math.sin(frame * 1.4) * 8}deg)` : "none" }}>
                {i !== 5 ? <Avatar size={118} cor={i === 4 ? MAGENTA : PLAY} fundo={i === 4 ? AMARELO : BRANCO} /> : null}
              </div>
            ))}
          </div>
          <Texto em={fig} y={1190} size={96} fundo={AMARELO} rot={-3} style={{ whiteSpace: "nowrap" }}>figurinha de álbum</Texto>
          <Sfx name="pop" atFrame={fig} />
          {frame >= alb ? <div style={{ position: "absolute", left: 640, top: 760, transform: `scale(${mola(frame, alb, { damping: 6, mass: 0.5 })})` }}><Xis size={300} /></div> : null}
          <Sfx name="error" atFrame={alb} />
          <Flash em={alb} cor={PLAY} forca={0.4} />
        </>
      )}
    </AbsoluteFill>
  );
};

// C4 25,68 s: "Outro mito: fez uma vez, o canal cai. Na primeira violação, é provável só um alerta, sem penalidade! Fazendo o
// treinamento, o alerta expira em 90 dias." (Outro 25,68; mito 26,0; fez 26,72; cai 28,08; Na 28,8; primeira 29,0; violação 29,28;
// provável 30,2; alerta 31,16; sem 31,68; penalidade 31,84; Fazendo 32,96; treinamento 33,39; alerta 34,24; 90 35,0; dias 35,52)
const C4 = 25.68;
const Cena4 = () => {
  const frame = useCurrentFrame();
  const cai = em(28.08, C4);
  const prim = em(28.8, C4);
  const alerta = em(30.2, C4);
  const pen = em(31.68, C4);
  const trein = em(32.96, C4);
  const ok = em(33.6, C4);
  const d90 = em(35.0, C4);
  const queda = interpolate(frame, [cai, cai + 12], [0, 1], clamp) * (frame < prim ? 1 : 0);
  return (
    <AbsoluteFill>
      {frame < prim - 2 ? (
        <>
          <Pilula em={0} y={300} cor={PLAY} txt={BRANCO} size={96} rot={-3}>OUTRO MITO</Pilula>
          <Sfx name="pop" atFrame={0} />
          <div style={{ position: "absolute", left: 90, right: 90, top: 520, borderRadius: 56, background: BRANCO, padding: "34px 40px", boxShadow: `0 24px 60px ${ESCURO}aa`, transform: `scale(${mola(frame, em(26.72, C4), { damping: 10 })})` }}>
            <div style={{ ...FONT, fontSize: 80, color: MAGENTA }}>"fez uma vez, o canal cai"</div>
          </div>
          <Sfx name="pop" atFrame={em(26.72, C4)} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 880 + queda * 380, display: "flex", justifyContent: "center", transform: `rotate(${queda * 24}deg)` }}>
            <Forma largura={620}><div style={{ ...FONT, fontSize: 76, color: MAGENTA }}>seu canal</div></Forma>
          </div>
          <Sfx name="error" atFrame={cai} />
          <Flash em={cai} cor={PLAY} forca={0.4} />
        </>
      ) : frame < trein - 2 ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 280, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, prim, { damping: 8 })})` }}>
            <Forma largura={440}><div style={{ ...FONT, fontSize: 56, color: MAGENTA }}>seu canal</div></Forma>
          </div>
          <Sfx name="ding" atFrame={prim} />
          <Flash em={prim} />
          <Texto em={prim + 2} y={780} size={130} fundo={AMARELO} rot={-3} style={{ whiteSpace: "nowrap" }}>1ª violação</Texto>
          {frame >= alerta ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 960, display: "flex", justifyContent: "center", alignItems: "center", gap: 30, transform: `scale(${mola(frame, alerta, { damping: 8 })})` }}>
              <Alerta size={230} />
              <div style={{ ...FONT, fontSize: 84, color: BRANCO, textShadow: `0 6px 0 ${ESCURO}` }}>só um alerta</div>
            </div>
          ) : null}
          <Sfx name="pop" atFrame={alerta} />
          {frame >= pen ? (
            <div style={{ position: "absolute", left: 160, right: 160, top: 1230, borderRadius: 44, background: BRANCO, padding: "14px 36px", display: "flex", alignItems: "center", justifyContent: "space-between", boxShadow: `0 20px 50px ${ESCURO}aa`, transform: `scale(${mola(frame, pen, { damping: 9 })})` }}>
              <div style={{ ...FONT, fontSize: 52, color: MAGENTA }}>penalidade</div>
              <div style={{ ...FONT, fontSize: 120, color: PLAY }}>0</div>
            </div>
          ) : null}
          <Sfx name="ding" atFrame={pen} />
          <Flash em={pen} cor={VERDE} forca={0.25} />
        </>
      ) : (
        <>
          <Pilula em={0} y={290} size={70}>o alerta some</Pilula>
          <div style={{ position: "absolute", left: 110, right: 110, top: 440, borderRadius: 44, background: BRANCO, padding: "30px 36px", boxShadow: `0 24px 60px ${ESCURO}aa`, transform: `scale(${mola(frame, trein, { damping: 10 })})`, display: "flex", alignItems: "center", gap: 28 }}>
            <div style={{ width: 90, height: 90, borderRadius: 24, border: `8px solid ${MAGENTA}`, background: frame >= ok ? VERDE : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              {frame >= ok ? <svg width={60} height={60} viewBox="0 0 40 40"><path d="M7 21 L16 30 L33 10" stroke={BRANCO} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg> : null}
            </div>
            <div style={{ ...FONT, fontSize: 70, color: MAGENTA }}>treinamento</div>
          </div>
          <Sfx name="pop" atFrame={trein} />
          <Sfx name="ding" atFrame={ok} />
          <Flash em={ok} cor={VERDE} forca={0.25} />
          {frame >= em(34.24, C4) ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", opacity: interpolate(frame, [d90 + 4, d90 + 28], [1, 0.25], clamp), transform: `scale(${mola(frame, em(34.24, C4), { damping: 8 })})` }}>
              <Alerta size={240} />
            </div>
          ) : null}
          {frame >= d90 ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 1040, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, d90, { damping: 8 })})` }}>
              <div style={{ borderRadius: 40, background: AMARELO, padding: "10px 60px", textAlign: "center", boxShadow: `0 16px 0 ${ESCURO}` }}>
                <div style={{ ...FONT, fontSize: 190, color: MAGENTA }}>{Math.round(interpolate(frame, [d90, d90 + 18], [0, 90], clamp))}</div>
                <div style={{ ...FONT, fontSize: 64, color: MAGENTA }}>dias</div>
              </div>
            </div>
          ) : null}
          <Sfx name="coin" atFrame={d90 + 18} />
        </>
      )}
    </AbsoluteFill>
  );
};

// C5 36,16 s: "Mas repetiu? Três advertências em 90 dias, e o canal PODE ser encerrado." (Mas 36,16; repetiu 36,4; Três 37,36;
// advertências 37,68; em 38,4; 90 38,6; dias 39,12; canal 39,68; PODE 40,16; encerrado 40,72)
const C5 = 36.16;
const Cena5 = () => {
  const frame = useCurrentFrame();
  const rep = em(36.4, C5);
  const tres = em(37.36, C5);
  const dias = em(38.6, C5);
  const pode = em(40.16, C5);
  const enc = em(40.72, C5);
  const qs = [tres, em(37.84, C5), em(38.3, C5)];
  return (
    <AbsoluteFill>
      <Texto em={0} y={330} size={150} fundo={PLAY} rot={-3} color={BRANCO} style={{ whiteSpace: "nowrap" }}>MAS...</Texto>
      <Sfx name="riser" atFrame={0} />
      <Flash em={rep} cor={PLAY} forca={0.35} />
      {frame >= rep && frame < tres ? <div style={{ ...FONT, position: "absolute", left: 0, right: 0, top: 560, fontSize: 260, color: AMARELO, textShadow: `0 10px 0 ${ESCURO}`, transform: `scale(${mola(frame, rep, { damping: 7 })})` }}>repetiu?</div> : null}
      <Sfx name="pop" atFrame={rep} />
      {frame >= tres ? (
        <>
          <div style={{ position: "absolute", left: 60, right: 60, top: 330, display: "flex", justifyContent: "space-between" }}>
            {qs.map((q, i) => (
              <div key={i} style={{ width: 300, height: 290, borderRadius: 40, background: BRANCO, boxShadow: `0 16px 40px ${ESCURO}aa`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${mola(frame, q, { damping: 8, mass: 0.5 })}) rotate(${(i - 1) * 3}deg)`, border: `10px solid ${frame >= enc ? PLAY : "transparent"}`, boxSizing: "border-box" }}>
                <Alerta size={140} />
                <div style={{ ...FONT, fontSize: 44, color: MAGENTA }}>advertência {i + 1}</div>
              </div>
            ))}
          </div>
          {qs.map((q, i) => <Sfx key={i} name="pop" atFrame={q} />)}
          <div style={{ position: "absolute", left: 90, right: 90, top: 700, height: 96, borderRadius: 48, background: `${ESCURO}`, border: `6px solid ${BRANCO}`, overflow: "hidden", opacity: mola(frame, em(38.4, C5)) }}>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${interpolate(frame, [em(38.5, C5), em(39.4, C5)], [0, 100], clamp)}%`, background: AMARELO }} />
            <div style={{ ...FONT, position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 54, color: BRANCO, textShadow: `0 4px 0 ${ESCURO}` }}>90 dias</div>
          </div>
          <Sfx name="ding" atFrame={dias} />
          {frame < enc ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 860, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, em(39.68, C5), { damping: 9 })})` }}>
              <Treme em={pode} forca={14}><Play size={300} /></Treme>
            </div>
          ) : (
            <div style={{ position: "absolute", left: 0, right: 0, top: 860, display: "flex", justifyContent: "center", filter: "grayscale(1)", opacity: 0.8, transform: `rotate(${interpolate(frame, [enc, enc + 10], [0, -10], clamp)}deg)` }}>
              <Play size={300} />
            </div>
          )}
          <Texto em={pode} y={1220} size={160} fundo={AMARELO} rot={-3} style={{ whiteSpace: "nowrap" }}>PODE!</Texto>
          <Sfx name="riser" atFrame={pode} />
          <Flash em={pode} cor={PLAY} forca={0.4} />
          {frame >= enc ? <div style={{ position: "absolute", left: 0, right: 0, top: 880, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, enc, { damping: 6, mass: 0.5 })})` }}><Xis size={260} /></div> : null}
          <Sfx name="error" atFrame={enc} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// C6 41,68 s: "O que pode? Pedir pra pessoa se inscrever, curtir, comentar e compartilhar! Isso a regra libera!"
// (pode 41,92; Pedir 42,64; inscrever 43,6; curtir 44,36; comentar 44,96; compartilhar 45,76; Isso 46,8; regra 47,44; libera 47,68)
const C6 = 41.68;
const Polegar = () => (
  <svg width={130} height={130} viewBox="0 0 40 40"><path d="M6 18 H13 V35 H6 Z M16 18 L22 4 C26 4 27 8 26 12 L25 16 H34 C36 16 37 18 36.6 20 L34 32 C33.6 34 32 35 30 35 H16 Z" fill={MAGENTA} /></svg>
);
const Balao = () => (
  <svg width={130} height={130} viewBox="0 0 40 40"><path d="M5 8 H35 V28 H19 L10 36 V28 H5 Z" fill={MAGENTA} /><circle cx="14" cy="18" r="2.4" fill={BRANCO} /><circle cx="20" cy="18" r="2.4" fill={BRANCO} /><circle cx="26" cy="18" r="2.4" fill={BRANCO} /></svg>
);
const Aviao = ({ size = 130, cor = MAGENTA }) => (
  <svg width={size} height={size} viewBox="0 0 40 40"><path d="M3 18 L37 4 L28 36 L20 24 Z" fill={cor} stroke={cor} strokeWidth="1.6" strokeLinejoin="round" /><path d="M20 24 L37 4" stroke={BRANCO} strokeWidth="2" /></svg>
);
const Inscrever = () => (
  <svg width={130} height={130} viewBox="0 0 40 40"><circle cx="16" cy="13" r="7" fill={MAGENTA} /><path d="M3 35 C4 26 10 22 16 22 C22 22 28 26 29 35 Z" fill={MAGENTA} /><path d="M32 8 V22 M25 15 H39" stroke={PLAY} strokeWidth="4.4" strokeLinecap="round" /></svg>
);
const Cena6 = () => {
  const frame = useCurrentFrame();
  const itens = [
    { t: "inscrever", ic: <Inscrever />, q: em(43.6, C6), x: 70, y: 430 },
    { t: "curtir", ic: <Polegar />, q: em(44.36, C6), x: 560, y: 430 },
    { t: "comentar", ic: <Balao />, q: em(44.96, C6), x: 70, y: 780 },
    { t: "compartilhar", ic: <Aviao />, q: em(45.76, C6), x: 560, y: 780 },
  ];
  const lib = em(46.8, C6);
  return (
    <AbsoluteFill>
      <Pilula em={0} y={290} size={96} rot={-2}>O QUE PODE?</Pilula>
      <Sfx name="pop" atFrame={0} />
      {itens.map((it, i) => {
        const s = mola(frame, it.q - 8, { damping: 10, mass: 0.6 });
        const marcado = frame >= it.q;
        return (
          <div key={i} style={{ position: "absolute", left: it.x, top: it.y, width: 450, height: 300, borderRadius: 44, background: BRANCO, boxShadow: `0 16px 40px ${ESCURO}aa`, transform: `scale(${0.4 + 0.6 * s}) rotate(${(1 - s) * -8}deg)`, opacity: Math.min(1, s * 1.4), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, border: `10px solid ${marcado ? VERDE : "transparent"}`, boxSizing: "border-box" }}>
            {it.ic}
            <div style={{ ...FONT, fontSize: 52, color: MAGENTA }}>{it.t}</div>
            {marcado ? <div style={{ position: "absolute", right: -18, top: -26, transform: `scale(${mola(frame, it.q, { damping: 7, mass: 0.5 })})` }}><Marca size={84} /></div> : null}
            <Sfx name="pop" atFrame={it.q - 8} />
            <Sfx name="ding" atFrame={it.q} />
          </div>
        );
      })}
      <Carimbo em={lib} y={1190} size={130} rot={-6} cor={VERDE} txt={ESCURO}>LIBERADO</Carimbo>
      <Sfx name="coin" atFrame={lib} />
      <Flash em={lib} cor={VERDE} forca={0.3} />
      <PlayDispara em={lib} x={820} />
    </AbsoluteFill>
  );
};

// C7 48,64 s: "Manda esse Short pra quem vive pedindo sub por sub!" (Manda 48,64; Short 49,04; quem 49,56; pedindo 50,16; sub 50,64)
const C7 = 48.64;
const Cena7 = () => {
  const frame = useCurrentFrame();
  const quem = em(49.56, C7);
  const ped = em(50.16, C7);
  const voo = interpolate(frame, [4, quem + 8], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, 0)})` }}>
        <Logo largura={520} />
      </div>
      <div style={{ position: "absolute", left: interpolate(voo, [0, 1], [60, 250]), top: interpolate(voo, [0, 1], [1150, 930]) - Math.sin(voo * Math.PI) * 120, transform: `rotate(${interpolate(voo, [0, 1], [-10, -24])}deg)`, opacity: frame < quem + 12 ? 1 : 0 }}>
        <Aviao size={170} cor={AMARELO} />
      </div>
      {frame >= quem ? (
        <div style={{ position: "absolute", left: 420, top: 820, transform: `scale(${mola(frame, quem, { damping: 8 })})` }}>
          <div style={{ width: 240, height: 240, borderRadius: 120, background: AMARELO, position: "relative", boxShadow: `0 16px 0 ${ESCURO}` }}>
            <div style={{ position: "absolute", left: 56, top: 84, width: 34, height: 34, borderRadius: 30, background: BRANCO, border: `6px solid ${MAGENTA}`, boxSizing: "border-box" }} />
            <div style={{ position: "absolute", right: 56, top: 84, width: 34, height: 34, borderRadius: 30, background: BRANCO, border: `6px solid ${MAGENTA}`, boxSizing: "border-box" }} />
            <div style={{ position: "absolute", left: 80, top: 160, width: 80, height: 18, borderRadius: 30, background: MAGENTA, transform: `rotate(${frame >= ped ? 8 : 0}deg)` }} />
          </div>
        </div>
      ) : null}
      <Sfx name="pop" atFrame={quem} />
      <Texto em={quem + 6} y={1090} size={84} fundo={AMARELO} rot={-3}>manda pra quem...</Texto>
      {frame >= ped ? (
        <Treme em={ped} forca={14} style={{ position: "absolute", left: 130, top: 1250, width: 820 }}>
          <div style={{ borderRadius: 40, background: BRANCO, padding: "20px 28px", boxShadow: `0 16px 40px ${ESCURO}aa`, transform: `scale(${mola(frame, ped, { damping: 8 })})` }}>
            <div style={{ ...FONT, fontSize: 52, color: MAGENTA }}>"me inscreve que eu te inscrevo!"</div>
          </div>
        </Treme>
      ) : null}
      <Sfx name="ding" atFrame={ped} />
    </AbsoluteFill>
  );
};

const CENAS = [[0, Cena1], [C2, Cena2], [C3, Cena3], [C4, Cena4], [C5, Cena5], [C6, Cena6], [C7, Cena7]];

export const ShortSubPorSub = ({ words = [] }) => {
  const { durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill>
      <FundoAY>
        {CENAS.map(([ini, C], i) => {
          const from = F(ini);
          const ate = i + 1 < CENAS.length ? F(CENAS[i + 1][0]) : durationInFrames;
          return (
            <Sequence key={i} from={from} durationInFrames={ate - from}>
              {i === 0 ? <C /> : <CenaInterna><C /></CenaInterna>}
            </Sequence>
          );
        })}
        <Sequence from={F(5)} durationInFrames={F(C7) - F(5)}>
          <Logo largura={200} coracao={false} style={{ position: "absolute", left: 440, top: 60 }} />
        </Sequence>
        <LegendaCurta palavras={words} y={1500} />
      </FundoAY>
      <Audio src={f("audio/narracao.mp3")} />
      <Audio src={staticFile(MUSICA)} loop volume={MUSIC_VOLUME} />
    </AbsoluteFill>
  );
};

// Capa (still 1080x1920, zona segura y 285–1635): a palavra de tensão e a troca de inscritos riscada.
export const CapaSubPorSub = () => (
  <FundoAY>
    <Logo largura={300} coracao={false} style={{ position: "absolute", left: 390, top: 300 }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", alignItems: "center", gap: 30 }}>
      <Avatar size={250} />
      <div style={{ width: 330, height: 330 }} />
      <Avatar size={250} cor={PLAY} fundo={BRANCO} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center" }}>
      <Xis size={330} />
    </div>
    <Texto em={-30} y={1080} size={160} fundo={PLAY} rot={-4} color={BRANCO} style={{ whiteSpace: "nowrap" }}>PROIBIDO?!</Texto>
  </FundoAY>
);
