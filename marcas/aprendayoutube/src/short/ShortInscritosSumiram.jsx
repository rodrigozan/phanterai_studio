// Short "Inscritos sumiram" (Aprenda YouTube, 30/11/2026 10:00). Estrutura: investigação (enigma com suspeitos).
// Fatos: support.google.com/youtube/answer/6392782 (YouTube não desinscreve espectadores: "in every case we've looked at";
// a lista de inscritos recentes só mostra inscrições públicas, privadas por padrão; quedas vêm de cancelamentos normais,
// remoção de spam (com alerta no YouTube Studio) e de contas encerradas; contas encerradas aparecem no YouTube Analytics)
// e support.google.com/youtube/answer/6051134 (verificação regular; spam e contas encerradas não contam e não afetam
// visualizações nem tempo de exibição). Só peças da identidade do canal. Sem mascote, print, IA ou personagem.
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CenaInterna, Forma, FundoAY, LegendaCurta, Logo, Play, Sfx, Texto } from "../components/identidade";
import { AMARELO, BRANCO, FONT, MAGENTA, MUSIC_VOLUME, PLAY, colors } from "../theme";

export const ISU_FPS = 30;
const FPS = ISU_FPS;
const TAIL = 0.9;
const SLUG = "yt-short-2026-11-30-1000-inscritos-sumiram";
const f = (p) => staticFile(`aprendayoutube/episodes/shorts-reels-tiktok/${SLUG}/${p}`);
const MUSICA = "aprendayoutube/music/Coding_at_Night.mp3";
const F = (s) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ESCURO = colors.fundoEscuro;
const CINZA = "#B9A3B0";

export const calculateInscritosSumiramMetadata = async () => {
  const wj = await fetch(f("audio/words.json")).then((r) => r.json());
  const words = wj.words.map((w) => ({ w: w.w, start: w.s, end: w.e }));
  const end = words[words.length - 1].end;
  return { durationInFrames: Math.ceil((end + TAIL) * FPS), props: { words, endSec: end + TAIL } };
};

// ---------- peças ----------
const mola = (frame, em, cfg = { damping: 11, mass: 0.6 }) => (frame < em ? 0 : spring({ frame: frame - em, fps: FPS, config: cfg }));
const em = (t, ini) => F(t) - F(ini);
const fmt = (n) => n.toLocaleString("pt-BR");

