// Short "27 idiomas? Pro seu vídeo em português são 2" (Aprenda YouTube, 02/12/2026 10:00). Estrutura: "um número só"
// (o 27 do anúncio e o 2 que a tabela oficial entrega para quem fala português).
// Fatos: blog.youtube/news-and-events/youtube-auto-dubbing-expressive-speech/ (dublagem automática para todos, biblioteca de
// 27 idiomas, em dezembro mais de 6 milhões de espectadores por dia assistiram 10+ min de conteúdo dublado, dublagens não
// afetam a descoberta do vídeo original, dá para enviar a própria dublagem ou desligar), blog.youtube/creator-and-artist-stories/
// youtube-auto-dubbing-explained/ e support.google.com/youtube/answer/15569972 (tabela: inglês tem 20 idiomas; português tem
// "Inglês* e espanhol"; asterisco = fala expressiva, "nem sempre será usada"; Configurações > Canal > Configurações avançadas >
// Permitir dublagem automática / Revisar manualmente as dublagens antes de publicar).
// Mídia real: prints (Playwright) do blog e da Central de Ajuda + clipes verticais do Pexels (mudos). Sem mascote, sem IA.
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CenaInterna, FundoAY, LegendaCurta, Logo, Play, Sfx, Texto } from "../components/identidade";
import { AMARELO, BRANCO, FONT, MAGENTA, MUSIC_VOLUME, PLAY, colors } from "../theme";

export const DUB_FPS = 30;
const FPS = DUB_FPS;
const TAIL = 1.6;
const SLUG = "yt-short-2026-12-02-1000-dublagem-27-vira-2";
const f = (p) => staticFile(`aprendayoutube/episodes/shorts-reels-tiktok/${SLUG}/${p}`);
const MUSICA = "aprendayoutube/music/Code_and_Coffe.mp3";
const F = (s) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ESCURO = colors.fundoEscuro;
const VERDE = colors.verde;
const em = (t, ini) => F(t) - F(ini);
const mola = (frame, q, cfg = { damping: 11, mass: 0.6 }) => (frame < q ? 0 : spring({ frame: frame - q, fps: FPS, config: cfg }));

export const calculateDublagemMetadata = async () => {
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

// ---------- cenas (tempos em segundos do áudio já com atempo 1,04) ----------
// C1 0 s: "Vinte e sete idiomas? E o seu vídeo em português só pega DOIS! Por quê? Abri a tabela oficial do YouTube..."
const Cena1 = () => {
  const frame = useCurrentFrame();
  const dois = em(3.46, 0);
  const porque = em(4.15, 0);
  const tabela = em(5.0, 0);
  const pt = em(1.85, 0);
  const tremor = frame < dois ? Math.sin(frame * 2.8) * interpolate(frame, [0, 20], [10, 3], clamp) : 0;
  const s27 = interpolate(frame, [0, 8], [1.2, 1], clamp);
  return (
    <AbsoluteFill>
      <Sfx name="riser" atFrame={0} />
      <Sfx name="whoosh" atFrame={0} />
      {frame < dois ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center", transform: `scale(${s27}) rotate(${tremor / 3}deg) translateX(${tremor}px)` }}>
          <div style={{ ...FONT, fontSize: 470, color: MAGENTA, background: AMARELO, padding: "0 60px", borderRadius: 70, boxShadow: `0 20px 0 ${ESCURO}` }}>27</div>
        </div>
      ) : (
        <div style={{ position: "absolute", left: 0, right: 0, top: frame < tabela ? 400 : 290, display: "flex", justifyContent: "center", transform: `scale(${(frame < tabela ? 1 : 0.42) * mola(frame, dois, { damping: 6, mass: 0.5 })})`, transformOrigin: "50% 0%" }}>
          <div style={{ ...FONT, fontSize: 470, color: BRANCO, background: PLAY, padding: "0 70px", borderRadius: 70, border: `10px solid ${BRANCO}`, boxShadow: `0 20px 0 ${ESCURO}` }}>2</div>
        </div>
      )}
      {frame < tabela ? <Texto em={F(0.81)} y={1030} size={120} style={{ whiteSpace: "nowrap" }}>idiomas?</Texto> : null}
      {frame < tabela ? <Pilula em={pt} y={1190} size={58} cor={BRANCO}>seu vídeo em português</Pilula> : null}
      <Flash em={pt} forca={0.3} />
      <Sfx name="pop" atFrame={pt} />
      <Flash em={dois} cor={PLAY} forca={0.5} />
      <Sfx name="error" atFrame={dois} />
      <PlayDispara em={dois} x={820} />
      {frame >= porque && frame < tabela ? (
        <Treme em={porque} forca={14} style={{ position: "absolute", left: 0, right: 0, top: 1300 }}>
          <Texto em={porque} y={0} size={150} fundo={AMARELO} rot={-3} style={{ whiteSpace: "nowrap" }}>POR QUÊ?</Texto>
        </Treme>
      ) : null}
      <Sfx name="pop" atFrame={porque} />
      <Print src="ajuda-tabela-topo.png" em={tabela} x={110} y={730} w={860} rot={-2} zoom={0.05} />
      <Pilula em={tabela + 4} y={600} size={62} rot={-2}>tabela oficial do YouTube</Pilula>
      <Sfx name="ding" atFrame={tabela} />
    </AbsoluteFill>
  );
};

