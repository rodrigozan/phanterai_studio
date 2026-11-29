// Short "CTR baixo" (Aprenda YouTube, 29/11/2026 17:00). Mito vs. Realidade.
// Fatos: support.google.com/youtube/answer/7628154 (metade dos canais e vídeos tem CTR que pode variar entre 2% e 10%;
// vídeos/canais novos ou com menos de 100 views podem variar ainda mais; muitas impressões, como na Página inicial,
// é natural CTR menor; CTR alto com pouca duração média é sinal de clickbait; comparar no longo prazo olhando as origens
// de tráfego; não olhar logo após publicar). Só peças da identidade do canal. Sem mascote, print, IA ou personagem.
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CenaInterna, Forma, FundoAY, LegendaCurta, Logo, Play, Sfx, Texto } from "../components/identidade";
import { AMARELO, BRANCO, FONT, MAGENTA, MUSIC_VOLUME, PLAY, colors } from "../theme";

export const CTR_FPS = 30;
const FPS = CTR_FPS;
const TAIL = 0.9;
const SLUG = "yt-short-2026-11-29-1700-ctr-baixo";
const f = (p) => staticFile(`aprendayoutube/episodes/shorts-reels-tiktok/${SLUG}/${p}`);
const MUSICA = "aprendayoutube/music/CuriousFocus.mp3";
const F = (s) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ESCURO = colors.fundoEscuro;

export const calculateCtrBaixoMetadata = async () => {
  const wj = await fetch(f("audio/words.json")).then((r) => r.json());
  const words = wj.words.map((w) => ({ w: w.w, start: w.s, end: w.e }));
  const end = words[words.length - 1].end;
  return { durationInFrames: Math.ceil((end + TAIL) * FPS), props: { words, endSec: end + TAIL } };
};

// ---------- peças ----------
const mola = (frame, em, cfg = { damping: 11, mass: 0.6 }) => (frame < em ? 0 : spring({ frame: frame - em, fps: FPS, config: cfg }));

const Badge = ({ n, titulo, em = 0 }) => {
  const frame = useCurrentFrame();
  const s = mola(frame, em, { damping: 12, mass: 0.6 });
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 300, display: "flex", alignItems: "center", gap: 28, transform: `translateX(${(1 - s) * -900}px)` }}>
      <Sfx name="pop" atFrame={em} />
      <div style={{ ...FONT, width: 130, height: 130, borderRadius: 65, background: AMARELO, color: MAGENTA, fontSize: 80, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{n}</div>
      <div style={{ ...FONT, fontSize: 70, color: BRANCO, textAlign: "left", textShadow: `0 6px 0 ${ESCURO}` }}>{titulo}</div>
    </div>
  );
};

const Cursor = ({ x, y, clique = false }) => (
  <svg width={70} height={84} viewBox="0 0 24 28" style={{ position: "absolute", left: x, top: y, transform: `scale(${clique ? 0.82 : 1})`, filter: `drop-shadow(0 4px 6px ${ESCURO})` }}>
    <path d="M2 2 L2 22 L7.5 17 L11 26 L14.5 24.5 L11 16 L19 16 Z" fill={BRANCO} stroke={MAGENTA} strokeWidth="1.6" />
  </svg>
);

