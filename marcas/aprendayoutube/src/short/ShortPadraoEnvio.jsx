// Short "5 passos pra não digitar a mesma tag em todo vídeo" (Aprenda YouTube, 02/12/2026 17:00). Estrutura: receita enxuta
// (cinco passos corridos) que termina na pegadinha do celular. Fonte: support.google.com/youtube/answer/2660027 (Padrões de envio:
// só valem para envios pelo navegador em youtube.com/upload; celular e editor de vídeo não aplicam). Mídia real: prints (Playwright)
// da Central de Ajuda + clipes verticais mudos do Pexels. Sem mascote, sem IA.
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CenaInterna, FundoAY, LegendaCurta, Logo, Play, Sfx, Texto } from "../components/identidade";
import { AMARELO, BRANCO, FONT, MAGENTA, MUSIC_VOLUME, PLAY, colors } from "../theme";

export const PEN_FPS = 30;
const FPS = PEN_FPS;
const TAIL = 1.6;
const SLUG = "yt-short-2026-12-02-1700-padrao-de-envio";
const f = (p) => staticFile(`aprendayoutube/episodes/shorts-reels-tiktok/${SLUG}/${p}`);
const MUSICA = "aprendayoutube/music/Coding_at_Night.mp3";
const F = (s) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ESCURO = colors.fundoEscuro;
const VERDE = colors.verde;
const em = (t, ini) => F(t) - F(ini);
const mola = (frame, q, cfg = { damping: 11, mass: 0.6 }) => (frame < q ? 0 : spring({ frame: frame - q, fps: FPS, config: cfg }));

export const calculatePadraoEnvioMetadata = async () => {
  const wj = await fetch(f("audio/words.json")).then((r) => r.json());
  const words = wj.words.map((w) => ({ w: w.w, start: w.s, end: w.e }));
  const end = words[words.length - 1].end;
  return { durationInFrames: Math.ceil((end + TAIL) * FPS), props: { words, endSec: end + TAIL } };
};

// ---------- peças ----------
const Flash = ({ em: q, cor = AMARELO, forca = 0.55 }) => {
  const frame = useCurrentFrame();
  if (frame < q || frame > q + 8) return null;
  return <AbsoluteFill style={{ background: cor, opacity: interpolate(frame, [q, q + 6], [forca, 0], clamp) }} />;
};

const Treme = ({ em: q, forca = 12, children, style = {} }) => {
  const frame = useCurrentFrame();
  const dx = frame >= q ? Math.sin(frame * 2.3) * interpolate(frame, [q, q + 20], [forca, 3], clamp) : 0;
  return <div style={{ transform: `translateX(${dx}px) rotate(${dx / 4}deg)`, ...style }}>{children}</div>;
};

const PlayDispara = ({ em: q, x = 445, de = 1500 }) => {
  const frame = useCurrentFrame();
  const t = frame - q;
  if (t < 0 || t > 40) return null;
  const y = interpolate(t, [0, 40], [de, -300], { easing: (v) => v * v });
  return <Play size={190} style={{ position: "absolute", left: x, top: y, transform: `rotate(${t * 9}deg)` }} />;
};

