// Short "Seu gancho tirou 44? Troque o idioma" (Aprenda YouTube, 04/12/2026 17:00). Estrutura: duelo A vs B (mesma frase em português e em inglês).
// Fontes: github.com/utillayer/youtube-agent-skill (README, skills/yt-script/hookscore.py v1.2.0) e Ajuda do Claude "Use skills in Claude".
// Notas medidas nesta rodada com hookscore.py. Mídia real: prints (Playwright) e fotos do Pexels. Sem mascote, sem IA.
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { CenaInterna, FundoAY, LegendaCurta, Logo, Play, Sfx } from "../components/identidade";
import { AMARELO, BRANCO, FONT, MAGENTA, MUSIC_VOLUME, PLAY, colors } from "../theme";

export const NDG_FPS = 30;
const SLUG = "yt-short-2026-12-04-1700-nota-do-gancho";
const f = (p) => staticFile(`aprendayoutube/episodes/shorts-reels-tiktok/${SLUG}/${p}`);
const F = (s) => Math.round(s * NDG_FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ESCURO = colors.fundoEscuro;
const VERDE = colors.verde;
const SOMBRA = `0 24px 60px ${ESCURO}cc`;
const CORTES = [0, 5.85, 15.0, 23.0, 34.1];

const FRASE_PT = "Por que você perde 40% do público antes dos 30 segundos, se o tema é bom?";
const FRASE_EN = "Why do you lose 40% of your viewers before 30 seconds, when the topic is fine?";

export const calculateNotaDoGanchoMetadata = async () => {
  const data = await fetch(f("audio/words.json")).then((r) => r.json());
  const junta = [["quarenta", 3, "44."], ["oitenta", 3, "83!"]];
  const words = [];
  for (let i = 0; i < data.words.length; i++) {
    const w = data.words[i];
    const j = junta.find((x) => w.w === x[0]);
    if (j) { words.push({ w: j[2], start: w.s, end: data.words[i + j[1] - 1].e }); i += j[1] - 1; }
    else words.push({ w: w.w, start: w.s, end: w.e });
  }
  return { durationInFrames: Math.ceil((words.at(-1).end + 1.6) * NDG_FPS), props: { words } };
};

const useMola = (q, cfg = { damping: 11, mass: 0.6 }) => {
  const frame = useCurrentFrame();
  return frame < q ? 0 : spring({ frame: frame - q, fps: NDG_FPS, config: cfg });
};

// Bloco que entra com mola em `em` e some em `sai` (frames locais).
const Pop = ({ em = 0, sai, x = 0, y, w = 1080, rot = 0, children }) => {
  const frame = useCurrentFrame();
  const s = useMola(em);
  if (frame < em || (sai != null && frame >= sai)) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, display: "flex", justifyContent: "center", transform: `scale(${0.6 + 0.4 * s}) rotate(${rot * s}deg)` }}>{children}</div>
  );
};

const Caixa = ({ children, size = 66, fundo = AMARELO, cor = MAGENTA, style = {} }) => (
  <div style={{ ...FONT, fontSize: size, color: cor, background: fundo, padding: "14px 40px", borderRadius: 36, maxWidth: 960, boxShadow: `0 10px 0 ${ESCURO}99`, ...style }}>{children}</div>
);