const Carimbo = ({ em: q, children, cor = PLAY, y = 900, size = 120, rot = -8 }) => {
  const frame = useCurrentFrame();
  if (frame < q) return null;
  const s = interpolate(frame - q, [0, 6], [2.2, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${s}) rotate(${rot}deg)` }}>
      <div style={{ ...FONT, fontSize: size, color: BRANCO, background: cor, padding: "10px 46px", borderRadius: 30, border: `8px solid ${BRANCO}` }}>{children}</div>
    </div>
  );
};

const PlayDispara = ({ em: q, x = 445, de = 1500 }) => {
  const frame = useCurrentFrame();
  const t = frame - q;
  if (t < 0 || t > 40) return null;
  const y = interpolate(t, [0, 40], [de, -300], { easing: (v) => v * v });
  return <Play size={190} style={{ position: "absolute", left: x, top: y, transform: `rotate(${t * 9}deg)` }} />;
};

const FormaEstoura = ({ em: q, y = 860, largura = 760, children }) => {
  const frame = useCurrentFrame();
  const t = frame - q;
  if (t < 0) return null;
  const s = interpolate(t, [0, 5, 12], [0.2, 1.25, 1], clamp);
  const tremor = Math.sin(t * 2.4) * interpolate(t, [0, 20], [14, 2], clamp);
  return <Forma largura={largura} style={{ position: "absolute", left: (1080 - largura) / 2 + tremor, top: y, transform: `scale(${s}) rotate(${tremor / 2}deg)` }}>{children}</Forma>;
};

const Treme = ({ em: q, forca = 12, children, style = {} }) => {
  const frame = useCurrentFrame();
  const dx = frame >= q ? Math.sin(frame * 2.3) * interpolate(frame, [q, q + 20], [forca, 3], clamp) : 0;
  return <div style={{ transform: `translateX(${dx}px) rotate(${dx / 4}deg)`, ...style }}>{children}</div>;
};

const Avatar = ({ size = 110, cor = PLAY, rosto = true }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="50" cy="50" r="50" fill={cor} />
    {rosto ? <><circle cx="50" cy="38" r="17" fill={BRANCO} /><path d="M18 86 C22 62 40 58 50 58 C60 58 78 62 82 86 C64 104 36 104 18 86 Z" fill={BRANCO} /></> : null}
  </svg>
);

const Lupa = ({ size = 260 }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <circle cx="40" cy="40" r="28" fill={`${BRANCO}55`} stroke={AMARELO} strokeWidth="9" />
    <rect x="60" y="58" width="14" height="40" rx="6" fill={AMARELO} transform="rotate(-45 67 78)" />
  </svg>
);

const Cartao = ({ y, h, children, em: q = 0, style = {} }) => {
  const frame = useCurrentFrame();
  return <div style={{ position: "absolute", left: 90, right: 90, top: y, height: h, borderRadius: 40, background: BRANCO, boxSizing: "border-box", padding: 34, boxShadow: `0 24px 60px ${ESCURO}aa`, transform: `scale(${mola(frame, q)})`, ...style }}>{children}</div>;
};

const Ficha = ({ n, titulo, em: q = 0 }) => {
  const frame = useCurrentFrame();
  const s = mola(frame, q, { damping: 12, mass: 0.6 });
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 290, display: "flex", alignItems: "center", gap: 24, transform: `translateX(${(1 - s) * -900}px)` }}>
      <Sfx name="pop" atFrame={q} />
      <div style={{ ...FONT, fontSize: 44, color: MAGENTA, background: AMARELO, borderRadius: 24, padding: "14px 24px", flexShrink: 0 }}>SUSPEITO {n}</div>
      <div style={{ ...FONT, fontSize: 64, color: BRANCO, textAlign: "left", textShadow: `0 6px 0 ${ESCURO}` }}>{titulo}</div>
    </div>
  );
};

const BotaoInscrito = ({ inscrito, style = {} }) => (
  <div style={{ ...FONT, fontSize: 46, padding: "18px 34px", borderRadius: 50, background: inscrito ? `${MAGENTA}22` : PLAY, color: inscrito ? MAGENTA : BRANCO, ...style }}>{inscrito ? "Inscrito ✓" : "Inscrever-se"}</div>
);

// C1 0 s: "O YouTube tá roubando seus inscritos?!" (YouTube 0,32; roubando 0,84; inscritos 1,52)
const Cena1 = () => {
  const frame = useCurrentFrame();
  const roub = em(0.84, 0);
  const insc = em(1.52, 0);
  const n = Math.round(interpolate(frame, [0, 70], [1248, 1191], clamp));
  return (
    <AbsoluteFill style={{ transform: `scale(${interpolate(frame, [0, 8], [1.15, 1], clamp)})` }}>
      <Sfx name="error" atFrame={0} />
      <Sfx name="whoosh" atFrame={0} />
      <Treme em={0} forca={16} style={{ position: "absolute", left: 120, right: 120, top: 300 }}>
        <div style={{ borderRadius: 44, background: BRANCO, padding: "26px 30px", boxShadow: `0 24px 60px ${ESCURO}` }}>
          <div style={{ ...FONT, fontSize: 46, color: MAGENTA }}>inscritos (exemplo)</div>
          <div style={{ ...FONT, fontSize: 210, color: PLAY }}>{fmt(n)}</div>
          <div style={{ ...FONT, fontSize: 64, color: PLAY }}>▼ {fmt(1248 - n)}</div>
        </div>
      </Treme>
      {[0, 1, 2, 3, 4].map((i) => {
        const k = interpolate(frame, [4 + i * 6, 34 + i * 6], [0, 1], clamp);
        return <div key={i} style={{ position: "absolute", left: 120 + i * 180, top: 1150 - k * 1300, transform: `rotate(${k * 40 * (i % 2 ? 1 : -1)}deg)`, opacity: 1 - k * 0.3 }}><Avatar size={150} cor={i % 2 ? AMARELO : PLAY} /></div>;
      })}
      <PlayDispara em={2} x={820} />
      <Sfx name="pop" atFrame={roub} />
      <Carimbo em={roub} y={860} size={150} cor={AMARELO} rot={-6}><span style={{ color: MAGENTA }}>ROUBANDO?!</span></Carimbo>
      <Sfx name="riser" atFrame={insc} />
      {frame >= roub ? <AbsoluteFill style={{ background: AMARELO, opacity: interpolate(frame, [roub, roub + 6], [0.55, 0], clamp) }} /> : null}
    </AbsoluteFill>
  );
};

// C2 2,6 s: "O número caiu do nada? Bora investigar... o culpado não é quem você pensa!"
const C2 = 2.6;
const Cena2 = () => {
  const frame = useCurrentFrame();
  const caiu = em(3.04, C2);
  const bora = em(4.32, C2);
  const culp = em(5.68, C2);
  const nao = em(6.4, C2);
  const pts = [80, 120, 150, 190, 215, 240, 250, 140];
  const vis = interpolate(frame, [0, caiu + 10], [2, pts.length], clamp);
  const path = pts.slice(0, Math.ceil(vis)).map((v, i) => `${i ? "L" : "M"} ${i * 110} ${300 - v}`).join(" ");
  return (
    <AbsoluteFill>
      {frame < bora ? (
        <Cartao y={420} h={520}>
          <div style={{ ...FONT, fontSize: 50, color: MAGENTA }}>Inscritos</div>
          <svg width={800} height={340} viewBox="0 0 780 320" style={{ marginTop: 30 }}>
            <path d={path} stroke={frame >= caiu ? PLAY : MAGENTA} strokeWidth="14" fill="none" strokeLinejoin="round" strokeLinecap="round" />
          </svg>
        </Cartao>
      ) : frame < culp ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 480, display: "flex", justifyContent: "center", transform: `translateX(${Math.sin((frame - bora) / 5) * 200}px) scale(${mola(frame, bora, { damping: 8 })})` }}>
          <Lupa size={420} />
        </div>
      ) : (
        <div style={{ position: "absolute", left: 80, right: 80, top: 450, display: "flex", justifyContent: "space-between" }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 280, height: 420, borderRadius: 36, background: i === 1 && frame >= nao ? AMARELO : BRANCO, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 20, transform: `scale(${mola(frame, culp + i * 5)}) rotate(${frame >= nao ? Math.sin(frame / 3 + i) * 4 : 0}deg)`, boxShadow: `0 18px 40px ${ESCURO}` }}>
              <Sfx name="pop" atFrame={culp + i * 5} />
              <div style={{ width: 180, height: 180, borderRadius: 90, background: MAGENTA, ...FONT, fontSize: 130, color: AMARELO, lineHeight: "180px" }}>?</div>
              <div style={{ ...FONT, fontSize: 38, color: MAGENTA }}>suspeito {i + 1}</div>
            </div>
          ))}
        </div>
      )}
      <Texto em={caiu} saiEm={bora - 4} y={1020} size={110} fundo={PLAY} rot={-3}>do nada?</Texto>
      <Texto em={bora} saiEm={culp - 2} y={1000} size={96} fundo={AMARELO} rot={2}>investigar...</Texto>
      <Sfx name="error" atFrame={caiu} />
      <Sfx name="whoosh" atFrame={bora} />
      <Sfx name="ding" atFrame={nao} />
      <Carimbo em={nao} y={1000} size={64} rot={-4}>não é quem você pensa!</Carimbo>
      {frame >= bora ? <AbsoluteFill style={{ background: AMARELO, opacity: interpolate(frame, [bora, bora + 6], [0.5, 0], clamp) }} /> : null}
    </AbsoluteFill>
  );
};

// C3 8,16 s: suspeito 1, o YouTube. próprio 9,6; Central 11,2; investigou 12,32; caso 13,28; não 14,8; ninguém 15,68
const C3 = 8.16;
const Cena3 = () => {
  const frame = useCurrentFrame();
  const yt = em(10.0, C3);
  const central = em(11.2, C3);
  const inv = em(12.32, C3);
  const nao = em(14.8, C3);
  const ning = em(15.68, C3);
  return (
    <AbsoluteFill>
      <Ficha n={1} titulo="o YouTube" em={0} />
      {frame < central ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, 4, { damping: 9 }) * (0.7 + 0.3 * mola(frame, yt, { damping: 6 }))})` }}>
          <Treme em={yt} forca={18}><Play size={420} /></Treme>
          <Sfx name="pop" atFrame={yt} />
          <Sfx name="pop" atFrame={4} />
        </div>
      ) : (
        <Cartao y={520} h={620} em={central}>
          <div style={{ ...FONT, fontSize: 52, color: MAGENTA }}>Central de Ajuda</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 30 }}>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} style={{ height: 96, borderRadius: 24, background: `${MAGENTA}12`, display: "flex", alignItems: "center", padding: "0 26px", gap: 20, transform: `translateX(${(1 - mola(frame, inv + i * 6, { damping: 12 })) * 1100}px)` }}>
                <Sfx name="pop" atFrame={inv + i * 6} />
                <div style={{ ...FONT, fontSize: 44, color: MAGENTA, flex: 1, textAlign: "left" }}>caso #{i + 1}</div>
                <div style={{ ...FONT, fontSize: 40, color: MAGENTA, background: frame >= nao + i * 4 ? AMARELO : `${MAGENTA}18`, borderRadius: 20, padding: "8px 20px" }}>{frame >= nao + i * 4 ? "ninguém" : "investigando"}</div>
              </div>
            ))}
          </div>
        </Cartao>
      )}
      <Texto em={em(12.88, C3)} saiEm={nao - 2} y={1200} size={90} fundo={AMARELO} rot={2}>cada caso</Texto>
      <Sfx name="whoosh" atFrame={central} />
      <Sfx name="error" atFrame={ning} />
      <Carimbo em={ning} y={1200} size={76} cor={MAGENTA} rot={-5}>INOCENTE</Carimbo>
    </AbsoluteFill>
  );
};