// C2 6,96 s: "A dublagem automática está liberada pra todos, em vinte e sete idiomas! E em dezembro de dois mil e vinte e cinco,
// mais de seis milhões de pessoas por dia viram dez minutos ou mais de vídeo dublado."
const C2 = 6.96;
const Contador = ({ em: q, ate = 6, dur = 40, sufixo = " milhões" }) => {
  const frame = useCurrentFrame();
  if (frame < q) return null;
  const v = interpolate(frame - q, [0, dur], [0, ate], { ...clamp, easing: (x) => 1 - Math.pow(1 - x, 3) });
  const s = mola(frame, q, { damping: 8, mass: 0.6 });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center", transform: `scale(${s})` }}>
      <div style={{ ...FONT, fontSize: 150, color: MAGENTA, background: AMARELO, padding: "6px 44px", borderRadius: 40, whiteSpace: "nowrap", boxShadow: `0 10px 0 ${ESCURO}` }}>+{Math.round(v)}{sufixo}</div>
    </div>
  );
};
const Cena2 = () => {
  const frame = useCurrentFrame();
  const t27 = em(9.77, C2);
  const dez = em(12.4, C2);
  const mi = em(13.6, C2);
  const clipe = em(14.9, C2);
  const viram = em(16.0, C2);
  return (
    <AbsoluteFill>
      <Pilula em={0} y={300} size={72} rot={-2} saiEm={dez}>LIBERADA PRA TODOS</Pilula>
      <Sfx name="pop" atFrame={0} />
      <Print src="blog-27.png" em={em(7.3, C2)} saiEm={dez} x={95} y={440} w={890} rot={-1.5} />
      {frame >= t27 && frame < dez ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, t27, { damping: 7, mass: 0.5 })})` }}>
          <div style={{ ...FONT, fontSize: 190, color: MAGENTA, background: AMARELO, padding: "0 50px", borderRadius: 50, boxShadow: `0 12px 0 ${ESCURO}` }}>27</div>
        </div>
      ) : null}
      <Sfx name="coin" atFrame={t27} />
      <Flash em={t27} forca={0.35} />
      <Print src="blog-6milhoes.png" em={dez} x={95} y={560} w={890} rot={1.5} saiEm={clipe + 20} />
      <Sfx name="whoosh" atFrame={dez} />
      <Contador em={mi} />
      <Sfx name="riser" atFrame={mi} />
      <Clipe src="pessoa-celular.mp4" em={clipe} x={150} y={1010} w={780} h={420} rot={2} de={30} />
      {frame >= viram ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1360, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, viram, { damping: 8, mass: 0.5 })})` }}>
          <div style={{ ...FONT, fontSize: 64, color: BRANCO, background: PLAY, padding: "8px 36px", borderRadius: 40, border: `6px solid ${BRANCO}`, whiteSpace: "nowrap" }}>10 min ou mais, por dia</div>
        </div>
      ) : null}
      <Sfx name="ding" atFrame={viram} />
    </AbsoluteFill>
  );
};