const Foto = ({ nome, y, h, x = 90, w = 900, em = 0, sai, rot = 0, pos = "50% 30%" }) => {
  const frame = useCurrentFrame();
  const s = useMola(em, { damping: 13, mass: 0.7 });
  if (frame < em || (sai != null && frame >= sai)) return null;
  const z = 1.04 + interpolate(frame - em, [0, 240], [0, 0.16], clamp);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, border: `10px solid ${BRANCO}`, borderRadius: 36, overflow: "hidden", boxSizing: "border-box", transform: `scale(${0.9 + 0.1 * s}) rotate(${rot}deg)`, boxShadow: SOMBRA }}>
      <Img src={f(`fotos/${nome}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos, transform: `scale(${z})` }} />
    </div>
  );
};

// Print real: zoom até `ate` com origem `org` (para o botão ou trecho citado).
const Print = ({ src, y, h, x = 50, w = 980, em = 0, sai, ate = 1.1, org = "50% 50%", dur = 60 }) => {
  const frame = useCurrentFrame();
  const s = useMola(em, { damping: 13, mass: 0.7 });
  if (frame < em || (sai != null && frame >= sai)) return null;
  const z = interpolate(frame - em, [4, dur], [1, ate], clamp);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, border: `10px solid ${AMARELO}`, borderRadius: 30, overflow: "hidden", boxSizing: "border-box", background: BRANCO, transform: `translateY(${(1 - s) * 220}px)`, boxShadow: SOMBRA }}>
      <Img src={f(`prints/${src}.png`)} style={{ width: "100%", display: "block", transform: `scale(${z})`, transformOrigin: org }} />
    </div>
  );
};

const Passo = ({ n, titulo, em = 0, sai }) => (
  <Pop em={em} sai={sai} y={250}>
    <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
      <div style={{ width: 130, height: 130, borderRadius: 70, background: PLAY, border: `8px solid ${BRANCO}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", ...FONT, fontSize: 70, color: BRANCO }}>{n}</div>
      <Caixa size={56}>{titulo}</Caixa>
    </div>
  </Pop>
);

// Cartão de nota (cartão recriado a partir da saída do hookscore.py).
const Nota = ({ idioma, frase, nota, veredito, x, y, w = 470, em = 0, ate = 18, cor }) => {
  const frame = useCurrentFrame();
  const s = useMola(em, { damping: 10 });
  if (frame < em) return null;
  const n = Math.round(interpolate(frame - em, [0, ate], [0, nota], clamp));
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, background: BRANCO, borderRadius: 40, padding: "24px 26px", boxSizing: "border-box", transform: `scale(${0.7 + 0.3 * s})`, boxShadow: SOMBRA, border: `10px solid ${cor}` }}>
      <div style={{ ...FONT, fontSize: 38, color: MAGENTA }}>{idioma}</div>
      <div style={{ ...FONT, fontWeight: 700, fontSize: 30, color: ESCURO, marginTop: 12, minHeight: 166, lineHeight: 1.22 }}>“{frase}”</div>
      <div style={{ ...FONT, fontSize: 190, color: cor, lineHeight: 1 }}>{n}</div>
      <div style={{ ...FONT, fontSize: 52, color: BRANCO, background: cor, borderRadius: 24, padding: 8 }}>{veredito}</div>
    </div>
  );
};

const Barra = ({ rotulo, valor, y, em, vale }) => {
  const frame = useCurrentFrame();
  if (frame < em) return null;
  const v = interpolate(frame - em, [0, 14], [0, valor], clamp);
  const cor = vale == null ? VERDE : vale ? VERDE : PLAY;
  return (
    <div style={{ position: "absolute", left: 80, top: y, width: 920, display: "flex", alignItems: "center", gap: 20 }}>
      <div style={{ ...FONT, fontSize: 38, color: BRANCO, width: 330, textAlign: "left" }}>{rotulo}</div>
      <div style={{ flex: 1, height: 48, background: `${ESCURO}`, borderRadius: 24, overflow: "hidden" }}>
        <div style={{ width: `${v}%`, height: "100%", background: cor, borderRadius: 24 }} />
      </div>
      <div style={{ ...FONT, fontSize: 48, color: BRANCO, width: 100, textAlign: "right" }}>{Math.round(v)}</div>
    </div>
  );
};

const Interruptor = ({ liga }) => {
  const s = useMola(liga, { damping: 14 });
  return (
    <div style={{ width: 170, height: 90, borderRadius: 50, background: s > 0.5 ? VERDE : "#BBB", position: "relative", flexShrink: 0 }}>
      <div style={{ position: "absolute", top: 8, left: 8 + 80 * s, width: 74, height: 74, borderRadius: 40, background: BRANCO }} />
    </div>
  );
};