const Carimbo = ({ em, children, cor = PLAY, y = 900, size = 120, rot = -8 }) => {
  const frame = useCurrentFrame();
  if (frame < em) return null;
  const s = interpolate(frame - em, [0, 6], [2.2, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${s}) rotate(${rot}deg)` }}>
      <div style={{ ...FONT, fontSize: size, color: BRANCO, background: cor, padding: "10px 46px", borderRadius: 30, border: `8px solid ${BRANCO}` }}>{children}</div>
    </div>
  );
};

const PlayDispara = ({ em, x = 445, de = 1500 }) => {
  const frame = useCurrentFrame();
  const t = frame - em;
  if (t < 0 || t > 40) return null;
  const y = interpolate(t, [0, 40], [de, -300], { easing: (v) => v * v });
  return <Play size={190} style={{ position: "absolute", left: x, top: y, transform: `rotate(${t * 9}deg)` }} />;
};

const FormaEstoura = ({ em, y = 860, largura = 760, children }) => {
  const frame = useCurrentFrame();
  const t = frame - em;
  if (t < 0) return null;
  const s = interpolate(t, [0, 5, 12], [0.2, 1.25, 1], clamp);
  const tremor = Math.sin(t * 2.4) * interpolate(t, [0, 20], [14, 2], clamp);
  return <Forma largura={largura} style={{ position: "absolute", left: (1080 - largura) / 2 + tremor, top: y, transform: `scale(${s}) rotate(${tremor / 2}deg)` }}>{children}</Forma>;
};

const Treme = ({ em, ate = 9999, forca = 12, children, style = {} }) => {
  const frame = useCurrentFrame();
  const on = frame >= em && frame < ate;
  const dx = on ? Math.sin(frame * 2.3) * interpolate(frame, [em, em + 20], [forca, 3], clamp) : 0;
  return <div style={{ transform: `translateX(${dx}px) rotate(${dx / 4}deg)`, ...style }}>{children}</div>;
};


// quadro local de uma palavra (t em segundos globais, ini = início da cena)
const em = (t, ini) => F(t) - F(ini);

const Avatar = ({ size = 110, cor = PLAY }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="50" fill={cor} />
    <circle cx="50" cy="38" r="17" fill={BRANCO} />
    <path d="M18 86 C22 62 40 58 50 58 C60 58 78 62 82 86 C64 104 36 104 18 86 Z" fill={BRANCO} />
  </svg>
);


const Capa169 = ({ w = 760, style = {}, children }) => (
  <div style={{ width: w, height: w * 0.5625, borderRadius: 36, background: BRANCO, padding: 18, boxSizing: "border-box", boxShadow: `0 24px 60px ${ESCURO}cc`, ...style }}>
    <div style={{ width: "100%", height: "100%", borderRadius: 24, background: ESCURO, position: "relative", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
      {children || <><Forma largura={w * 0.34} style={{ position: "absolute", right: -30, bottom: -40 }} /><Play size={w * 0.2} /></>}
    </div>
  </div>
);

const Cartao = ({ y, h, children, em: q = 0, style = {} }) => {
  const frame = useCurrentFrame();
  return <div style={{ position: "absolute", left: 90, right: 90, top: y, height: h, borderRadius: 40, background: BRANCO, boxSizing: "border-box", padding: 34, boxShadow: `0 24px 60px ${ESCURO}aa`, transform: `scale(${mola(frame, q)})`, ...style }}>{children}</div>;
};

const Barra = ({ rotulo, v, cor = MAGENTA }) => (
  <div style={{ marginBottom: 30 }}>
    <div style={{ ...FONT, fontSize: 48, color: MAGENTA, textAlign: "left", marginBottom: 12 }}>{rotulo}</div>
    <div style={{ height: 84, borderRadius: 42, background: `${MAGENTA}18`, overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${v * 100}%`, borderRadius: 42, background: cor }} />
    </div>
  </div>
);