// C4 16,64 s: suspeito 2, a lista. inscrito 18,16; sumiu 18,56; lista 19,48; mostra 20,48; PÚBLICA 21,36; padrão 22,32; privado 22,8
const C4 = 16.64;
const Cena4 = () => {
  const frame = useCurrentFrame();
  const sumiu = em(18.56, C4);
  const pub = em(21.36, C4);
  const priv = em(22.8, C4);
  const nomes = ["@ana", "@joao", "@bia", "@leo"];
  const chave = frame >= priv ? 0 : frame >= pub ? 1 : 0.5;
  return (
    <AbsoluteFill>
      <Ficha n={2} titulo="a sua lista" em={0} />
      {frame < pub ? (
        <Cartao y={480} h={640} em={6}>
          <div style={{ ...FONT, fontSize: 48, color: MAGENTA, marginBottom: 24 }}>Inscritos recentes</div>
          {nomes.map((n, i) => {
            const some = i === 2 ? interpolate(frame, [sumiu, sumiu + 12], [0, 1], clamp) : 0;
            return (
              <div key={n} style={{ height: 104, display: "flex", alignItems: "center", gap: 24, marginBottom: 14, opacity: 1 - some, transform: `translateX(${some * 600}px) scale(${mola(frame, 10 + i * 5)})` }}>
                <Avatar size={84} cor={i % 2 ? AMARELO : PLAY} />
                <div style={{ ...FONT, fontSize: 50, color: MAGENTA, flex: 1, textAlign: "left" }}>{n}</div>
              </div>
            );
          })}
        </Cartao>
      ) : (
        <Cartao y={500} h={460} em={pub}>
          <div style={{ ...FONT, fontSize: 48, color: MAGENTA }}>Minhas inscrições</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 30, marginTop: 70 }}>
            <div style={{ ...FONT, fontSize: 56, color: frame >= priv ? MAGENTA : `${MAGENTA}55` }}>privada</div>
            <div style={{ width: 220, height: 110, borderRadius: 55, background: frame >= priv ? CINZA : PLAY, position: "relative" }}>
              <div style={{ position: "absolute", top: 10, left: interpolate(chave, [0, 1], [10, 120]), width: 90, height: 90, borderRadius: 45, background: BRANCO }} />
            </div>
            <div style={{ ...FONT, fontSize: 56, color: frame >= priv ? `${MAGENTA}55` : MAGENTA }}>pública</div>
          </div>
          <div style={{ ...FONT, fontSize: 44, color: MAGENTA, marginTop: 50, opacity: frame >= priv ? 1 : 0 }}>🔒 padrão</div>
        </Cartao>
      )}
      <Texto em={sumiu} saiEm={pub - 2} y={1200} size={110} fundo={PLAY} rot={-3}>sumiu?</Texto>
      <Sfx name="whoosh" atFrame={sumiu} />
      <Sfx name="ding" atFrame={pub} />
      <Sfx name="error" atFrame={priv} />
      <Carimbo em={priv} y={1070} size={96} cor={MAGENTA} rot={-5}>privado por padrão</Carimbo>
    </AbsoluteFill>
  );
};