const C1 = () => {
  const frame = useCurrentFrame();
  const duelo = F(3.76);
  const golpe = F(1.04);
  const soco = frame < golpe ? interpolate(frame, [0, 10], [1.18, 1], clamp) : interpolate(frame, [golpe, golpe + 9], [1.14, 1], clamp);
  const treme = frame < F(0.6) || (frame > F(1.9) && frame < F(2.5)) ? Math.sin(frame * 2.6) * 16 : 0;
  return (
    <CenaInterna whoosh={false} flash={false}>
      <AbsoluteFill style={{ transform: `scale(${soco})` }}>
        <Foto nome="criador-duvida" y={820} h={580} sai={duelo} rot={-2} />
        <Pop y={250} sai={golpe}><Caixa size={62}>UMA BOA FRASE</Caixa></Pop>
        <Pop y={245} em={golpe} sai={F(2.64)} rot={3}><Caixa size={78} fundo={BRANCO}>SÓ TIROU...</Caixa></Pop>
        <Pop y={250} em={F(2.64)} sai={duelo} rot={-4}><Caixa size={96} fundo={PLAY} cor={BRANCO}>POR QUÊ?</Caixa></Pop>
        {frame < duelo ? (
          <div style={{ position: "absolute", left: 190, width: 700, top: 400, transform: `translateX(${treme}px)` }}>
            <div style={{ ...FONT, fontSize: 340, lineHeight: 1, color: frame >= golpe && frame < F(1.96) ? AMARELO : MAGENTA, background: frame >= golpe && frame < F(1.96) ? PLAY : AMARELO, borderRadius: 60, boxShadow: SOMBRA }}>44</div>
          </div>
        ) : null}
        <Pop y={780} em={F(1.96)} sai={duelo} rot={-8}><Caixa size={80} fundo={PLAY} cor={BRANCO} style={{ border: `8px solid ${BRANCO}` }}>NOTA FRACA</Caixa></Pop>
        <Pop y={260} em={duelo}><Caixa size={70}>E ESSA AQUI?</Caixa></Pop>
        <Nota idioma="PORTUGUÊS" frase={FRASE_PT} nota={44} veredito="FRACO" x={50} y={450} em={duelo} ate={7} cor={PLAY} />
        <Nota idioma="INGLÊS" frase={FRASE_EN} nota={83} veredito="FORTE" x={560} y={450} em={F(4.36)} ate={8} cor="#17885A" />
        <Foto nome="digitando" y={1010} h={420} em={duelo} rot={2} pos="50% 60%" />
        <Pop y={1180} em={F(4.92)} rot={-3}><Caixa size={62}>TESTE A SUA 👇</Caixa></Pop>
      </AbsoluteFill>
      {frame >= golpe && frame < golpe + 6 ? <AbsoluteFill style={{ background: AMARELO, opacity: interpolate(frame, [golpe, golpe + 6], [0.65, 0], clamp) }} /> : null}
      {frame >= golpe && frame < golpe + 22 ? <Play size={200} style={{ position: "absolute", left: interpolate(frame - golpe, [0, 22], [-220, 1100], clamp), top: 660, transform: `rotate(${frame * 12}deg)` }} /> : null}
      <Sfx name="error" atFrame={0} />
      <Sfx name="whoosh" atFrame={golpe} />
      <Sfx name="pop" atFrame={F(1.96)} />
      <Sfx name="whoosh" atFrame={duelo} />
      <Sfx name="ding" atFrame={F(4.36)} />
    </CenaInterna>
  );
};