// C3 17,92 s: "Só que vinte e sete é o tamanho da biblioteca! Cada idioma tem a sua lista. Vídeo em inglês? Vinte dublagens!"
const C3 = 17.92;
const Cena3 = () => {
  const frame = useCurrentFrame();
  const biblio = em(19.69, C3);
  const lista = em(21.4, C3);
  const ing = em(22.65, C3);
  const vinte = em(23.4, C3);
  const grade = Array.from({ length: 27 }, (_, i) => i);
  return (
    <AbsoluteFill>
      <Pilula em={0} y={290} size={70} saiEm={lista}>SÓ QUE...</Pilula>
      {frame < ing ? (
        <div style={{ position: "absolute", left: 90, top: 470, width: 900, display: "grid", gridTemplateColumns: "repeat(9, 1fr)", gap: 14 }}>
          {grade.map((i) => {
            const q = 4 + i * 2;
            const s = mola(frame, q, { damping: 9, mass: 0.4 });
            const some = frame >= lista;
            const sumir = some ? interpolate(frame - lista - i, [0, 10], [1, 0], clamp) : 1;
            return <div key={i} style={{ height: 82, borderRadius: 20, background: i % 3 === 0 ? AMARELO : BRANCO, transform: `scale(${s * sumir}) rotate(${(1 - s) * 40}deg)`, opacity: sumir }} />;
          })}
        </div>
      ) : null}
      {frame >= em(18.4, C3) && frame < lista ? (
        <Texto em={em(18.4, C3)} y={920} size={96} fundo={AMARELO} rot={-3} style={{ whiteSpace: "nowrap" }}>27 = biblioteca</Texto>
      ) : null}
      <Sfx name="coin" atFrame={biblio} />
      <Pilula em={lista} y={320} size={70} cor={BRANCO} saiEm={ing + 20}>cada idioma, uma lista</Pilula>
      <Sfx name="pop" atFrame={lista} />
      <Print src="ajuda-linha-ingles.png" em={ing} x={90} y={450} w={900} rot={-1.5} zoom={0.06} />
      <Sfx name="whoosh" atFrame={ing} />
      {frame >= vinte ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1030, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, vinte, { damping: 6, mass: 0.5 })}) rotate(-3deg)` }}>
          <div style={{ ...FONT, fontSize: 330, color: MAGENTA, background: AMARELO, padding: "0 60px", borderRadius: 60, boxShadow: `0 16px 0 ${ESCURO}` }}>20</div>
        </div>
      ) : null}
      <Sfx name="ding" atFrame={vinte} />
      <Flash em={vinte} forca={0.4} />
    </AbsoluteFill>
  );
};

// C4 24,54 s: "Vídeo em português? Duas! Inglês e espanhol. Buffet livre pro gringo, combo de dois pra gente! Plot twist de anime!"
const C4 = 24.54;
const Cena4 = () => {
  const frame = useCurrentFrame();
  const duas = em(25.69, C4);
  const ingl = em(27.0, C4);
  const espa = em(27.6, C4);
  const buffet = em(27.77, C4);
  const combo = em(29.23, C4);
  const plot = em(30.62, C4);
  return (
    <AbsoluteFill>
      <Pilula em={0} y={290} size={66} saiEm={buffet}>vídeo em português?</Pilula>
      <Print src="ajuda-linha-portugues.png" em={em(24.7, C4)} saiEm={buffet} x={100} y={420} w={880} rot={-1.5} zoom={0.08} />
      <Sfx name="pop" atFrame={em(24.7, C4)} />
      {frame >= duas && frame < buffet ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, duas, { damping: 6, mass: 0.5 })}) rotate(-4deg)` }}>
          <div style={{ ...FONT, fontSize: 330, color: BRANCO, background: PLAY, padding: "0 70px", borderRadius: 60, border: `10px solid ${BRANCO}`, boxShadow: `0 16px 0 ${ESCURO}` }}>2</div>
        </div>
      ) : null}
      <Flash em={duas} cor={PLAY} forca={0.45} />
      <Sfx name="error" atFrame={duas} />
      {frame < buffet ? (
        <>
          <Chip em={ingl} x={150} y={1190} size={72} cor={AMARELO}>Inglês</Chip>
          <Chip em={espa} x={560} y={1190} size={72} cor={BRANCO}>Espanhol</Chip>
          <Sfx name="pop" atFrame={ingl} />
          <Sfx name="pop" atFrame={espa} />
        </>
      ) : null}
      {frame >= buffet ? (
        <>
          <Pilula em={buffet} y={300} size={80} cor={BRANCO}>BUFFET (inglês)</Pilula>
          <div style={{ position: "absolute", left: 90, top: 440, width: 900, display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 14 }}>
            {Array.from({ length: 20 }, (_, i) => {
              const s = mola(frame, buffet + 3 + i * 2, { damping: 10, mass: 0.4 });
              return <div key={i} style={{ height: 92, borderRadius: 22, background: i % 2 ? AMARELO : BRANCO, transform: `scale(${s})`, opacity: frame >= plot ? 0.3 : 1 }} />;
            })}
          </div>
          <Sfx name="coin" atFrame={buffet} />
          <Pilula em={combo} y={1000} size={80} cor={PLAY} txt={BRANCO}>COMBO (português)</Pilula>
          <Chip em={combo + 6} x={170} y={1180} size={80} cor={AMARELO}>Inglês</Chip>
          <Chip em={combo + 12} x={570} y={1180} size={80} cor={BRANCO}>Espanhol</Chip>
          <Sfx name="ding" atFrame={combo} />
        </>
      ) : null}
      {frame >= plot ? (
        <>
          <Carimbo em={plot} y={720} size={96} rot={-6} cor={AMARELO} txt={MAGENTA}>PLOT TWIST!</Carimbo>
          <Flash em={plot} cor={PLAY} forca={0.5} />
          <Sfx name="riser" atFrame={plot} />
          <PlayDispara em={plot} x={820} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// C5 32,0 s: "E tem asterisco! A voz expressiva, que copia o tom e a emoção, está marcada no inglês. No espanhol, não.
// E mesmo marcada, nem sempre ela entra!"
const C5 = 32.0;
const Onda = ({ y, cor, amp, vel = 0.3, w = 900, x = 90, plana = false }) => {
  const frame = useCurrentFrame();
  const barras = 30;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: 160, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      {Array.from({ length: barras }, (_, i) => {
        const h = plana ? 10 : 16 + Math.abs(Math.sin(i * 0.7 + frame * vel)) * amp * (0.5 + 0.5 * Math.sin(i * 0.31 + frame * 0.11));
        return <div key={i} style={{ width: 20, height: h, borderRadius: 10, background: cor }} />;
      })}
    </div>
  );
};
const Cena5 = () => {
  const frame = useCurrentFrame();
  const ast = em(32.31, C5);
  const expr = em(33.54, C5);
  const copia = em(35.8, C5);
  const ingl = em(36.54, C5);
  const espa = em(37.39, C5);
  const mesmo = em(38.39, C5);
  const pisca = frame >= mesmo ? (frame - mesmo) % 14 < 8 : true;
  return (
    <AbsoluteFill>
      {frame < expr ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 520, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, 0, { damping: 6, mass: 0.6 })}) rotate(${frame * 3}deg)` }}>
          <div style={{ ...FONT, fontSize: 700, color: AMARELO, textShadow: `0 16px 0 ${ESCURO}`, lineHeight: 1 }}>*</div>
        </div>
      ) : null}
      <Texto em={ast} y={1120} size={150} fundo={AMARELO} rot={-3} saiEm={expr}>asterisco!</Texto>
      <Sfx name="riser" atFrame={0} />
      <Flash em={0} forca={0.4} />
      {frame >= expr ? (
        <>
          <Pilula em={expr} y={290} size={66} saiEm={ingl + 90}>voz expressiva</Pilula>
          <Sfx name="pop" atFrame={expr} />
          <Clipe src="fone-ouvido.mp4" em={expr + 2} x={290} y={400} w={500} h={500} redondo de={20} rot={-3} />
          <Onda y={940} cor="#cfc0c8" amp={0} plana />
          {frame >= copia - 10 ? <Onda y={940} cor={AMARELO} amp={150} vel={0.45} /> : null}
          <Sfx name="ding" atFrame={copia - 10} />
        </>
      ) : null}
      {frame >= ingl ? (
        <>
          <Chip em={ingl} x={110} y={1180} size={70} cor={AMARELO}>Inglês</Chip>
          <div style={{ position: "absolute", left: 420, top: 1160, transform: `scale(${mola(frame, ingl + 4)})` }}><Marca size={96} /></div>
          <Sfx name="ding" atFrame={ingl} />
        </>
      ) : null}
      {frame >= espa ? (
        <>
          <Chip em={espa} x={560} y={1180} size={70} cor={BRANCO}>Espanhol</Chip>
          <div style={{ position: "absolute", left: 910, top: 1160, transform: `scale(${mola(frame, espa + 4)})` }}><Xis size={96} /></div>
          <Sfx name="error" atFrame={espa} />
        </>
      ) : null}
      {frame >= mesmo ? (
        <>
          <Carimbo em={mesmo} y={1290} size={64} rot={-3} cor={BRANCO} txt={MAGENTA}>nem sempre entra</Carimbo>
          <div style={{ position: "absolute", left: 360, top: 1060, opacity: pisca ? 1 : 0.2 }}><span style={{ ...FONT, fontSize: 90, color: AMARELO }}>*</span></div>
          <Sfx name="pop" atFrame={mesmo} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// C6 40,62 s: "Mas o controle é seu! Em Configurações, Canal, Configurações avançadas, dá pra revisar a dublagem antes de publicar,
// desligar, ou mandar a sua própria! E o YouTube diz que a dublagem não prejudica o seu vídeo original."
const C6 = 40.62;
const Cena6 = () => {
  const frame = useCurrentFrame();
  const conf = em(42.08, C6);
  const canal = em(43.08, C6);
  const avan = em(43.69, C6);
  const rev = em(45.54, C6);
  const desl = em(47.65, C6);
  const mand = em(48.46, C6);
  const yt = em(49.88, C6);
  const prej = em(51.15, C6);
  return (
    <AbsoluteFill>
      <Pilula em={0} y={290} size={78} rot={-2} saiEm={yt}>O CONTROLE É SEU!</Pilula>
      <Sfx name="coin" atFrame={0} />
      {frame < yt ? (
        <>
          {frame >= conf ? <Chip em={conf} x={70} y={450} size={44} cor={BRANCO}>Configurações</Chip> : null}
          {frame >= canal ? <div style={{ position: "absolute", left: 420, top: 440, transform: `scale(${mola(frame, canal)})` }}><Seta /></div> : null}
          {frame >= canal ? <Chip em={canal} x={500} y={450} size={44} cor={BRANCO}>Canal</Chip> : null}
          {frame >= avan ? <div style={{ position: "absolute", left: 70, top: 535, transform: `scale(${mola(frame, avan)})` }}><Seta /></div> : null}
          {frame >= avan ? <Chip em={avan} x={150} y={545} size={44} cor={AMARELO}>Configurações avançadas</Chip> : null}
          <Sfx name="pop" atFrame={conf} />
          <Sfx name="pop" atFrame={canal} />
          <Sfx name="pop" atFrame={avan} />
          <Print src="ajuda-revisar.png" em={em(44.9, C6)} saiEm={yt} x={90} y={660} w={900} rot={1.5} zoom={0.05} />
          <Opcao rotulo="Revisar antes de publicar" ligado em={rev} y={1000} marcaEm={rev + 6} />
          <Opcao rotulo="Desligar a dublagem" ligado={false} em={desl - 6} y={1180} marcaEm={desl} />
          <Opcao rotulo="Enviar a sua própria" ligado em={mand - 6} y={1360} marcaEm={mand} />
          <Sfx name="ding" atFrame={rev + 6} />
          <Sfx name="error" atFrame={desl} />
          <Sfx name="ding" atFrame={mand} />
        </>
      ) : (
        <>
          <Print src="blog-sem-impacto.png" em={yt} x={110} y={420} w={860} rot={-1.5} />
          <Sfx name="whoosh" atFrame={yt} />
          {frame >= prej ? (
            <>
              <Carimbo em={prej} y={1000} size={86} rot={-5} cor={VERDE} txt={ESCURO}>SEM PREJUÍZO</Carimbo>
              <div style={{ position: "absolute", left: 0, right: 0, top: 1170, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, prej + 4, { damping: 7 })})` }}><Marca size={190} /></div>
              <Sfx name="coin" atFrame={prej} />
              <Flash em={prej} cor={VERDE} forca={0.3} />
            </>
          ) : null}
        </>
      )}
    </AbsoluteFill>
  );
};