// C5 23,76 s: revelação. foi 24,32; Tira 25,04; máscara 25,36; SPAM 26,6; encerrada 27,6; Episódio 28,56; Scooby 29,84
const C5 = 23.76;
const Cena5 = () => {
  const frame = useCurrentFrame();
  const foi = em(24.32, C5);
  const tira = em(25.04, C5);
  const spam = em(26.6, C5);
  const enc = em(27.6, C5);
  const ep = em(28.56, C5);
  const sobe = interpolate(frame, [tira + 4, spam], [0, 1], clamp);
  return (
    <AbsoluteFill>
      {frame < ep ? (
        <>
          <Texto em={foi} y={290} size={110} fundo={AMARELO} rot={-3}>quem foi?</Texto>
          <Cartao y={560} h={560} em={0} style={{ overflow: "hidden" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 30, alignItems: "center", justifyContent: "center", height: "100%" }}>
              <div style={{ ...FONT, fontSize: 110, color: BRANCO, background: PLAY, borderRadius: 30, padding: "6px 40px", transform: `scale(${mola(frame, spam, { damping: 7 })})` }}>SPAM</div>
              <div style={{ ...FONT, fontSize: 76, color: MAGENTA, background: `${MAGENTA}18`, borderRadius: 30, padding: "10px 34px", transform: `scale(${mola(frame, enc, { damping: 7 })})` }}>conta encerrada</div>
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, transform: `translateY(${-sobe * 640}px) rotate(${sobe * -12}deg)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Forma largura={720}><div style={{ ...FONT, fontSize: 200, color: MAGENTA }}>?</div></Forma>
            </div>
          </Cartao>
          <Sfx name="riser" atFrame={tira} />
          <Sfx name="error" atFrame={spam} />
          <Sfx name="pop" atFrame={enc} />
          {frame >= spam ? <AbsoluteFill style={{ background: AMARELO, opacity: interpolate(frame, [spam, spam + 6], [0.5, 0], clamp) }} /> : null}
        </>
      ) : (
        <>
          <Sfx name="ding" atFrame={ep} />
          <FormaEstoura em={ep} y={600} largura={760}>
            <div style={{ ...FONT, fontSize: 64, color: MAGENTA }}>episódio clássico<br />do Scooby-Doo!</div>
          </FormaEstoura>
          <Texto em={em(29.84, C5)} y={1190} size={90} fundo={PLAY} rot={3}>tirou a máscara!</Texto>
        </>
      )}
    </AbsoluteFill>
  );
};

// C6 30,72 s: verificação. contas 31,88; sempre 32,24; Spam 33,04; contagem 34,88; gente 36,12; cancelou 36,64; normal 37,72
const C6 = 30.72;
const Cena6 = () => {
  const frame = useCurrentFrame();
  const spam = em(33.04, C6);
  const cont = em(34.88, C6);
  const gente = em(35.76, C6);
  const canc = em(36.64, C6);
  const normal = em(37.72, C6);
  const scan = interpolate(frame, [6, spam], [0, 1], clamp);
  const tipos = ["ok", "spam", "ok", "ok", "fechada", "ok", "spam", "ok", "ok"];
  const saiu = (i) => (tipos[i] !== "ok" ? interpolate(frame, [cont - 10 + i * 2, cont + 8 + i * 2], [0, 1], clamp) : 0);
  const n = Math.round(interpolate(frame, [cont - 10, cont + 16], [9, 6], clamp));
  return (
    <AbsoluteFill>
      <Texto em={0} y={280} size={84}>O YouTube confere</Texto>
      <Texto em={em(32.24, C6)} saiEm={gente - 2} y={395} size={92} fundo={AMARELO} rot={-3}>sempre</Texto>
      {frame < gente ? (
        <Cartao y={540} h={720} em={4}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 26, justifyItems: "center" }}>
            {tipos.map((t, i) => {
              const marcado = t !== "ok" && frame >= spam + i;
              const k = saiu(i);
              return (
                <div key={i} style={{ position: "relative", transform: `translateY(${-k * 900}px) rotate(${k * 30}deg) scale(${mola(frame, 6 + i * 2)})`, opacity: 1 - k }}>
                  <Avatar size={150} cor={marcado ? (t === "spam" ? PLAY : CINZA) : MAGENTA} />
                  {marcado ? <div style={{ position: "absolute", left: -10, right: -10, bottom: -14, ...FONT, fontSize: 30, color: MAGENTA, background: AMARELO, borderRadius: 14 }}>{t}</div> : null}
                </div>
              );
            })}
          </div>
          <div style={{ position: "absolute", left: 20, right: 20, top: 20 + scan * 560, height: 12, borderRadius: 6, background: AMARELO, opacity: frame < spam + 10 ? 0.9 : 0, boxShadow: `0 0 30px ${AMARELO}` }} />
          <div style={{ ...FONT, fontSize: 56, color: MAGENTA, position: "absolute", left: 0, right: 0, bottom: 30 }}>contagem: {n}</div>
          <Sfx name="riser" atFrame={6} />
          <Sfx name="error" atFrame={spam} />
          <Sfx name="whoosh" atFrame={cont - 6} />
        </Cartao>
      ) : (
        <Cartao y={560} h={480} em={gente}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 40 }}>
            <Avatar size={190} cor={AMARELO} />
            <BotaoInscrito inscrito={frame < canc} style={{ transform: `scale(${frame >= canc && frame < canc + 5 ? 0.9 : 1})` }} />
          </div>
          <Sfx name="pop" atFrame={canc} />
        </Cartao>
      )}
      <Sfx name="ding" atFrame={normal} />
      <Carimbo em={normal} y={1120} size={120} cor={MAGENTA} rot={-5}>normal!</Carimbo>
    </AbsoluteFill>
  );
};

// C7 38,4 s: prova. prova 38,64; Analytics 39,84; encerradas 41,28; spam 42,56; alerta 43,52; Studio 44,0
const C7 = 38.4;
const Cena7 = () => {
  const frame = useCurrentFrame();
  const an = em(39.84, C7);
  const enc = em(41.28, C7);
  const spam = em(42.56, C7);
  const alerta = em(43.52, C7);
  return (
    <AbsoluteFill>
      <PlayDispara em={0} x={100} />
      <Texto em={0} y={280} size={110} fundo={AMARELO} rot={-3}>a prova</Texto>
      <Cartao y={520} h={560} em={8}>
        <div style={{ ...FONT, fontSize: 50, color: MAGENTA, textAlign: "left" }}>Analytics · Inscritos</div>
        {[["Novos inscritos", "+12"], ["Cancelaram", "−4"], ["Contas encerradas", "−3"]].map(([r, v], i) => {
          const on = i === 2 && frame >= enc;
          return (
            <div key={r} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 26, padding: "18px 24px", borderRadius: 22, background: on ? AMARELO : `${MAGENTA}10`, transform: `translateX(${(1 - mola(frame, Math.max(14, an - 18) + i * 8, { damping: 12 })) * 1100}px) scale(${on ? 1.05 : 1})` }}>
              <Sfx name="pop" atFrame={Math.max(14, an - 18) + i * 8} />
              <div style={{ ...FONT, fontSize: 46, color: MAGENTA }}>{r}</div>
              <div style={{ ...FONT, fontSize: 50, color: i ? PLAY : MAGENTA }}>{v}</div>
            </div>
          );
        })}
        <div style={{ ...FONT, fontSize: 30, color: `${MAGENTA}88`, marginTop: 20 }}>(números de exemplo)</div>
      </Cartao>
      {frame >= spam ? (
        <div style={{ position: "absolute", left: 90, right: 90, top: 1130, borderRadius: 34, background: BRANCO, padding: "26px 30px", display: "flex", alignItems: "center", gap: 24, boxShadow: `0 20px 50px ${ESCURO}`, transform: `translateY(${(1 - mola(frame, spam, { damping: 12 })) * 600}px)` }}>
          <div style={{ width: 96, height: 96, borderRadius: 48, background: PLAY, ...FONT, fontSize: 64, color: BRANCO, lineHeight: "96px", transform: `rotate(${frame >= alerta ? Math.sin(frame) * 14 : 0}deg)` }}>!</div>
          <div style={{ ...FONT, fontSize: 44, color: MAGENTA, textAlign: "left" }}>YouTube Studio<br /><span style={{ fontSize: 38, color: PLAY }}>alerta: inscritos de spam removidos</span></div>
        </div>
      ) : null}
      <Sfx name="whoosh" atFrame={spam} />
      <Sfx name="error" atFrame={alerta} />
    </AbsoluteFill>
  );
};

// C8 44,8 s: "E relaxa: isso não mexe nas suas views nem no tempo de exibição!" não 46,08; views 47,04; tempo 47,84
const C8 = 44.8;
const Cena8 = () => {
  const frame = useCurrentFrame();
  const nao = em(46.08, C8);
  const views = em(47.04, C8);
  const tempo = em(47.84, C8);
  return (
    <AbsoluteFill>
      <Texto em={0} y={290} size={120} fundo={AMARELO} rot={-3}>relaxa!</Texto>
      {[["Views", views], ["Tempo de exibição", tempo]].map(([r, q], i) => (
        <Cartao key={r} y={560 + i * 300} h={250} em={6 + i * 6}>
          <div style={{ ...FONT, fontSize: 50, color: MAGENTA, textAlign: "left" }}>{r} {frame >= q ? "✓" : ""}</div>
          <div style={{ height: 80, borderRadius: 40, background: `${MAGENTA}18`, marginTop: 24, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${interpolate(frame, [6 + i * 6, 30 + i * 6], [0, 0.82], clamp) * 100 + (frame >= q ? Math.sin(frame / 4) * 2 : 0)}%`, borderRadius: 40, background: frame >= q ? AMARELO : MAGENTA }} />
          </div>
          <Sfx name="ding" atFrame={q} />
        </Cartao>
      ))}
      <Sfx name="pop" atFrame={nao} />
      <Carimbo em={nao} y={1170} size={110} cor={MAGENTA} rot={-4}>intactos</Carimbo>
    </AbsoluteFill>
  );
};