const C2 = () => {
  const t = (s) => F(s - CORTES[1]);
  return (
    <CenaInterna>
      <Pop y={250} sai={t(8.5)}><Caixa size={64}>GRÁTIS · NO GITHUB</Caixa></Pop>
      <Print src="github-topo" y={430} h={720} sai={t(8.5)} ate={1.45} org="12% 20%" dur={70} />
      <Pop y={1200} em={t(6.72)} sai={t(8.5)}><Caixa size={44} fundo={BRANCO}>youtube-agent-skill · licença MIT</Caixa></Pop>
      <Passo n="1" titulo="Code → Download ZIP" em={t(8.56)} sai={t(11.4)} />
      <Print src="github-zip" y={450} h={778} em={t(8.56)} sai={t(11.4)} ate={1} />
      <Pop em={t(9.8)} sai={t(11.4)} x={88} y={1115} w={300}><div style={{ width: 290, height: 82, borderRadius: 24, border: `10px solid ${PLAY}` }} /></Pop>
      <Passo n="2" titulo="Compacte só yt-script" em={t(11.44)} />
      <Print src="github-pasta" y={430} h={620} em={t(11.44)} ate={1.3} org="0% 62%" dur={60} />
      <Pop y={1110} em={t(13.08)} rot={-3}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Caixa size={54} fundo={BRANCO}>📁 skills/yt-script</Caixa>
        </div>
      </Pop>
      <Pop y={1250} em={t(14.16)} rot={3}><Caixa size={72}>yt-script.zip</Caixa></Pop>
      <Sfx name="pop" atFrame={t(8.56)} />
      <Sfx name="pop" atFrame={t(11.44)} />
      <Sfx name="coin" atFrame={t(14.16)} />
    </CenaInterna>
  );
};

const C3 = () => {
  const t = (s) => F(s - CORTES[2]);
  return (
    <CenaInterna>
      <Passo n="3" titulo="No Claude" />
      <Pop y={450} sai={t(18.0)}>
        <div style={{ width: 960, background: BRANCO, borderRadius: 40, padding: 44, boxSizing: "border-box", boxShadow: SOMBRA }}>
          <div style={{ ...FONT, fontSize: 40, color: ESCURO, textAlign: "left" }}>Settings › Capabilities</div>
          <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 36 }}>
            <div style={{ ...FONT, fontSize: 52, color: MAGENTA, textAlign: "left", flex: 1 }}>Code execution and file creation</div>
            <Interruptor liga={t(16.9)} />
          </div>
        </div>
      </Pop>
      <Foto nome="digitando" y={860} h={560} em={t(15.9)} sai={t(18.0)} rot={2} pos="50% 60%" />
      <Pop y={410} em={t(18.0)} sai={t(20.0)}><Caixa size={44} fundo={BRANCO}>Customize › Skills › + › Upload a skill</Caixa></Pop>
      <Print src="claude-upload" y={540} h={790} em={t(18.0)} sai={t(20.0)} ate={1.08} org="0% 55%" dur={40} />
      <Print src="claude-planos" y={440} h={640} em={t(20.0)} ate={1.08} org="0% 8%" dur={50} />
      <Pop y={1140} em={t(21.76)} rot={-4}><Caixa size={76}>ATÉ NO PLANO FREE</Caixa></Pop>
      <Pop y={1300} em={t(22.2)}><Caixa size={38} fundo={BRANCO}>segundo a Ajuda do Claude</Caixa></Pop>
      <Sfx name="pop" atFrame={t(16.9)} />
      <Sfx name="whoosh" atFrame={t(18.0)} />
      <Sfx name="ding" atFrame={t(20.0)} />
    </CenaInterna>
  );
};