const Pilula = ({ children, cor = AMARELO, txt = MAGENTA, em: q = 0, y = 300, size = 60, rot = 0, saiEm }) => {
  const frame = useCurrentFrame();
  if (saiEm != null && frame > saiEm) return null;
  const s = mola(frame, q, { damping: 10 });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${s}) rotate(${rot}deg)` }}>
      <div style={{ ...FONT, fontSize: size, color: txt, background: cor, padding: "12px 44px", borderRadius: 60, whiteSpace: "nowrap" }}>{children}</div>
    </div>
  );
};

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

// Print real (PNG do Playwright) num cartão branco, com entrada em mola e zoom lento (Ken Burns).
const Print = ({ src, em: q = 0, saiEm, x = 70, y = 380, w = 940, rot = 0, zoom = 0.07, borda = AMARELO }) => {
  const frame = useCurrentFrame();
  if (frame < q || (saiEm != null && frame > saiEm)) return null;
  const s = mola(frame, q, { damping: 12, mass: 0.7 });
  const sai = saiEm != null ? interpolate(frame, [saiEm - 6, saiEm], [1, 0], clamp) : 1;
  const z = 1 + zoom * interpolate(frame - q, [0, 90], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `translateY(${(1 - s) * 500}px) scale(${(0.7 + 0.3 * s) * sai}) rotate(${rot * s}deg)`, opacity: Math.min(1, s * 1.5) * sai, borderRadius: 30, overflow: "hidden", border: `10px solid ${borda}`, background: BRANCO, boxShadow: `0 24px 60px ${ESCURO}cc` }}>
      <Img src={f(`prints/${src}`)} style={{ width: "100%", display: "block", transform: `scale(${z})`, transformOrigin: "50% 40%" }} />
    </div>
  );
};

// Clipe vertical do Pexels (mudo) num quadro arredondado.
const Clipe = ({ src, em: q = 0, saiEm, x = 90, y = 960, w = 900, h = 480, de = 0, rot = 0, redondo = false }) => {
  const frame = useCurrentFrame();
  if (frame < q || (saiEm != null && frame > saiEm)) return null;
  const s = mola(frame, q, { damping: 12, mass: 0.7 });
  const sai = saiEm != null ? interpolate(frame, [saiEm - 6, saiEm], [1, 0], clamp) : 1;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: redondo ? w / 2 : 40, overflow: "hidden", border: `10px solid ${BRANCO}`, boxSizing: "border-box", transform: `scale(${(0.6 + 0.4 * s) * sai}) rotate(${rot * s}deg)`, opacity: Math.min(1, s * 1.5) * sai, boxShadow: `0 20px 50px ${ESCURO}cc`, background: ESCURO }}>
      <OffthreadVideo src={f(`clipes/${src}`)} muted startFrom={de} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </div>
  );
};

const Chip = ({ children, em: q = 0, x, y, cor = BRANCO, txt = MAGENTA, size = 46, rot = 0, borda, estrela = false, w }) => {
  const frame = useCurrentFrame();
  if (frame < q) return null;
  const s = mola(frame, q, { damping: 9, mass: 0.5 });
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, transform: `scale(${s}) rotate(${rot}deg)` }}>
      <div style={{ ...FONT, fontSize: size, color: txt, background: cor, padding: "8px 26px", borderRadius: 40, border: borda ? `6px solid ${borda}` : "none", whiteSpace: "nowrap", display: "inline-block", boxShadow: `0 8px 0 ${ESCURO}88` }}>
        {children}{estrela ? <span style={{ color: PLAY }}>*</span> : null}
      </div>
    </div>
  );
};

const Marca = ({ size = 70, cor = VERDE }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="19" fill={cor} />
    <path d="M11 21 L18 28 L30 12" stroke={BRANCO} strokeWidth="5.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Xis = ({ size = 110, cor = PLAY }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="19" fill={BRANCO} stroke={cor} strokeWidth="2.4" />
    <path d="M11 11 L29 29 M29 11 L11 29" stroke={cor} strokeWidth="5.4" strokeLinecap="round" />
  </svg>
);

const Seta = ({ size = 70, graus = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ transform: `rotate(${graus}deg)` }}>
    <path d="M8 20 H30 M22 10 L32 20 L22 30" stroke={AMARELO} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Interruptor (ligado/desligado) para as opções do Studio.
const Interruptor = ({ ligado, size = 120 }) => (
  <div style={{ width: size, height: size * 0.56, borderRadius: size, background: ligado ? VERDE : "#9a8a93", position: "relative", flexShrink: 0, transition: "none" }}>
    <div style={{ position: "absolute", top: size * 0.05, left: ligado ? size - size * 0.51 : size * 0.05, width: size * 0.46, height: size * 0.46, borderRadius: size, background: BRANCO }} />
  </div>
);

const Opcao = ({ rotulo, ligado, em: q, y, marcaEm }) => {
  const frame = useCurrentFrame();
  if (frame < q) return null;
  const s = mola(frame, q, { damping: 11, mass: 0.6 });
  const on = marcaEm != null ? (ligado ? frame >= marcaEm : frame < marcaEm) : ligado;
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: y, height: 150, borderRadius: 40, background: BRANCO, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 40px", transform: `translateX(${(1 - s) * -800}px)`, boxShadow: `0 14px 36px ${ESCURO}aa` }}>
      <div style={{ ...FONT, fontSize: 48, color: MAGENTA, textAlign: "left" }}>{rotulo}</div>
      <Interruptor ligado={on} />
    </div>
  );
};

// ---------- peças próprias deste Short ----------
// Cartão de passo (número em círculo + rótulo) que entra da esquerda.
const Passo = ({ n, rotulo, em: q, y, cor = BRANCO, extra }) => {
  const frame = useCurrentFrame();
  if (frame < q) return null;
  const s = mola(frame, q, { damping: 11, mass: 0.6 });
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: y, height: 150, borderRadius: 40, background: cor, display: "flex", alignItems: "center", gap: 32, padding: "0 34px", transform: `translateX(${(1 - s) * -900}px)`, boxShadow: `0 14px 36px ${ESCURO}aa` }}>
      <div style={{ ...FONT, fontSize: 80, color: BRANCO, background: PLAY, width: 104, height: 104, borderRadius: 52, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{n}</div>
      <div style={{ ...FONT, fontSize: 56, color: MAGENTA, whiteSpace: "nowrap" }}>{rotulo}</div>
      {extra}
    </div>
  );
};

const Engrenagem = ({ size = 80, cor = MAGENTA, giro = 0 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{ transform: `rotate(${giro}deg)` }}>
    <circle cx="20" cy="20" r="6" fill="none" stroke={cor} strokeWidth="4" />
    {Array.from({ length: 8 }, (_, i) => <rect key={i} x="18" y="2" width="4" height="8" rx="1.5" fill={cor} transform={`rotate(${i * 45} 20 20)`} />)}
    <circle cx="20" cy="20" r="12" fill="none" stroke={cor} strokeWidth="4" />
  </svg>
);

// Barra de endereço de navegador estilizada.
const BarraNav = ({ em: q, y, texto = "youtube.com/upload", ok = true, saiEm }) => {
  const frame = useCurrentFrame();
  if (frame < q || (saiEm != null && frame > saiEm)) return null;
  const s = mola(frame, q, { damping: 11, mass: 0.6 });
  const n = Math.min(texto.length, Math.floor((frame - q) / 1.4));
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: y, height: 130, borderRadius: 65, background: BRANCO, display: "flex", alignItems: "center", gap: 24, padding: "0 40px", transform: `scale(${s})`, boxShadow: `0 14px 36px ${ESCURO}aa` }}>
      <div style={{ width: 28, height: 28, borderRadius: 14, background: "#cfc0c8" }} />
      <div style={{ ...FONT, fontSize: 54, color: "#3b2a34", flex: 1, textAlign: "left", whiteSpace: "nowrap" }}>{texto.slice(0, n)}<span style={{ opacity: (frame % 14) < 8 ? 1 : 0, color: PLAY }}>|</span></div>
      {ok ? <Marca size={80} /> : <Xis size={80} />}
    </div>
  );
};

const Celular = ({ size = 1, cor = BRANCO }) => (
  <div style={{ width: 150 * size, height: 270 * size, borderRadius: 34 * size, border: `${9 * size}px solid ${cor}`, background: ESCURO, position: "relative", boxSizing: "border-box" }}>
    <div style={{ position: "absolute", left: "34%", right: "34%", top: 14 * size, height: 8 * size, borderRadius: 8, background: cor }} />
  </div>
);

// Campo de formulário que se preenche sozinho (barra cresce).
const Campo = ({ rotulo, em: q, y, w = 0.8 }) => {
  const frame = useCurrentFrame();
  if (frame < q) return null;
  const s = mola(frame, q, { damping: 12, mass: 0.5 });
  const cresce = interpolate(frame - q, [4, 22], [0, w], clamp);
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: y, height: 130, borderRadius: 30, background: BRANCO, transform: `scale(${s})`, boxShadow: `0 12px 30px ${ESCURO}aa`, display: "flex", alignItems: "center", padding: "0 34px", gap: 26 }}>
      <div style={{ ...FONT, fontSize: 42, color: PLAY, width: 270, textAlign: "left" }}>{rotulo}</div>
      <div style={{ height: 34, width: `${cresce * 100}%`, maxWidth: 560, borderRadius: 17, background: AMARELO }} />
    </div>
  );
};

// ---------- cenas (tempos em segundos do áudio já com atempo 1,04) ----------
// C1 0 s: "Pare de digitar a mesma tag toda vez! O YouTube salva isso por você, em cinco passos! Mas tem uma pegadinha..."
const Cena1 = () => {
  const frame = useCurrentFrame();
  const tag = em(1.404, 0);
  const salva = em(2.79, 0);
  const cinco = em(4.85, 0);
  const pega = em(5.79, 0);
  const tremor = frame < salva ? Math.sin(frame * 2.9) * interpolate(frame, [0, 24], [11, 3], clamp) : 0;
  const s0 = interpolate(frame, [0, 8], [1.18, 1], clamp);
  const fantasmas = [[0.4, 90, 1010, -7], [0.8, 560, 1080, 6], [1.2, 150, 1170, -4], [1.6, 600, 1250, 8], [2.0, 330, 1320, -9]];
  const video = Math.min(5, Math.floor(frame / 12) + 1);
  return (
    <AbsoluteFill>
      <Sfx name="riser" atFrame={0} />
      <Sfx name="error" atFrame={0} />
      {frame < salva ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 400, display: "flex", justifyContent: "center", transform: `scale(${s0}) rotate(${tremor / 3}deg) translateX(${tremor}px)` }}>
            <div style={{ ...FONT, fontSize: 330, color: MAGENTA, background: AMARELO, padding: "0 64px", borderRadius: 70, boxShadow: `0 20px 0 ${ESCURO}` }}>tag</div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center" }}>
            <div style={{ ...FONT, fontSize: 56, color: ESCURO, background: BRANCO, padding: "6px 34px", borderRadius: 40 }}>vídeo {video}: digitando de novo...</div>
          </div>
          {fantasmas.map(([t, x, y, r], i) => frame >= F(t) ? (
            <div key={i} style={{ position: "absolute", left: x, top: y, transform: `scale(${mola(frame, F(t), { damping: 8, mass: 0.5 })}) rotate(${r}deg)` }}>
              <div style={{ ...FONT, fontSize: 90, color: MAGENTA, background: i % 2 ? BRANCO : AMARELO, padding: "0 30px", borderRadius: 30, boxShadow: `0 8px 0 ${ESCURO}88` }}>tag</div>
            </div>
          ) : null)}
          {fantasmas.map(([t], i) => <Sfx key={i} name="pop" atFrame={F(t)} />)}
          <Flash em={tag} forca={0.35} />
          <Carimbo em={0} y={830} size={110} rot={-7} cor={PLAY}>PARE!</Carimbo>
        </>
      ) : null}
      <Flash em={salva} cor={VERDE} forca={0.4} />
      {frame >= salva && frame < cinco ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 410, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, salva, { damping: 7, mass: 0.5 })}) rotate(-3deg)` }}>
            <div style={{ ...FONT, fontSize: 230, color: MAGENTA, background: AMARELO, padding: "0 56px", borderRadius: 60, boxShadow: `0 16px 0 ${ESCURO}` }}>SALVA</div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 700, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, salva + 8, { damping: 7 })})` }}><Marca size={200} /></div>
          <Sfx name="coin" atFrame={salva} />
          <Clipe src="digitando-laptop.mp4" em={salva + 10} x={150} y={940} w={780} h={500} rot={2} de={20} />
          <Pilula em={em(4.04, 0)} y={290} size={70} cor={BRANCO} rot={-3}>uma vez só!</Pilula>
          <Flash em={em(4.04, 0)} forca={0.3} />
          <Sfx name="pop" atFrame={em(4.04, 0)} />
          <PlayDispara em={em(3.7, 0)} x={80} />
        </>
      ) : null}
      {frame >= cinco && frame < pega ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 390, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, cinco, { damping: 6, mass: 0.5 })}) rotate(3deg)` }}>
            <div style={{ ...FONT, fontSize: 520, color: BRANCO, background: PLAY, padding: "0 90px", borderRadius: 80, border: `10px solid ${BRANCO}`, boxShadow: `0 20px 0 ${ESCURO}` }}>5</div>
          </div>
          <Texto em={cinco + 6} y={1060} size={130} fundo={AMARELO} rot={-3} style={{ whiteSpace: "nowrap" }}>passos</Texto>
          <Flash em={cinco} forca={0.4} />
          <Sfx name="ding" atFrame={cinco} />
        </>
      ) : null}
      {frame >= pega ? (
        <>
          <Treme em={pega} forca={14} style={{ position: "absolute", left: 0, right: 0, top: 560 }}>
            <Texto em={pega} y={0} size={130} fundo={AMARELO} rot={-4} style={{ whiteSpace: "nowrap" }}>PEGADINHA?</Texto>
          </Treme>
          <Flash em={pega} cor={PLAY} forca={0.45} />
          <Sfx name="riser" atFrame={pega} />
          <PlayDispara em={pega} x={800} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// C2 7,71 s: "Um: abre o Studio. Dois: Configurações, no menu da esquerda. Três: Padrões de envio!"
const C2 = 7.712;
const Cena2 = () => {
  const frame = useCurrentFrame();
  const um = 0;
  const dois = em(9.115, C2);
  const tres = em(11.538, C2);
  const prova = em(12.0, C2);
  return (
    <AbsoluteFill>
      <Pilula em={0} y={290} size={64} saiEm={dois} rot={-2}>receita rápida</Pilula>
      <Passo n="1" rotulo="Abre o Studio" em={um + 8} y={420} extra={<div style={{ marginLeft: "auto" }}><Play size={80} /></div>} />
      <Passo n="2" rotulo="Configurações" em={dois} y={620} cor={AMARELO} extra={<div style={{ marginLeft: "auto" }}><Engrenagem giro={frame * 3} /></div>} />
      <Passo n="3" rotulo="Padrões de envio" em={tres} y={820} extra={<div style={{ marginLeft: "auto" }}><Marca size={80} /></div>} />
      <Sfx name="pop" atFrame={um + 8} />
      <Sfx name="pop" atFrame={dois} />
      <Sfx name="ding" atFrame={tres} />
      <Flash em={dois} forca={0.3} />
      <Flash em={tres} forca={0.3} />
      <Print src="ajuda-passos.png" em={prova} x={110} y={1060} w={860} rot={-1.5} zoom={0.08} />
      <Sfx name="whoosh" atFrame={prova} />
    </AbsoluteFill>
  );
};

// C3 13,25 s: "Quatro: tem duas abas! Informações básicas e Configurações avançadas. Ali você escolhe título, tags, categoria, idioma,
// privacidade e muito mais! Cinco: Salvar!"
const C3 = 13.25;
const Cena3 = () => {
  const frame = useCurrentFrame();
  const abas = em(13.865, C3);
  const basicas = em(14.827, C3);
  const avanc = em(16.135, C3);
  const ali = em(17.615, C3);
  const campos = ["título", "tags", "categoria", "idioma", "privacidade"];
  const tempos = [18.462, 19.077, 19.635, 20.115, 20.731].map((t) => em(t, C3));
  const mais = em(21.673, C3);
  const cinco = em(22.654, C3);
  const salvar = em(23.288, C3);
  return (
    <AbsoluteFill>
      <Passo n="4" rotulo="duas abas!" em={0} y={300} cor={AMARELO} />
      <Sfx name="pop" atFrame={0} />
      {frame < ali ? (
        <>
          <Print src="ajuda-abas.png" em={abas + 4} x={110} y={560} w={860} rot={1.5} zoom={0.1} />
          <Chip em={basicas} x={80} y={900} size={48} cor={BRANCO}>Informações básicas</Chip>
          <Chip em={avanc} x={190} y={1020} size={48} cor={AMARELO}>Configurações avançadas</Chip>
          <Sfx name="pop" atFrame={basicas} />
          <Sfx name="pop" atFrame={avanc} />
        </>
      ) : null}
      {frame >= ali && frame < cinco ? (
        <>
          <Pilula em={ali} y={300} size={64} cor={BRANCO}>ali você escolhe:</Pilula>
          <Sfx name="whoosh" atFrame={ali} />
          {campos.map((c, i) => (
            <Chip key={c} em={tempos[i]} x={[110, 560, 90, 560, 250][i]} y={[430 + 0, 430 + 20, 590, 610, 770][i]} size={62} cor={i % 2 ? BRANCO : AMARELO} rot={[-4, 5, -3, 4, -2][i]}>{c}</Chip>
          ))}
          {tempos.map((t, i) => <Sfx key={i} name="coin" atFrame={t} />)}
          <Print src="ajuda-todos-envios.png" em={ali + 6} x={110} y={960} w={860} rot={-1} zoom={0.06} />
          {frame >= mais ? <Carimbo em={mais} y={1280} size={78} rot={-4} cor={PLAY}>e muito mais!</Carimbo> : null}
          <Sfx name="ding" atFrame={mais} />
        </>
      ) : null}
      {frame >= cinco ? (
        <>
          <Passo n="5" rotulo="Salvar" em={cinco} y={420} />
          <Sfx name="pop" atFrame={cinco} />
          {frame >= salvar ? (
            <>
              <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, salvar, { damping: 6, mass: 0.5 })})` }}>
                <div style={{ ...FONT, fontSize: 150, color: MAGENTA, background: AMARELO, padding: "10px 80px", borderRadius: 70, boxShadow: `0 16px 0 ${ESCURO}`, border: `8px solid ${BRANCO}` }}>SALVAR</div>
              </div>
              <div style={{ position: "absolute", left: 0, right: 0, top: 1030, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, salvar + 6, { damping: 7 })})` }}><Marca size={230} /></div>
              <Flash em={salvar} cor={VERDE} forca={0.4} />
              <Sfx name="coin" atFrame={salvar} />
            </>
          ) : null}
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// C4 23,69 s: "Pronto! Todo envio pela web já nasce preenchido! Errou? Muda depois, na página Vídeos. E no Programa de Parcerias,
// dá até pra padronizar anúncio e monetização!"
const C4 = 23.692;
const Cena4 = () => {
  const frame = useCurrentFrame();
  const todo = em(24.25, C4);
  const nasce = em(25.558, C4);
  const errou = em(26.577, C4);
  const muda = em(27.135, C4);
  const parc = em(28.865, C4);
  const anun = em(31.25, C4);
  const mone = em(31.942, C4);
  return (
    <AbsoluteFill>
      <Carimbo em={0} y={310} size={120} rot={-5} cor={VERDE} txt={ESCURO}>PRONTO!</Carimbo>
      <Sfx name="coin" atFrame={0} />
      <Flash em={0} cor={VERDE} forca={0.35} />
      {frame < errou ? (
        <>
          <Pilula em={todo} y={520} size={54} cor={BRANCO}>todo envio pela web</Pilula>
          <Campo rotulo="Título" em={todo + 6} y={660} w={0.9} />
          <Campo rotulo="Tags" em={todo + 14} y={830} w={0.7} />
          <Campo rotulo="Categoria" em={nasce - 6} y={1000} w={0.55} />
          <Campo rotulo="Idioma" em={nasce + 4} y={1170} w={0.4} />
          <Sfx name="pop" atFrame={todo + 6} />
          <Sfx name="pop" atFrame={todo + 14} />
          <Sfx name="pop" atFrame={nasce - 6} />
          <Sfx name="pop" atFrame={nasce + 4} />
          {frame >= nasce + 12 ? <Carimbo em={nasce + 12} y={1330} size={70} rot={-3} cor={AMARELO} txt={MAGENTA}>já preenchido</Carimbo> : null}
        </>
      ) : null}
      {frame >= errou && frame < parc ? (
        <>
          <Treme em={errou} forca={12} style={{ position: "absolute", left: 0, right: 0, top: 320 }}>
            <Texto em={errou} y={0} size={140} fundo={AMARELO} rot={-3} style={{ whiteSpace: "nowrap" }}>Errou?</Texto>
          </Treme>
          <Sfx name="error" atFrame={errou} />
          <Print src="ajuda-mudar-depois.png" em={muda} x={100} y={640} w={880} rot={-1.5} zoom={0.08} />
          <Chip em={muda + 10} x={290} y={950} size={60} cor={BRANCO}>página Vídeos</Chip>
          <Sfx name="whoosh" atFrame={muda} />
        </>
      ) : null}
      {frame >= parc ? (
        <>
          <Pilula em={parc} y={300} size={60} cor={BRANCO} rot={-2}>Programa de Parcerias</Pilula>
          <Print src="ajuda-parcerias.png" em={parc + 4} x={100} y={480} w={880} rot={1.5} zoom={0.06} />
          <Chip em={anun} x={130} y={900} size={68} cor={AMARELO}>anúncio</Chip>
          <Chip em={mone} x={500} y={1010} size={68} cor={BRANCO}>monetização</Chip>
          <Sfx name="whoosh" atFrame={parc} />
          <Sfx name="pop" atFrame={anun} />
          <Sfx name="coin" atFrame={mone} />
          <Flash em={mone} forca={0.3} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// C5 32,92 s: "Agora, a pegadinha! O YouTube avisa: o padrão só vale pra envio pelo navegador, em youtube ponto com barra upload.
// Subiu pelo celular? Ou pelo editor de vídeo? Ele ignora tudo! Mais perdido que o Goku em reunião de pais!"
const C5 = 32.923;
const Cena5 = () => {
  const frame = useCurrentFrame();
  const aviso = em(34.423, C5);
  const so = em(36.115, C5);
  const nav = em(37.212, C5);
  const url = em(38.231, C5);
  const celular = em(40.231, C5);
  const editor = em(41.365, C5);
  const ignora = em(42.577, C5);
  const goku = em(43.769, C5);
  return (
    <AbsoluteFill>
      {frame < aviso ? (
        <>
          <Treme em={0} forca={16} style={{ position: "absolute", left: 0, right: 0, top: 480 }}>
            <Texto em={0} y={0} size={140} fundo={AMARELO} rot={-4} style={{ whiteSpace: "nowrap" }}>PEGADINHA!</Texto>
          </Treme>
          <Flash em={0} cor={PLAY} forca={0.5} />
          <Sfx name="error" atFrame={0} />
          <PlayDispara em={4} x={420} />
        </>
      ) : null}
      {frame >= aviso && frame < celular ? (
        <>
          <Pilula em={aviso} y={290} size={58} cor={BRANCO} rot={-2}>o YouTube avisa</Pilula>
          <Sfx name="pop" atFrame={aviso} />
          <Print src="ajuda-so-navegador.png" em={aviso + 4} x={100} y={420} w={880} rot={-1.2} zoom={0.12} />
          {frame >= so ? <Carimbo em={so} y={820} size={80} rot={-4} cor={PLAY}>SÓ VALE...</Carimbo> : null}
          <Sfx name="riser" atFrame={so} />
          {frame >= nav ? <Chip em={nav} x={250} y={1010} size={78} cor={AMARELO}>no navegador</Chip> : null}
          <Sfx name="ding" atFrame={nav} />
          <BarraNav em={url} y={1180} />
          <Sfx name="pop" atFrame={url} />
        </>
      ) : null}
      {frame >= celular ? (
        <>
          <Pilula em={celular} y={290} size={62} cor={BRANCO} rot={-2}>e o resto?</Pilula>
          <Sfx name="pop" atFrame={celular} />
          <Clipe src="celular-upload.mp4" em={celular + 2} x={190} y={430} w={700} h={640} rot={-2} de={20} />
          <div style={{ position: "absolute", left: 740, top: 360, transform: `scale(${mola(frame, celular + 8, { damping: 6 })})` }}><Xis size={150} /></div>
          <Chip em={celular + 4} x={90} y={1090} size={64} cor={AMARELO}>celular</Chip>
          <Chip em={editor} x={430} y={1090} size={64} cor={BRANCO}>editor de vídeo</Chip>
          <Sfx name="error" atFrame={editor} />
          {frame >= ignora ? (
            <Treme em={ignora} forca={14} style={{ position: "absolute", left: 0, right: 0, top: 1210 }}>
              <Carimbo em={ignora} y={0} size={84} rot={-4} cor={PLAY}>IGNORA TUDO!</Carimbo>
            </Treme>
          ) : null}
          <Sfx name="error" atFrame={ignora} />
          {frame >= goku ? (
            <>
              <Chip em={goku} x={75} y={1350} size={48} cor={BRANCO} rot={-2}>igual o Goku em reunião de pais</Chip>
              <Sfx name="pop" atFrame={goku} />
            </>
          ) : null}
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// C6 45,87 s: "Então, pra aproveitar, sobe pelo navegador!"
const C6 = 45.865;
const Cena6 = () => {
  const frame = useCurrentFrame();
  const sobe = em(47.327, C6);
  return (
    <AbsoluteFill>
      <Pilula em={0} y={290} size={70} rot={-2}>então, pra aproveitar</Pilula>
      <Clipe src="computador-mesa.mp4" em={2} x={150} y={440} w={780} h={620} rot={-2} de={40} />
      <BarraNav em={sobe - 6} y={1130} />
      <Sfx name="ding" atFrame={sobe} />
      {frame >= sobe ? <Carimbo em={sobe} y={1290} size={80} rot={-3} cor={VERDE} txt={ESCURO}>SOBE PELO NAVEGADOR</Carimbo> : null}
    </AbsoluteFill>
  );
};

// C7 48,5 s: "Salva esse Short pra fazer no computador! E comenta: qual tag você mais repete?"
const C7 = 48.5;
const Cena7 = () => {
  const frame = useCurrentFrame();
  const salva = em(48.808, C7);
  const coment = em(50.519, C7);
  const tags = ["youtube", "dicas", "canal", "como fazer", "shorts"];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, 0)})` }}>
        <Logo largura={470} />
      </div>
      <Carimbo em={salva} y={760} size={100} rot={-4} cor={AMARELO} txt={MAGENTA}>SALVA!</Carimbo>
      <Sfx name="coin" atFrame={salva} />
      {tags.map((t, i) => (
        <Chip key={t} em={coment + i * 3} x={[70, 400, 740, 170, 590][i]} y={[1000, 960, 1010, 1130, 1150][i]} size={50} cor={i % 2 ? BRANCO : AMARELO} rot={[-6, 4, -3, 5, -5][i]}>{t}</Chip>
      ))}
      <Sfx name="pop" atFrame={coment} />
      {frame >= coment ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1290, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, coment, { damping: 8 })})` }}>
          <div style={{ ...FONT, fontSize: 64, color: MAGENTA, background: AMARELO, padding: "10px 46px", borderRadius: 40, boxShadow: `0 8px 0 ${ESCURO}`, whiteSpace: "nowrap" }}>qual tag você mais repete?</div>
        </div>
      ) : null}
      <Sfx name="ding" atFrame={coment} />
    </AbsoluteFill>
  );
};

const CENAS = [[0, Cena1], [C2, Cena2], [C3, Cena3], [C4, Cena4], [C5, Cena5], [C6, Cena6], [C7, Cena7]];

export const ShortPadraoEnvio = ({ words = [] }) => {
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
        <Sequence from={F(7)} durationInFrames={F(C7) - F(7)}>
          <Logo largura={170} coracao={false} style={{ position: "absolute", left: 455, top: 60 }} />
        </Sequence>
        <LegendaCurta palavras={words} y={1500} />
      </FundoAY>
      <Audio src={f("audio/narracao.mp3")} />
      <Audio src={staticFile(MUSICA)} loop volume={MUSIC_VOLUME} />
    </AbsoluteFill>
  );
};