// C9 49,2 s: CTA com palavra-chave. SCOOBY 49,6; número 50,44; caiu 51,12
const C9 = 49.2;
const Cena9 = () => {
  const frame = useCurrentFrame();
  const texto = "SCOOBY";
  const n = Math.floor(interpolate(frame, [em(49.6, C9), em(50.4, C9)], [0, texto.length], clamp));
  const env = em(51.12, C9);
  return (
    <AbsoluteFill>
      <Logo largura={560} style={{ position: "absolute", left: 260, top: 290, transform: `scale(${1 + 0.03 * Math.sin(frame / 6)})` }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 840, padding: "34px 36px", borderRadius: 36, background: BRANCO, display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ flex: 1 }}>
          <div style={{ ...FONT, fontSize: 40, color: `${MAGENTA}99`, textAlign: "left", marginBottom: 12 }}>Adicione um comentário…</div>
          <div style={{ ...FONT, fontSize: 84, color: MAGENTA, textAlign: "left", minHeight: 90 }}>{texto.slice(0, n)}{frame % 16 < 8 ? "|" : ""}</div>
        </div>
        <div style={{ width: 120, height: 120, borderRadius: 60, background: frame >= env ? AMARELO : `${MAGENTA}18`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${frame >= env ? 1 + 0.2 * (1 - mola(frame, env)) : 1})` }}><Play size={80} /></div>
      </div>
      <Sfx name="pop" atFrame={em(49.6, C9)} />
      <Sfx name="ding" atFrame={env} />
      <Texto em={em(50.44, C9)} y={1150} size={70} fundo={AMARELO} rot={-2}>se o seu caiu do nada</Texto>
    </AbsoluteFill>
  );
};

const CENAS = [
  [0, Cena1], [C2, Cena2], [C3, Cena3], [C4, Cena4], [C5, Cena5], [C6, Cena6], [C7, Cena7], [C8, Cena8], [C9, Cena9],
];

export const ShortInscritosSumiram = ({ words = [] }) => {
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
export const CapaInscritosSumiram = () => (
  <FundoAY>
    <Logo largura={300} coracao={false} style={{ position: "absolute", left: 390, top: 300 }} />
    <Texto em={-30} y={600} size={110}>O YouTube tá</Texto>
    <Texto em={-30} y={770} size={145} fundo={AMARELO} rot={-3}>ROUBANDO</Texto>
    <Texto em={-30} y={1020} size={120}>seus inscritos?</Texto>
    <Texto em={-30} y={1260} size={76} fundo={PLAY}>o culpado é outro</Texto>
  </FundoAY>
);