const C4 = () => {
  const frame = useCurrentFrame();
  const t = (s) => F(s - CORTES[3]);
  const pedido = "Use a skill yt-script e dê nota a este gancho:";
  const letras = Math.round(interpolate(frame, [t(23.9), t(25.5)], [0, pedido.length], clamp));
  return (
    <CenaInterna>
      <Passo n="4" titulo="Peça a nota" sai={t(26.3)} />
      <Pop y={460} sai={t(26.3)}>
        <div style={{ width: 940, background: BRANCO, borderRadius: 40, padding: 44, boxSizing: "border-box", boxShadow: SOMBRA, minHeight: 330 }}>
          <div style={{ ...FONT, fontSize: 52, color: ESCURO, textAlign: "left", lineHeight: 1.25 }}>{pedido.slice(0, letras)}<span style={{ color: PLAY }}>|</span></div>
          <div style={{ ...FONT, fontSize: 48, color: MAGENTA, textAlign: "left", marginTop: 24, opacity: frame >= t(25.5) ? 1 : 0 }}>“seu gancho aqui”</div>
        </div>
      </Pop>
      <Foto nome="digitando" y={920} h={500} sai={t(26.3)} rot={-2} pos="50% 62%" />
      <Passo n="5" titulo="A pegadinha" em={t(26.32)} sai={t(29.36)} />
      <Pop y={560} em={t(27.04)} sai={t(29.36)} rot={-6}><Caixa size={110} fundo={PLAY} cor={BRANCO} style={{ border: `8px solid ${BRANCO}` }}>PEGADINHA!</Caixa></Pop>
      <Pop y={900} em={t(28.08)} sai={t(29.36)} rot={3}><Caixa size={104}>EM INGLÊS</Caixa></Pop>
      <Pop y={250} em={t(29.36)} sai={t(32.56)}><Caixa size={56}>A NOTA EM PORTUGUÊS</Caixa></Pop>
      {frame >= t(29.36) && frame < t(32.56) ? (
        <>
          <Barra rotulo="Especificidade" valor={78} y={460} em={t(29.4)} vale />
          <Barra rotulo="Tamanho" valor={100} y={570} em={t(29.6)} vale />
          <Barra rotulo="“Você”" valor={26} y={760} em={t(30.24)} vale={false} />
          <Barra rotulo="O que está em jogo" valor={36} y={870} em={t(30.6)} vale={false} />
          <Barra rotulo="Curiosidade" valor={42} y={980} em={t(30.96)} vale={false} />
        </>
      ) : null}
      <Pop y={1130} em={t(31.44)} sai={t(32.56)} rot={-3}><Caixa size={58} fundo={PLAY} cor={BRANCO}>essas 3 não valem</Caixa></Pop>
      <Pop y={300} em={t(32.56)}><Caixa size={60}>O CÓDIGO AVISA</Caixa></Pop>
      {frame >= t(32.56) ? (
        <div style={{ position: "absolute", left: 40, top: 500, width: 1000, height: 250, overflow: "hidden", background: BRANCO, border: `10px solid ${AMARELO}`, borderRadius: 24, boxSizing: "border-box", boxShadow: SOMBRA }}>
          <Img src={f("prints/hookscore-aviso.png")} style={{ height: 200, marginTop: 12, display: "block", maxWidth: "none", transform: `translateX(${interpolate(frame, [t(32.7), t(34.0)], [0, -1300], clamp)}px)` }} />
        </div>
      ) : null}
      <Pop y={800} em={t(33.0)}>
        <div style={{ width: 940, ...FONT, fontSize: 50, color: BRANCO, lineHeight: 1.3 }}>Em outro idioma, só especificidade e tamanho são bem medidos.</div>
      </Pop>
      <Pop y={1100} em={t(33.4)}><Caixa size={40} fundo={BRANCO}>hookscore.py</Caixa></Pop>
      <Sfx name="error" atFrame={t(27.04)} />
      <Sfx name="pop" atFrame={t(28.08)} />
      <Sfx name="whoosh" atFrame={t(29.36)} />
      <Sfx name="whoosh" atFrame={t(32.56)} />
    </CenaInterna>
  );
};