// C7 52,85 s: "Qual idioma você queria na lista? Comenta aqui!"
const C7 = 52.85;
const Cena7 = () => {
  const frame = useCurrentFrame();
  const lista = em(53.92, C7);
  const coment = em(54.46, C7);
  const idiomas = ["日本語", "Deutsch", "Français", "Español", "हिन्दी", "Italiano"];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, 0)})` }}>
        <Logo largura={470} />
      </div>
      <Clipe src="pessoas-mundo.mp4" em={4} x={190} y={790} w={700} h={430} de={40} rot={-2} />
      <Texto em={6} y={1230} size={70} style={{ whiteSpace: "nowrap" }}>qual idioma você queria?</Texto>
      {idiomas.map((t, i) => (
        <Chip key={t} em={lista + i * 3} x={[60, 400, 730, 90, 440, 740][i]} y={[730, 700, 745, 1150, 1180, 1140][i]} size={44} cor={i % 2 ? BRANCO : AMARELO} rot={[-8, 5, -4, 6, -6, 4][i]}>{t}</Chip>
      ))}
      <Sfx name="pop" atFrame={lista} />
      {frame >= coment ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1310, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, coment, { damping: 8 })})` }}>
          <div style={{ ...FONT, fontSize: 72, color: MAGENTA, background: AMARELO, padding: "10px 46px", borderRadius: 40, boxShadow: `0 8px 0 ${ESCURO}` }}>comenta aqui!</div>
        </div>
      ) : null}
      <Sfx name="ding" atFrame={coment} />
    </AbsoluteFill>
  );
};