// Capa (still 1080x1920, zona segura y 285–1635): tags repetidas, "PEGADINHA!" e o celular riscado.
export const CapaPadraoEnvio = () => (
  <FundoAY>
    <Logo largura={300} coracao={false} style={{ position: "absolute", left: 390, top: 300 }} />
    {[[90, 650, -6, 0.8], [610, 640, 5, 0.8], [300, 830, -2, 1]].map(([x, y, r, o], i) => (
      <div key={i} style={{ position: "absolute", left: x, top: y, transform: `rotate(${r}deg)`, opacity: o }}>
        <div style={{ ...FONT, fontSize: i === 2 ? 190 : 120, color: MAGENTA, background: i === 1 ? BRANCO : AMARELO, padding: "0 40px", borderRadius: 50, boxShadow: `0 12px 0 ${ESCURO}` }}>tag</div>
      </div>
    ))}
    <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", justifyContent: "center", alignItems: "center", gap: 50, height: 330 }}>
      <div style={{ position: "relative" }}>
        <Celular size={1.2} />
        <div style={{ position: "absolute", left: 24, top: 90 }}><Xis size={130} /></div>
      </div>
      <div style={{ ...FONT, fontSize: 140, color: BRANCO, background: PLAY, padding: "0 40px", borderRadius: 60, border: `10px solid ${BRANCO}`, transform: "rotate(4deg)" }}>?</div>
    </div>
    <Texto em={-30} y={1430} size={118} fundo={AMARELO} rot={-3} style={{ whiteSpace: "nowrap" }}>PEGADINHA!</Texto>
  </FundoAY>
);
