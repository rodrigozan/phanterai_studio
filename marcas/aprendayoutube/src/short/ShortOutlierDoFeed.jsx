// Short Aprenda YouTube, 05/12/2026. Correção de vídeo sem apagar.
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FundoAY, LegendaCurta, Logo, Play, Sfx } from "../components/identidade";
import { AMARELO, BRANCO, FONT, MAGENTA, MUSIC_VOLUME, colors } from "../theme";

export const OUT_FPS = 30;
const SLUG = "yt-short-2026-12-05-1700-outlier-do-feed";
const path = (s) => staticFile(`aprendayoutube/episodes/shorts-reels-tiktok/${SLUG}/${s}`);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };

export const calculateOutlierMetadata = async () => {
  const data = await fetch(path("audio/words.json")).then((r) => r.json());
  const words = data.words.map((w) => ({ w: w.w, start: w.s, end: w.e }));
  return { durationInFrames: Math.ceil((words.at(-1).end + 1.6) * OUT_FPS), props: { words } };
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
      <Img src={path("prints/canal-creator-insider.png")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top", transform: `scale(${zoom})` }} />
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
  const texto = frame < 48 ? "2,5X" : frame < 96 ? "FORA DA CURVA" : frame < 150 ? "MEDIANA" : frame < 198 ? "COMPARE" : "ACHEI!";
  return <Cena size={104} y={330} fundo>{texto}</Cena>;
};

export const ShortOutlierDoFeed = ({ words = [] }) => (
  <AbsoluteFill>
    <Audio src={path("audio/voz.mp3")} />
    <Audio src={staticFile("aprendayoutube/music/Coding_at_Night.mp3")} volume={MUSIC_VOLUME} />
    <FundoAY>
      <Sequence from={0} durationInFrames={222}>
        <Foto src="criador-duvida" y={510} h={660} rot={-2} />
        <Gancho />
        <Play size={140} style={{ position: "absolute", left: 470, top: 1260 }} />
        <Sfx name="whoosh" atFrame={0} />
        <Sfx name="ding" atFrame={15} />
      </Sequence>
      <Sequence from={232} durationInFrames={276}>
        <Print />
        <Cena size={72} y={320} fundo>FEED PÚBLICO</Cena>
        <Cena size={46} y={1110}>15 VÍDEOS · MEDIANA 11.301</Cena>
        <Sfx name="pop" atFrame={0} />
      </Sequence>
      <Sequence from={508} durationInFrames={240}>
        <Foto src="planejamento" y={490} h={660} rot={2} />
        <Cena size={76} y={330} fundo>PEGUE 4 VÍDEOS</Cena>
        <Cena size={48} y={1190}>ordene as views</Cena>
        <Sfx name="pop" atFrame={0} />
      </Sequence>
      <Sequence from={748} durationInFrames={319}>
        <Foto src="gravando" y={490} h={660} rot={-1} />
        <Cena size={76} y={330} fundo>DIVIDA PELA MEDIANA</Cena>
        <Cena size={48} y={1190}>acima de 2x = candidato</Cena>
        <Sfx name="pop" atFrame={0} />
      </Sequence>
      <Sequence from={1067}>
        <Logo largura={500} coracao={false} style={{ position: "absolute", left: 290, top: 330 }} />
        <Cena size={80} y={850} fundo>QUAL FOI O OUTLIER?</Cena>
        <Cena size={48} y={1080}>salva para testar depois</Cena>
        <Sfx name="ding" atFrame={0} />
      </Sequence>
      <LegendaCurta palavras={words} />
    </FundoAY>
  </AbsoluteFill>
);

export const CapaOutlierDoFeed = () => (
  <FundoAY>
    <Logo largura={430} coracao={false} style={{ position: "absolute", left: 325, top: 330 }} />
    <div style={{ position: "absolute", left: 25, right: 25, top: 880, ...FONT, fontSize: 150, color: MAGENTA, background: AMARELO, borderRadius: 40 }}>SEM FOLGA?</div>
    <Play size={150} style={{ position: "absolute", left: 465, top: 1430 }} />
  </FundoAY>
);
