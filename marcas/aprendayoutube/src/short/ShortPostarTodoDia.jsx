// Short Aprenda YouTube, 04/12/2026. Pergunta e resposta sobre frequência sustentável.
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FundoAY, LegendaCurta, Logo, Play, Sfx } from "../components/identidade";
import { AMARELO, BRANCO, FONT, MAGENTA, MUSIC_VOLUME, colors } from "../theme";

export const PTD_FPS = 30;
const SLUG = "yt-short-2026-12-04-1000-postar-shorts-todo-dia";
const path = (s) => staticFile(`aprendayoutube/episodes/shorts-reels-tiktok/${SLUG}/${s}`);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };

export const calculatePostarTodoDiaMetadata = async () => {
  const data = await fetch(path("audio/words.json")).then((r) => r.json());
  const words = data.words.map((w) => ({ w: w.w, start: w.s, end: w.e }));
  return { durationInFrames: Math.ceil((words.at(-1).end + 1.6) * PTD_FPS), props: { words } };
};

const Foto = ({ src, y = 390, h = 670, rot = 0 }) => {
  const frame = useCurrentFrame();
  const zoom = 1 + interpolate(frame, [0, 300], [0, 0.1], clamp);
  const pan = interpolate(frame, [0, 300], [0, -28], clamp);
  return (
    <div style={{ position: "absolute", left: 70, top: y, width: 940, height: h, border: `10px solid ${BRANCO}`, borderRadius: 36, overflow: "hidden", transform: `rotate(${rot}deg)`, boxShadow: `0 24px 60px ${colors.fundoEscuro}cc` }}>
      <Img src={path(`fotos/${src}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom}) translateY(${pan}px)` }} />
    </div>
  );
};

const Print = () => {
  const frame = useCurrentFrame();
  const zoom = 1 + interpolate(frame, [0, 276], [0, 0.1], clamp);
  return (
    <div style={{ position: "absolute", left: 70, top: 450, width: 940, height: 600, background: BRANCO, border: `12px solid ${AMARELO}`, borderRadius: 28, overflow: "hidden", boxShadow: `0 24px 60px ${colors.fundoEscuro}cc` }}>
      <Img src={path("prints/youtube-frequencia.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top", transform: `scale(${zoom})` }} />
    </div>
  );
};

const Cena = ({ children, y = 320, size = 86, fundo = false, em = 0 }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame - em, [0, 8], [0.82, 1], clamp);
  return <div style={{ position: "absolute", left: 40, right: 40, top: y, textAlign: "center", transform: `scale(${scale})`, ...FONT, fontSize: size, fontWeight: 800, color: fundo ? MAGENTA : BRANCO, textShadow: fundo ? "none" : `0 8px 0 ${colors.fundoEscuro}`, lineHeight: 1.1 }}>{fundo ? <span style={{ background: AMARELO, padding: "12px 24px", borderRadius: 28 }}>{children}</span> : children}</div>;
};

const Gancho = () => {
  const frame = useCurrentFrame();
  const texto = frame < 48 ? "SEM FOLGA?" : frame < 96 ? "TODO DIA?" : frame < 150 ? "MAIS VIEWS?" : frame < 198 ? "YOUTUBE RESPONDEU" : "E A RESPOSTA?";
  return <Cena size={104} y={330} fundo>{texto}</Cena>;
};

export const ShortPostarTodoDia = ({ words = [] }) => (
  <AbsoluteFill>
    <Audio src={path("audio/voz.mp3")} />
    <Audio src={staticFile("aprendayoutube/music/Code_and_Coffe.mp3")} volume={MUSIC_VOLUME} />
    <FundoAY>
      <Sequence from={0} durationInFrames={222}>
        <Foto src="criador-cansado" y={510} h={660} rot={-2} />
        <Gancho />
        <Play size={140} style={{ position: "absolute", left: 470, top: 1260 }} />
        <Sfx name="whoosh" atFrame={0} />
        <Sfx name="ding" atFrame={15} />
      </Sequence>
      <Sequence from={232} durationInFrames={276}>
        <Print />
        <Cena size={72} y={320} fundo>NÃO É O INTERVALO</Cena>
        <Cena size={46} y={1110}>“crescimento de views não tem correlação com o intervalo”</Cena>
        <Sfx name="pop" atFrame={0} />
      </Sequence>
      <Sequence from={508} durationInFrames={240}>
        <Foto src="planejamento" y={490} h={660} rot={2} />
        <Cena size={76} y={330} fundo>RITMO SUSTENTÁVEL</Cena>
        <Cena size={48} y={1190}>consistência + vida real</Cena>
        <Sfx name="pop" atFrame={0} />
      </Sequence>
      <Sequence from={748} durationInFrames={319}>
        <Foto src="gravando" y={490} h={660} rot={-1} />
        <Cena size={76} y={330} fundo>TEMPO E CUSTO</Cena>
        <Cena size={48} y={1190}>se a qualidade cai, reveja a frequência</Cena>
        <Sfx name="pop" atFrame={0} />
      </Sequence>
      <Sequence from={1067}>
        <Logo largura={500} coracao={false} style={{ position: "absolute", left: 290, top: 330 }} />
        <Cena size={80} y={850} fundo>QUANTOS POR SEMANA?</Cena>
        <Cena size={48} y={1080}>comenta seu ritmo possível</Cena>
        <Sfx name="ding" atFrame={0} />
      </Sequence>
      <LegendaCurta palavras={words} />
    </FundoAY>
  </AbsoluteFill>
);

export const CapaPostarTodoDia = () => (
  <FundoAY>
    <Logo largura={430} coracao={false} style={{ position: "absolute", left: 325, top: 330 }} />
    <div style={{ position: "absolute", left: 25, right: 25, top: 880, ...FONT, fontSize: 150, color: MAGENTA, background: AMARELO, borderRadius: 40 }}>SEM FOLGA?</div>
    <Play size={150} style={{ position: "absolute", left: 465, top: 1430 }} />
  </FundoAY>
);