// C1 0 s: "NÃO troque sua capa ainda!" (capa 1,0; ainda 1,36)
const Cena1 = () => {
  const frame = useCurrentFrame();
  const ainda = em(1.36, 0);
  const clique = frame >= 20 && frame < 26;
  return (
    <AbsoluteFill style={{ transform: `scale(${interpolate(frame, [0, 8], [1.06, 1], clamp)})` }}>
      <Sfx name="error" atFrame={0} />
      <Sfx name="whoosh" atFrame={0} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 260, display: "flex", justifyContent: "center", transform: `rotate(-4deg) scale(${interpolate(frame, [0, 7], [1.2, 1], clamp)})` }}>
        <div style={{ ...FONT, fontSize: 240, color: MAGENTA, background: AMARELO, padding: "0 50px", borderRadius: 50 }}>NÃO!</div>
      </div>
      <Treme em={0} forca={14} style={{ position: "absolute", left: 160, top: 640 }}><Capa169 /></Treme>
      <div style={{ position: "absolute", left: 250, top: 1130, width: 580, height: 140, borderRadius: 70, background: PLAY, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${clique ? 0.9 : 1})` }}>
        <div style={{ ...FONT, fontSize: 64, color: BRANCO }}>Trocar capa</div>
      </div>
      <Cursor x={interpolate(frame, [2, 20], [940, 700], clamp)} y={interpolate(frame, [2, 20], [1420, 1200], clamp)} clique={clique} />
      <PlayDispara em={6} x={830} />
      <Sfx name="pop" atFrame={20} />
      <Sfx name="error" atFrame={ainda} />
      <Carimbo em={ainda} y={860} size={118}>AINDA NÃO</Carimbo>
      {frame >= ainda ? <AbsoluteFill style={{ background: AMARELO, opacity: interpolate(frame, [ainda, ainda + 6], [0.55, 0], clamp) }} /> : null}
    </AbsoluteFill>
  );
};

// C2 2,0 s: "CTR de três por cento pode ser NORMAL! Faz três checagens... a última pega capa mentirosa!"
const C2 = 2.0;
const Cena2 = () => {
  const frame = useCurrentFrame();
  const normal = em(4.08, C2);
  const tres = em(5.12, C2);
  const ult = em(6.88, C2);
  const mente = em(7.96, C2);
  const pct = interpolate(frame, [0, em(3.04, C2)], [9.9, 3], clamp);
  const sobe = interpolate(frame, [tres - 6, tres + 4], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300 - sobe * 40, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${1 - sobe * 0.28})`, transformOrigin: "top center" }}>
        <div style={{ ...FONT, fontSize: 90, color: BRANCO }}>CTR</div>
        <div style={{ ...FONT, fontSize: 340, color: MAGENTA, background: AMARELO, borderRadius: 70, padding: "0 60px", transform: `rotate(${Math.sin(frame / 7) * 2}deg) scale(${mola(frame, 0, { damping: 8 })})` }}>{Math.round(pct)}%</div>
      </div>
      {frame >= em(2.8, C2) && frame < tres ? (
        <div style={{ position: "absolute", left: 230, top: 900, transform: `scale(${mola(frame, em(2.8, C2), { damping: 8 })}) rotate(${Math.sin(frame / 3) * 4}deg)` }}>
          <Sfx name="whoosh" atFrame={em(2.8, C2)} />
          <Capa169 w={620} />
          <div style={{ position: "absolute", right: -60, top: -60, width: 170, height: 170, borderRadius: 85, background: PLAY, ...FONT, fontSize: 110, color: BRANCO, lineHeight: "170px", transform: `scale(${mola(frame, em(3.68, C2), { damping: 7 })})` }}>?</div>
          <Sfx name="pop" atFrame={em(3.68, C2)} />
        </div>
      ) : null}
      {frame < tres ? <Carimbo em={normal} y={1060} size={96} rot={-6}>pode ser NORMAL</Carimbo> : (
        <div style={{ position: "absolute", left: 90, right: 90, top: 790, display: "flex", justifyContent: "space-between" }}>
          {[0, 1, 2].map((i) => {
            const um = i === 2 && frame >= ult;
            return (
              <div key={i} style={{ width: 260, height: 300, borderRadius: 36, background: um ? AMARELO : BRANCO, opacity: frame >= ult && !um ? 0.45 : 1, transform: `scale(${mola(frame, tres + i * 8) * (um ? 1.16 : 1)}) rotate(${um ? Math.sin(frame / 3) * 3 : 0}deg)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: `0 18px 40px ${ESCURO}` }}>
                <Sfx name="pop" atFrame={tres + i * 8} />
                <div style={{ ...FONT, fontSize: 140, color: MAGENTA }}>{um && frame >= mente ? "?!" : i + 1}</div>
                <div style={{ ...FONT, fontSize: 36, color: MAGENTA }}>checagem</div>
              </div>
            );
          })}
        </div>
      )}
      <Sfx name="pop" atFrame={0} />
      <Sfx name="ding" atFrame={normal} />
      <Sfx name="riser" atFrame={ult} />
      <Sfx name="error" atFrame={mente} />
      <Texto em={mente} y={1180} size={96} fundo={PLAY} rot={3}>capa mentirosa!</Texto>
      {frame >= normal ? <AbsoluteFill style={{ background: AMARELO, opacity: interpolate(frame, [normal, normal + 6], [0.5, 0], clamp) }} /> : null}
    </AbsoluteFill>
  );
};

// C3 9,12 s: "O próprio YouTube diz: metade dos canais e vídeos ... entre dois e dez por cento."
const C3 = 9.08;
const Cena3 = () => {
  const frame = useCurrentFrame();
  const metade = em(10.64, C3);
  const faixa = em(12.88, C3);
  const dois = em(13.6, C3);
  const dez = em(14.16, C3);
  const X = (v) => (v / 14) * 832;
  return (
    <AbsoluteFill>
      <Texto em={0} y={270} size={84}>Central de Ajuda</Texto>
      <Texto em={em(9.6, C3)} y={385} size={96} fundo={AMARELO} rot={-3}>do YouTube</Texto>
      <Cartao y={560} h={340} em={8}>
        <div style={{ ...FONT, fontSize: 46, color: MAGENTA }}>canais e vídeos</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 22, marginTop: 24, justifyItems: "center" }}>
          {[...Array(10)].map((_, i) => (
            <div key={i} style={{ opacity: frame >= metade && i >= 5 ? 0.22 : 1, transform: `scale(${mola(frame, 12 + i * 2) * (frame >= metade + i * 3 && i < 5 ? 1.12 : 1)})` }}>
              <Avatar size={100} cor={frame >= metade + i * 3 && i < 5 ? PLAY : MAGENTA} />
            </div>
          ))}
        </div>
      </Cartao>
      <Texto em={metade} saiEm={faixa - 4} y={950} size={120} fundo={PLAY} rot={3}>METADE</Texto>
      {frame >= faixa ? (
        <Cartao y={940} h={290} em={faixa}>
          <div style={{ ...FONT, fontSize: 40, color: MAGENTA }}>CTR pode variar</div>
          <div style={{ position: "relative", height: 70, marginTop: 34, borderRadius: 35, background: `${MAGENTA}18` }}>
            <div style={{ position: "absolute", top: 0, bottom: 0, left: X(2), width: (X(10) - X(2)) * interpolate(frame, [dois, dez], [0, 1], clamp), borderRadius: 35, background: AMARELO }} />
          </div>
          {[[2, dois], [10, dez]].map(([v, q]) => (
            <div key={v} style={{ position: "absolute", left: 34 + X(v) - 70, width: 140, top: 200, ...FONT, fontSize: 60, color: MAGENTA, transform: `scale(${mola(frame, q, { damping: 9 })})` }}><Sfx name="pop" atFrame={q} />{v}%</div>
          ))}
        </Cartao>
      ) : null}
      <Sfx name="pop" atFrame={8} />
      <Sfx name="whoosh" atFrame={faixa} />
      <FormaEstoura em={dez + 8} y={1240} largura={270}><div style={{ ...FONT, fontSize: 40, color: MAGENTA }}>2% a 10%</div></FormaEstoura>
    </AbsoluteFill>
  );
};

// C4 15,48 s: "Número um: quantas views? Com menos de cem, o CTR pode variar MUITO mais!"
const C4 = 15.48;
const Cena4 = () => {
  const frame = useCurrentFrame();
  const cem = em(18.36, C4);
  const varia = em(19.44, C4);
  const views = Math.floor(interpolate(frame, [em(16.72, C4), cem], [0, 63], clamp));
  const pulos = [2, 14, 5, 11, 3, 13, 6, 9];
  return (
    <AbsoluteFill>
      <Badge n={1} titulo="Quantas views?" em={0} />
      <Cartao y={510} h={360} em={8}>
        <div style={{ ...FONT, fontSize: 48, color: MAGENTA }}>visualizações (exemplo)</div>
        <div style={{ ...FONT, fontSize: 210, color: MAGENTA }}>{views}</div>
      </Cartao>
      <Carimbo em={cem} y={840} size={90} rot={-5}>menos de 100</Carimbo>
      {frame >= varia ? (
        <Cartao y={1040} h={300} em={varia} style={{ background: AMARELO }}>
          <div style={{ ...FONT, fontSize: 46, color: MAGENTA }}>CTR pulando</div>
          <Treme em={varia} forca={22}><div style={{ ...FONT, fontSize: 160, color: MAGENTA }}>{pulos[Math.floor((frame - varia) / 4) % pulos.length]}%</div></Treme>
        </Cartao>
      ) : <Texto em={em(17.52, C4)} y={1120} size={80} fundo={AMARELO} rot={2}>pouca amostra</Texto>}
      <Sfx name="pop" atFrame={8} />
      <Sfx name="riser" atFrame={em(16.72, C4)} />
      <Sfx name="error" atFrame={cem} />
      <Sfx name="whoosh" atFrame={varia} />
    </AbsoluteFill>
  );
};

// C5 21,2 s: piada do Goku (só texto). cinco 22,16; postar 23,36; poder 24,56; treino 25,92
const C5 = 21.2;
const Cena5 = () => {
  const frame = useCurrentFrame();
  const cinco = em(22.16, C5);
  const poder = em(24.56, C5);
  const treino = em(25.92, C5);
  return (
    <AbsoluteFill>
      <Texto em={0} y={280} size={92}>Julgar a capa</Texto>
      <Texto em={cinco} y={400} size={100} fundo={AMARELO} rot={-3}>com 5 min?</Texto>
      {frame < poder ? (
        <>
          <div style={{ position: "absolute", left: 160, top: 640, transform: `scale(${mola(frame, 4)})` }}><Capa169 /></div>
          <Cartao y={1120} h={200} em={cinco}>
            <div style={{ ...FONT, fontSize: 70, color: MAGENTA }}>postado há {Math.min(5, 1 + Math.floor(Math.max(0, frame - cinco) / 6))} min</div>
          </Cartao>
          <Carimbo em={em(23.36, C5)} y={830} size={110}>já?!</Carimbo>
        </>
      ) : (
        <>
          <FormaEstoura em={poder} y={590} largura={640}>
            <div style={{ ...FONT, fontSize: 70, color: MAGENTA }}>poder do<br />Goku</div>
          </FormaEstoura>
          <Cartao y={1190} h={210} em={poder + 4}>
            <Barra rotulo={frame >= treino ? "antes do treino" : "medindo..."} v={frame >= treino ? 0.06 : 0.5 + 0.4 * Math.sin(frame / 2)} cor={PLAY} />
          </Cartao>
        </>
      )}
      <Sfx name="pop" atFrame={4} />
      <Sfx name="error" atFrame={em(23.36, C5)} />
      <Sfx name="ding" atFrame={poder} />
      <Sfx name="error" atFrame={treino} />
    </AbsoluteFill>
  );
};

// C6 26,75 s: origem. público 28,48; vídeo 29,44; página 29,88; impressão 31,28; normal 32,24; CAIR 33,4
const C6 = 26.72;
const Cena6 = () => {
  const frame = useCurrentFrame();
  const inicio = em(29.88, C6);
  const impr = em(31.04, C6);
  const cair = em(33.4, C6);
  const sobe = interpolate(frame, [impr, impr + 30], [0.2, 0.96], clamp);
  const desce = interpolate(frame, [em(32.24, C6), cair + 8], [0.78, 0.3], clamp);
  return (
    <AbsoluteFill>
      <Badge n={2} titulo="De onde veio?" em={0} />
      {frame < impr ? (
        <div style={{ position: "absolute", left: 140, right: 140, top: 520, display: "flex", flexDirection: "column", gap: 26 }}>
          {["Página inicial", "Busca", "Página do canal", "Sugeridos"].map((n, i) => {
            const on = i === 0 && frame >= inicio;
            return (
              <div key={n} style={{ height: 130, borderRadius: 34, background: on ? AMARELO : BRANCO, opacity: frame >= inicio && !on ? 0.45 : 1, display: "flex", alignItems: "center", gap: 26, padding: "0 34px", transform: `translateX(${(1 - mola(frame, 10 + i * 9, { damping: 12 })) * 1200}px) scale(${on ? 1.08 : 1})` }}>
                <Sfx name="pop" atFrame={10 + i * 9} />
                <Play size={70} />
                <div style={{ ...FONT, fontSize: 56, color: MAGENTA }}>{n}</div>
              </div>
            );
          })}
        </div>
      ) : (
        <Cartao y={520} h={560} em={impr}>
          <div style={{ ...FONT, fontSize: 52, color: MAGENTA, marginBottom: 40 }}>Na Página inicial</div>
          <Barra rotulo="Impressões ↑" v={sobe} />
          <Barra rotulo={frame >= cair ? "CTR ↓" : "CTR"} v={desce} cor={PLAY} />
        </Cartao>
      )}
      <Sfx name="whoosh" atFrame={impr} />
      <Sfx name="riser" atFrame={impr} />
      <Sfx name="ding" atFrame={cair} />
      <Carimbo em={cair} y={1180} size={100} rot={-5}>é normal!</Carimbo>
    </AbsoluteFill>
  );
};

// C7 34,2 s: clickbait. clique 35,76; gente 36,24; cedo 36,88; sinal 38,0; clickbait 38,8
const C7 = 34.18;
const Cena7 = () => {
  const frame = useCurrentFrame();
  const clique = em(35.76, C7);
  const gente = em(36.24, C7);
  const cb = em(38.8, C7);
  return (
    <AbsoluteFill>
      <Badge n={3} titulo="Clicou e saiu?" em={0} />
      <Cartao y={500} h={440} em={8}>
        <Barra rotulo="Cliques" v={interpolate(frame, [clique, clique + 14], [0.1, 0.95], clamp)} />
        <Barra rotulo="Tempo assistido" v={interpolate(frame, [clique, em(36.88, C7) + 10], [0.6, 0.12], clamp)} cor={PLAY} />
      </Cartao>
      <div style={{ position: "absolute", left: 90, top: 1000, display: "flex", gap: 40 }}>
        {[0, 1, 2, 3].map((i) => {
          const k = interpolate(frame, [gente + i * 9, gente + 30 + i * 9], [0, 1], clamp);
          return <div key={i} style={{ transform: `scale(${mola(frame, 14 + i * 4)}) translateX(${k * (1100 - i * 120)}px) rotate(${k * 20}deg)` }}><Sfx name="whoosh" atFrame={gente + i * 9} /><Avatar size={190} cor={i % 2 ? AMARELO : PLAY} /></div>;
        })}
      </div>
      <Texto em={em(38.0, C7)} saiEm={cb - 2} y={1240} size={80} fundo={AMARELO} rot={-2}>é sinal de...</Texto>
      <Sfx name="pop" atFrame={8} />
      <Sfx name="ding" atFrame={clique} />
      <Sfx name="error" atFrame={cb} />
      <Carimbo em={cb} y={1050} size={130}>clickbait!</Carimbo>
    </AbsoluteFill>
  );
};

// C8 39,9 s: comparar. compara 40,28; longo 41,48; origem 42,72
const C8 = 39.86;
const Cena8 = () => {
  const frame = useCurrentFrame();
  const longo = em(41.48, C8);
  const origem = em(42.72, C8);
  return (
    <AbsoluteFill>
      <Texto em={0} y={280} size={92}>Compare</Texto>
      <Texto em={longo} y={400} size={96} fundo={AMARELO} rot={-3}>no longo prazo</Texto>
      <div style={{ position: "absolute", left: 90, right: 90, top: 640, display: "flex", flexDirection: "column", gap: 30 }}>
        {[["vídeo 1", "Busca"], ["vídeo 2", "Início"], ["vídeo 3", "Canal"]].map(([v, o], i) => (
          <div key={v} style={{ height: 180, borderRadius: 36, background: BRANCO, display: "flex", alignItems: "center", gap: 30, padding: "0 30px", transform: `translateX(${(1 - mola(frame, 8 + i * 10, { damping: 12 })) * 1200}px)` }}>
            <Sfx name="pop" atFrame={8 + i * 10} />
            <div style={{ width: 200, height: 120, borderRadius: 20, background: MAGENTA, display: "flex", alignItems: "center", justifyContent: "center" }}><Play size={70} /></div>
            <div style={{ ...FONT, fontSize: 52, color: MAGENTA, flex: 1, textAlign: "left" }}>{v}</div>
            <div style={{ ...FONT, fontSize: 48, color: MAGENTA, background: frame >= origem ? AMARELO : `${MAGENTA}14`, borderRadius: 26, padding: "16px 28px", transform: `scale(${frame >= origem ? 1 + 0.12 * mola(frame, origem + i * 5) : 1})` }}>{frame >= origem ? o : "?"}</div>
          </div>
        ))}
      </div>
      <Sfx name="ding" atFrame={origem} />
      <Texto em={origem} y={1290} size={80} fundo={PLAY} rot={2}>olhe a origem</Texto>
    </AbsoluteFill>
  );
};

// C9 44,0 s: CTA. comenta 44,08; CTR 45,12; segue 47,2
const C9 = 43.98;
const Cena9 = () => {
  const frame = useCurrentFrame();
  const texto = "Meu último CTR foi…";
  const n = Math.floor(interpolate(frame, [6, 40], [0, texto.length], clamp));
  return (
    <AbsoluteFill>
      <Logo largura={560} style={{ position: "absolute", left: 260, top: 290, transform: `scale(${1 + 0.03 * Math.sin(frame / 6)})` }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 840, padding: "34px 36px", borderRadius: 36, background: BRANCO }}>
        <div style={{ ...FONT, fontSize: 40, color: `${MAGENTA}99`, textAlign: "left", marginBottom: 12 }}>Adicione um comentário…</div>
        <div style={{ ...FONT, fontSize: 58, color: MAGENTA, textAlign: "left", minHeight: 70 }}>{texto.slice(0, n)}{frame % 16 < 8 ? "|" : ""}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1110, display: "flex", justifyContent: "center", gap: 36 }}>
        {[{ q: em(45.12, C9), t: "__%", c: AMARELO }, { q: em(46.24, C9), t: "nem olhei", c: PLAY }].map((b) => (
          <div key={b.t} style={{ ...FONT, fontSize: 60, padding: "22px 38px", borderRadius: 40, background: b.c, color: b.c === AMARELO ? MAGENTA : BRANCO, transform: `scale(${mola(frame, b.q, { damping: 9 })})` }}>
            <Sfx name="pop" atFrame={b.q} />
            {b.t}
          </div>
        ))}
      </div>
      <Texto em={em(47.2, C9)} y={1300} size={66} fundo={AMARELO} rot={-2}>Segue pra próxima cobaia!</Texto>
    </AbsoluteFill>
  );
};

// início de cada cena em segundos (tempos das palavras em audio/words.json)
const CENAS = [
  [0, Cena1], [C2, Cena2], [C3, Cena3], [C4, Cena4], [C5, Cena5], [C6, Cena6], [C7, Cena7], [C8, Cena8], [C9, Cena9],
];

export const ShortCtrBaixo = ({ words = [] }) => {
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
        <Sequence from={F(5)} durationInFrames={F(C9) - F(5)}>
          <Logo largura={200} coracao={false} style={{ position: "absolute", left: 440, top: 60 }} />
        </Sequence>
        <LegendaCurta palavras={words} y={1500} />
      </FundoAY>
      <Audio src={f("audio/narracao.mp3")} />
      <Audio src={staticFile(MUSICA)} loop volume={MUSIC_VOLUME} />
    </AbsoluteFill>
  );
};

// Capa (still 1080x1920, zona segura y 285–1635): mesma promessa do gancho.
export const CapaCtrBaixo = () => (
  <FundoAY>
    <Logo largura={300} coracao={false} style={{ position: "absolute", left: 390, top: 300 }} />
    <Texto em={-30} y={600} size={110}>CTR de</Texto>
    <Texto em={-30} y={750} size={280} fundo={AMARELO} rot={-3}>3%</Texto>
    <Texto em={-30} y={1120} size={130}>é ruim?</Texto>
    <Texto em={-30} y={1340} size={66} fundo={PLAY}>Não troque a capa ainda</Texto>
    <Texto em={-30} y={1500} size={60}>3 checagens</Texto>
  </FundoAY>
);