const CENAS = [[0, Cena1], [C2, Cena2], [C3, Cena3], [C4, Cena4], [C5, Cena5], [C6, Cena6], [C7, Cena7]];

export const ShortDublagem27 = ({ words = [] }) => {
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

// Capa (still 1080x1920, zona segura y 285–1635): o 27 riscado e o 2.
export const CapaDublagem27 = () => (
  <FundoAY>
    <Logo largura={300} coracao={false} style={{ position: "absolute", left: 390, top: 300 }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 640, display: "flex", justifyContent: "center", alignItems: "center", gap: 36 }}>
      <div style={{ position: "relative" }}>
        <div style={{ ...FONT, fontSize: 250, color: MAGENTA, background: AMARELO, padding: "0 40px", borderRadius: 60, opacity: 0.85 }}>27</div>
        <div style={{ position: "absolute", left: -20, right: -20, top: "48%", height: 22, background: PLAY, borderRadius: 12, transform: "rotate(-8deg)" }} />
      </div>
      <Seta size={90} />
      <div style={{ ...FONT, fontSize: 330, color: BRANCO, background: PLAY, padding: "0 50px", borderRadius: 70, border: `10px solid ${BRANCO}` }}>2</div>
    </div>
    <Texto em={-30} y={1180} size={120} fundo={AMARELO} rot={-3} style={{ whiteSpace: "nowrap" }}>PLOT TWIST?!</Texto>
  </FundoAY>
);