const C5 = () => {
  const frame = useCurrentFrame();
  const t = (s) => F(s - CORTES[4]);
  const v = t(35.84);
  return (
    <CenaInterna>
      <Pop y={250} sai={t(37.0)}><Caixa size={60}>MESMA FRASE, TRADUZIDA</Caixa></Pop>
      {frame < t(37.0) ? (
        <>
          <Nota idioma="PORTUGUÊS" frase={FRASE_PT} nota={44} veredito="FRACO" x={50} y={420} em={0} ate={1} cor={PLAY} />
          <Nota idioma="INGLÊS" frase={FRASE_EN} nota={83} veredito="FORTE" x={560} y={420} em={t(35.2)} ate={t(35.9) - t(35.2)} cor="#17885A" />
        </>
      ) : null}
      <Pop y={1180} em={v} sai={t(37.0)} rot={-4}><Caixa size={80}>44 → 83</Caixa></Pop>
      <Pop y={270} em={t(37.0)} sai={t(38.76)} rot={-5}><Caixa size={90}>SUPER SAIYAJIN!</Caixa></Pop>
      <Foto nome="comemorando" y={480} h={860} em={t(37.0)} sai={t(38.76)} pos="50% 20%" />
      <Pop y={420} em={t(38.76)} sai={t(40.96)} rot={-3}><Caixa size={92} fundo={PLAY} cor={BRANCO} style={{ border: `8px solid ${BRANCO}` }}>NOTA ≠ VIEW</Caixa></Pop>
      <Pop y={720} em={t(39.28)} sai={t(40.96)}>
        <div style={{ width: 900, ...FONT, fontSize: 62, color: BRANCO, lineHeight: 1.3 }}>São regras fixas, não uma previsão de audiência.</div>
      </Pop>
      <Pop y={260} em={t(40.96)}><Caixa size={84}>SALVA ESSE VÍDEO</Caixa></Pop>
      <Foto nome="gravando" y={460} h={600} em={t(40.96)} rot={2} />
      <Pop y={1110} em={t(41.3)}><Caixa size={36} fundo={BRANCO} style={{ whiteSpace: "nowrap" }}>baixa › compacta › sobe › pede › em inglês</Caixa></Pop>
      <Pop y={1240} em={t(41.92)} rot={-3}><Caixa size={62}>COMENTA SEU GANCHO</Caixa></Pop>
      {frame >= v && frame < v + 40 ? <Play size={170} style={{ position: "absolute", left: 455, top: interpolate(frame - v, [0, 40], [1500, -200], clamp), transform: `rotate(${frame * 9}deg)` }} /> : null}
      <Sfx name="coin" atFrame={v} />
      <Sfx name="whoosh" atFrame={t(37.0)} />
      <Sfx name="error" atFrame={t(38.76)} />
      <Sfx name="ding" atFrame={t(40.96)} />
    </CenaInterna>
  );
};

export const ShortNotaDoGancho = ({ words = [] }) => {
  const frame = useCurrentFrame();
  const cenas = [C1, C2, C3, C4, C5];
  return (
    <AbsoluteFill>
      <Audio src={f("audio/narracao.mp3")} />
      <Audio loop src={staticFile("aprendayoutube/music/Coding_at_Night.mp3")} volume={MUSIC_VOLUME} />
      <FundoAY>
        {frame >= F(5.85) ? <Logo largura={200} coracao={false} style={{ position: "absolute", left: 440, top: 40 }} /> : null}
        {cenas.map((Cena, i) => (
          <Sequence key={i} from={F(CORTES[i])} durationInFrames={i < 4 ? F(CORTES[i + 1]) - F(CORTES[i]) : undefined}><Cena /></Sequence>
        ))}
        <LegendaCurta palavras={words} />
      </FundoAY>
    </AbsoluteFill>
  );
};

export const CapaNotaDoGancho = () => (
  <FundoAY>
    <Logo largura={380} coracao={false} style={{ position: "absolute", left: 350, top: 320 }} />
    <div style={{ position: "absolute", left: 50, right: 50, top: 730, ...FONT, fontSize: 170, lineHeight: 1.04, color: MAGENTA, background: AMARELO, borderRadius: 50, padding: "30px 0", boxShadow: SOMBRA }}>MESMA<br />FRASE</div>
    {[["PT", "FRACO", PLAY, 80, -5], ["EN", "FORTE", "#17885A", 560, 5]].map(([i, v, c, x, r]) => (
      <div key={i} style={{ position: "absolute", left: x, top: 1230, width: 440, background: BRANCO, border: `14px solid ${c}`, borderRadius: 44, boxSizing: "border-box", transform: `rotate(${r}deg)`, padding: "20px 0", boxShadow: SOMBRA }}>
        <div style={{ ...FONT, fontSize: 90, color: MAGENTA }}>{i}</div>
        <div style={{ ...FONT, fontSize: 82, color: c }}>{v}</div>
      </div>
    ))}
    <Play size={150} style={{ position: "absolute", left: 465, top: 1500 }} />
  </FundoAY>
);
