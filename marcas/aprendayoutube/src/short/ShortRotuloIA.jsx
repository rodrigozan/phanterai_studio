// Short "Rótulo de IA: marca SIM ou NÃO?" (Aprenda YouTube, 30/11/2026 17:00). Estrutura: ramificação (uma regra de
// decisão, casos que caem no NÃO, casos que caem no SIM, onde fica o botão, mito derrubado no fim).
// Fatos: support.google.com/youtube/answer/14328491 (declarar conteúdo realista gerado ou alterado de forma significativa
// com IA; não precisa: roteiro, miniatura, título, legenda, clonagem da própria voz para narrar, unicórnio em mundo
// fantástico; precisa: pessoa real parecendo dizer o que não disse, tornado realista indo para cidade real, música gerada
// com IA; Studio > upload > "Atributos" > "Uso de IA"; declarar não limita o público nem afeta a receita; quem
// consistentemente não declara pode ter rótulo aplicado, remoção de conteúdo ou suspensão do Programa de Parcerias)
// e blog.youtube "Improving AI labels for viewers and creators" (27/05/2026: rótulo como sobreposição nos Shorts,
// detecção automática). Só peças da identidade do canal. Sem mascote, print, IA, personagem ou crédito na tela.
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CenaInterna, Forma, FundoAY, LegendaCurta, Logo, Play, Sfx, Texto } from "../components/identidade";
import { AMARELO, BRANCO, FONT, MAGENTA, MUSIC_VOLUME, PLAY, colors } from "../theme";

export const RIA_FPS = 30;
const FPS = RIA_FPS;
const TAIL = 0.9;
const SLUG = "yt-short-2026-11-30-1700-rotulo-de-ia";
const f = (p) => staticFile(`aprendayoutube/episodes/shorts-reels-tiktok/${SLUG}/${p}`);
const MUSICA = "aprendayoutube/music/CuriousFocus.mp3";
const F = (s) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ESCURO = colors.fundoEscuro;
const VERDE = colors.verde;
const CINZA = "#B9A3B0";

export const calculateRotuloIAMetadata = async () => {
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
      <div style={{ ...FONT, fontSize: size, color: txt, background: cor, padding: "10px 46px", borderRadius: 30, border: `8px solid ${BRANCO}` }}>{children}</div>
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

const Cursor = ({ x, y, clique = false }) => (
  <svg width={110} height={130} viewBox="0 0 40 48" style={{ position: "absolute", left: x, top: y, transform: `scale(${clique ? 0.85 : 1})`, filter: `drop-shadow(0 6px 0 ${ESCURO})` }}>
    <path d="M4 2 L4 38 L13 30 L19 45 L26 42 L20 28 L33 28 Z" fill={BRANCO} stroke={MAGENTA} strokeWidth="3" strokeLinejoin="round" />
  </svg>
);

const Radio = ({ rotulo, ligado, cor = MAGENTA }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
    <div style={{ width: 62, height: 62, borderRadius: 31, border: `7px solid ${cor}`, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
      {ligado ? <div style={{ width: 30, height: 30, borderRadius: 15, background: cor }} /> : null}
    </div>
    <div style={{ ...FONT, fontSize: 56, color: MAGENTA }}>{rotulo}</div>
  </div>
);

// Painel "Atributos > Uso de IA" recriado (não é print).
const PainelUsoIA = ({ sim = false, nao = false, destaque = false }) => (
  <div style={{ borderRadius: 40, background: BRANCO, padding: "30px 40px", boxShadow: `0 24px 60px ${ESCURO}aa`, border: destaque ? `10px solid ${AMARELO}` : "10px solid transparent" }}>
    <div style={{ ...FONT, fontSize: 36, color: CINZA, textAlign: "left" }}>Atributos</div>
    <div style={{ ...FONT, fontSize: 64, color: MAGENTA, textAlign: "left", marginTop: 6 }}>Uso de IA</div>
    <div style={{ display: "flex", gap: 70, marginTop: 26 }}>
      <Radio rotulo="Sim" ligado={sim} cor={sim ? PLAY : MAGENTA} />
      <Radio rotulo="Não" ligado={nao} />
    </div>
  </div>
);

// Linha "item → veredito" (cartão branco que entra pela lateral; selo SIM/NÃO aparece depois).
const Linha = ({ y, em: q, veredito, emV, icone, children }) => {
  const frame = useCurrentFrame();
  if (frame < q) return null;
  const s = mola(frame, q, { damping: 12, mass: 0.6 });
  const v = mola(frame, emV, { damping: 8, mass: 0.5 });
  const sim = veredito === "SIM";
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: y, height: 170, display: "flex", alignItems: "center", gap: 26, borderRadius: 40, background: BRANCO, padding: "0 30px", boxSizing: "border-box", boxShadow: `0 16px 40px ${ESCURO}aa`, transform: `translateX(${(1 - s) * -1000}px)` }}>
      <Sfx name="pop" atFrame={q} />
      <div style={{ width: 110, height: 110, borderRadius: 30, background: `${MAGENTA}18`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{icone}</div>
      <div style={{ ...FONT, fontSize: 52, color: MAGENTA, textAlign: "left", flex: 1 }}>{children}</div>
      {frame >= emV ? (
        <div style={{ ...FONT, fontSize: 60, color: sim ? BRANCO : MAGENTA, background: sim ? PLAY : AMARELO, borderRadius: 26, padding: "8px 26px", transform: `scale(${0.3 + 0.7 * v}) rotate(${(1 - v) * -20}deg)` }}>{veredito}</div>
      ) : null}
      <Sfx name={sim ? "error" : "ding"} atFrame={emV} />
    </div>
  );
};

const Ic = {
  doc: () => <svg width={80} height={80} viewBox="0 0 40 40"><rect x="7" y="3" width="26" height="34" rx="4" fill={MAGENTA} /><rect x="12" y="10" width="16" height="3" fill={BRANCO} /><rect x="12" y="17" width="16" height="3" fill={BRANCO} /><rect x="12" y="24" width="10" height="3" fill={BRANCO} /></svg>,
  titulo: () => <svg width={80} height={80} viewBox="0 0 40 40"><text x="20" y="31" textAnchor="middle" fontSize="30" fontWeight="800" fill={MAGENTA} fontFamily="sans-serif">T</text></svg>,
  capa: () => <svg width={80} height={80} viewBox="0 0 40 40"><rect x="3" y="8" width="34" height="24" rx="4" fill={MAGENTA} /><path d="M16 14 L26 20 L16 26 Z" fill={AMARELO} /></svg>,
  cc: () => <svg width={80} height={80} viewBox="0 0 40 40"><rect x="3" y="8" width="34" height="24" rx="5" fill={MAGENTA} /><text x="20" y="26" textAnchor="middle" fontSize="13" fontWeight="800" fill={BRANCO} fontFamily="sans-serif">CC</text></svg>,
  mic: () => <svg width={80} height={80} viewBox="0 0 40 40"><rect x="14" y="4" width="12" height="20" rx="6" fill={MAGENTA} /><path d="M9 18 C9 32 31 32 31 18" stroke={MAGENTA} strokeWidth="3" fill="none" /><rect x="18.5" y="28" width="3" height="8" fill={MAGENTA} /></svg>,
  fala: () => <svg width={80} height={80} viewBox="0 0 40 40"><path d="M5 6 H35 V26 H18 L10 34 V26 H5 Z" fill={MAGENTA} /><text x="20" y="21" textAnchor="middle" fontSize="13" fontWeight="800" fill={AMARELO} fontFamily="sans-serif">?!</text></svg>,
  tornado: () => <svg width={80} height={80} viewBox="0 0 40 40">{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={6 + i * 3} y={5 + i * 6} width={28 - i * 6} height="4" rx="2" fill={MAGENTA} />)}</svg>,
  musica: () => <svg width={80} height={80} viewBox="0 0 40 40"><path d="M15 8 L33 4 V26" stroke={MAGENTA} strokeWidth="4" fill="none" /><rect x="13" y="8" width="4" height="22" fill={MAGENTA} /><circle cx="11" cy="31" r="6" fill={MAGENTA} /><circle cx="29" cy="27" r="6" fill={MAGENTA} /></svg>,
};

const Pilula = ({ children, cor = AMARELO, txt = MAGENTA, em: q = 0, y = 300 }) => {
  const frame = useCurrentFrame();
  const s = mola(frame, q, { damping: 10 });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${s})` }}>
      <div style={{ ...FONT, fontSize: 60, color: txt, background: cor, padding: "12px 44px", borderRadius: 60 }}>{children}</div>
    </div>
  );
};

// ---------- cenas ----------
// C1 0 s: "Usou IA no vídeo? Cuidado com ESSE botão!" (IA 0,40; Cuidado 1,52; ESSE 2,20; botão 2,44)
const Cena1 = () => {
  const frame = useCurrentFrame();
  const ia = em(0.4, 0);
  const cuid = em(1.52, 0);
  const botao = em(2.44, 0);
  const cx = interpolate(frame, [0, 22, 40, 60, 74], [820, 330, 700, 330, 330], clamp);
  const cy = interpolate(frame, [0, 22, 40, 60, 74], [1300, 1050, 1080, 1050, 1050], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${interpolate(frame, [0, 8], [1.15, 1], clamp)})` }}>
      <Sfx name="whoosh" atFrame={0} />
      <Sfx name="error" atFrame={0} />
      <Treme em={0} forca={16} style={{ position: "absolute", left: 110, right: 110, top: 800 }}>
        <PainelUsoIA sim={frame % 16 < 8 && frame < botao} nao={frame % 16 >= 8 && frame < botao} destaque={frame >= cuid} />
      </Treme>
      <Cursor x={cx} y={cy} clique={frame >= botao && frame < botao + 6} />
      <PlayDispara em={0} x={800} />
      <Sfx name="pop" atFrame={ia} />
      <Texto em={ia} saiEm={cuid - 2} y={330} size={230} fundo={AMARELO} rot={-4}>IA?</Texto>
      <Texto em={cuid} y={360} size={110} fundo={PLAY} rot={3}>CUIDADO</Texto>
      <Sfx name="riser" atFrame={cuid} />
      <Flash em={cuid} cor={PLAY} forca={0.4} />
      <Texto em={botao} y={540} size={104} fundo={AMARELO} rot={-3} style={{ whiteSpace: "nowrap" }}>com ESSE botão!</Texto>
      <Sfx name="pop" atFrame={botao} />
      <Flash em={botao} />
    </AbsoluteFill>
  );
};

// C2 3,2 s: "Marca SIM ou NÃO? Em trinta segundos você sabe... e no final cai o mito que assusta todo mundo!"
const C2 = 3.2;
const Cena2 = () => {
  const frame = useCurrentFrame();
  const sim = em(3.6, C2);
  const nao = em(4.16, C2);
  const trinta = em(4.8, C2);
  const mito = em(7.52, C2);
  const assusta = em(8.28, C2);
  const seg = Math.max(0, Math.round(interpolate(frame, [trinta, mito], [30, 0], clamp)));
  return (
    <AbsoluteFill>
      {frame < trinta ? (
        <div style={{ position: "absolute", left: 80, right: 80, top: 520, display: "flex", justifyContent: "space-between" }}>
          {[["SIM", PLAY, sim], ["NÃO", AMARELO, nao]].map(([t, c, q]) => {
            const s = mola(frame, q, { damping: 7, mass: 0.5 });
            const on = frame >= q;
            return (
              <div key={t} style={{ width: 420, height: 420, borderRadius: 60, background: on ? c : BRANCO, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.75 + 0.25 * s}) rotate(${on ? Math.sin(frame / 3) * 3 : 0}deg)`, boxShadow: `0 20px 50px ${ESCURO}` }}>
                <Sfx name="pop" atFrame={q} />
                <div style={{ ...FONT, fontSize: 150, color: on ? (t === "SIM" ? BRANCO : MAGENTA) : CINZA }}>{t}</div>
              </div>
            );
          })}
        </div>
      ) : frame < mito ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 440, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, trinta, { damping: 8 })})` }}>
          <div style={{ width: 600, height: 600, borderRadius: 300, background: BRANCO, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", border: `22px solid ${AMARELO}`, boxShadow: `0 24px 60px ${ESCURO}` }}>
            <div style={{ ...FONT, fontSize: 260, color: MAGENTA }}>{seg}</div>
            <div style={{ ...FONT, fontSize: 60, color: PLAY, marginTop: -20 }}>segundos</div>
          </div>
        </div>
      ) : (
        <Treme em={assusta} forca={18} style={{ position: "absolute", left: 140, right: 140, top: 470 }}>
          <div style={{ borderRadius: 44, background: BRANCO, padding: 40, boxShadow: `0 24px 60px ${ESCURO}`, transform: `scale(${mola(frame, mito)})` }}>
            <div style={{ ...FONT, fontSize: 70, color: PLAY }}>⚠ MITO</div>
            <div style={{ ...FONT, fontSize: 60, color: MAGENTA, marginTop: 20 }}>"marcou IA, o vídeo morre"</div>
          </div>
        </Treme>
      )}
      <Sfx name="whoosh" atFrame={trinta} />
      <Flash em={trinta} />
      <Sfx name="error" atFrame={mito} />
      <Flash em={mito} cor={PLAY} forca={0.35} />
      <Texto em={trinta} saiEm={mito - 4} y={1150} size={80} fundo={AMARELO} rot={-2}>você sabe...</Texto>
      <Carimbo em={assusta} y={1130} size={70} rot={-4}>cai no final!</Carimbo>
    </AbsoluteFill>
  );
};

// C3 10,08 s: "A regra do YouTube cabe numa frase: parece REAL? Avisa." (frase 11,68; REAL 12,8; Avisa 13,52)
const C3 = 10.08;
const Cena3 = () => {
  const frame = useCurrentFrame();
  const frase = em(11.68, C3);
  const real = em(12.8, C3);
  const avisa = em(13.52, C3);
  const txt = "1 regra só";
  const n = Math.floor(interpolate(frame, [4, 30], [0, txt.length], clamp));
  return (
    <AbsoluteFill>
      <Pilula em={0} y={300}>a regra do YouTube</Pilula>
      {frame < real ? (
        <div style={{ position: "absolute", left: 110, right: 110, top: 560, borderRadius: 44, background: BRANCO, padding: 50, boxShadow: `0 24px 60px ${ESCURO}`, transform: `scale(${mola(frame, 2)}) rotate(${frame >= frase ? Math.sin(frame / 2) * 2 : 0}deg)` }}>
          <div style={{ ...FONT, fontSize: 110, color: MAGENTA }}>{txt.slice(0, n)}<span style={{ opacity: frame % 14 < 7 ? 1 : 0 }}>|</span></div>
          {frame >= frase ? <div style={{ ...FONT, fontSize: 60, color: PLAY, marginTop: 20 }}>cabe numa frase</div> : null}
        </div>
      ) : (
        <>
          <Texto em={real} y={540} size={124} fundo={AMARELO} rot={-3} style={{ whiteSpace: "nowrap" }}>parece REAL?</Texto>
          <div style={{ position: "absolute", left: 0, right: 0, top: 800, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, real, { damping: 7 })})` }}>
            <svg width={300} height={200} viewBox="0 0 60 40"><path d="M2 20 C14 2 46 2 58 20 C46 38 14 38 2 20 Z" fill={BRANCO} /><circle cx="30" cy="20" r={9 + Math.sin(frame / 3)} fill={MAGENTA} /><circle cx="30" cy="20" r="4" fill={AMARELO} /></svg>
          </div>
        </>
      )}
      <Sfx name="pop" atFrame={frase} />
      <Sfx name="whoosh" atFrame={real} />
      <Flash em={real} />
      <Carimbo em={avisa} y={1080} size={120} rot={-6}>AVISA!</Carimbo>
      <Sfx name="ding" atFrame={avisa} />
    </AbsoluteFill>
  );
};

// C4 14,56 s: lado NÃO. título 15,28; capa 15,84; Não 17,04; Legenda 18,08; Não 19,04; Clonou 19,76; SUA 20,16; não 22,0
const C4 = 14.56;
const Cena4 = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Pilula em={0} y={290}>NÃO precisa marcar</Pilula>
      <Linha y={430} em={0} veredito="NÃO" emV={em(17.04, C4)} icone={Ic.doc()}>roteiro com IA</Linha>
      <Linha y={620} em={em(15.28, C4)} veredito="NÃO" emV={em(17.1, C4)} icone={Ic.titulo()}>título com IA</Linha>
      <Linha y={810} em={em(15.84, C4)} veredito="NÃO" emV={em(17.16, C4)} icone={Ic.capa()}>capa com IA</Linha>
      <Linha y={1000} em={em(18.08, C4)} veredito="NÃO" emV={em(19.04, C4)} icone={Ic.cc()}>legenda</Linha>
      <Linha y={1190} em={em(19.76, C4)} veredito="NÃO" emV={em(22.0, C4)} icone={Ic.mic()}>a SUA voz clonada</Linha>
      {frame >= em(20.16, C4) && frame < em(22.0, C4) ? (
        <div style={{ position: "absolute", left: 690, top: 1230, display: "flex", gap: 8, alignItems: "center" }}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => <div key={i} style={{ width: 14, height: 30 + Math.abs(Math.sin(frame / 2 + i)) * 70, borderRadius: 7, background: PLAY }} />)}
        </div>
      ) : null}
      <Flash em={em(17.04, C4)} forca={0.3} />
      <Flash em={em(22.0, C4)} forca={0.35} />
    </AbsoluteFill>
  );
};

// C5 22,64 s: "Você voando num unicórnio? Relaxa... nem o Goku acha que é real!" (piada; só texto e peças da marca)
const C5 = 22.64;
const Cena5 = () => {
  const frame = useCurrentFrame();
  const uni = em(23.64, C5);
  const rel = em(24.4, C5);
  const goku = em(25.48, C5);
  const real = Math.round(interpolate(frame, [rel, rel + 25], [100, 0], clamp));
  const x = interpolate(frame, [0, goku], [-200, 760], clamp);
  return (
    <AbsoluteFill>
      {frame < goku ? (
        <>
          <div style={{ position: "absolute", left: x, top: 520 + Math.sin(frame / 5) * 60, transform: `rotate(${Math.sin(frame / 6) * 8}deg)` }}>
            <svg width={120} height={150} viewBox="0 0 30 40" style={{ position: "absolute", left: 270, top: -110 }}><path d="M15 0 L24 40 L6 40 Z" fill={BRANCO} stroke={AMARELO} strokeWidth="2" /></svg>
            <Forma largura={460}><div style={{ ...FONT, fontSize: 64, color: MAGENTA }}>você</div></Forma>
          </div>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ position: "absolute", left: (i * 190 + frame * 9) % 1200 - 80, top: 440 + (i % 3) * 170, ...FONT, fontSize: 70, color: AMARELO, opacity: 0.8 }}>✦</div>
          ))}
          <Sfx name="whoosh" atFrame={2} />
          <Texto em={uni} saiEm={rel - 2} y={330} size={100} fundo={AMARELO} rot={-3}>unicórnio?</Texto>
          {frame >= rel ? (
            <div style={{ position: "absolute", left: 120, right: 120, top: 980, borderRadius: 40, background: BRANCO, padding: 30, boxShadow: `0 20px 50px ${ESCURO}` }}>
              <div style={{ ...FONT, fontSize: 50, color: MAGENTA }}>parece real?</div>
              <div style={{ height: 50, borderRadius: 25, background: `${MAGENTA}22`, marginTop: 20, overflow: "hidden" }}>
                <div style={{ width: `${real}%`, height: "100%", background: PLAY }} />
              </div>
              <div style={{ ...FONT, fontSize: 70, color: PLAY, marginTop: 10 }}>{real}%</div>
            </div>
          ) : null}
          <Texto em={rel} y={330} size={100} fundo={PLAY} rot={3}>Relaxa...</Texto>
          <Sfx name="ding" atFrame={rel} />
        </>
      ) : (
        <>
          <FormaEstoura em={goku} y={560} largura={820}>
            <div style={{ ...FONT, fontSize: 78, color: MAGENTA, padding: "0 70px" }}>nem o Goku acha que é real!</div>
          </FormaEstoura>
          <Sfx name="pop" atFrame={goku} />
          <Texto em={goku + 18} y={360} size={90} fundo={AMARELO} rot={-4}>NÃO marca</Texto>
        </>
      )}
      <Flash em={goku} />
    </AbsoluteFill>
  );
};

// C6 27,2 s: lado SIM. pessoa 27,97; SIM 30,48; Tornado 31,2; SIM 34,08; Música 34,88; SIM 36,32
const C6 = 27.2;
const Cena6 = () => {
  const frame = useCurrentFrame();
  const torn = em(31.2, C6);
  const tx = interpolate(frame, [torn, torn + 80], [80, 560], clamp);
  return (
    <AbsoluteFill>
      <Pilula em={0} y={290} cor={PLAY} txt={BRANCO}>aí marca SIM</Pilula>
      <Linha y={430} em={em(27.97, C6)} veredito="SIM" emV={em(30.48, C6)} icone={Ic.fala()}>pessoa real dizendo o que não disse</Linha>
      <Linha y={620} em={torn} veredito="SIM" emV={em(34.08, C6)} icone={Ic.tornado()}>tornado realista numa cidade real</Linha>
      <Linha y={810} em={em(34.88, C6)} veredito="SIM" emV={em(36.32, C6)} icone={Ic.musica()}>música feita por IA</Linha>
      {frame >= torn && frame < em(34.88, C6) ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1010, height: 400 }}>
          <svg width={1080} height={400} viewBox="0 0 1080 400">
            {[[640, 160], [720, 240], [800, 120], [880, 200], [960, 280]].map(([x, h], i) => <rect key={i} x={x} y={380 - h} width={70} height={h} fill={BRANCO} opacity={0.85} />)}
            <g transform={`translate(${tx} 40) rotate(${Math.sin(frame / 2) * 6} 80 160)`}>
              {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={10 + i * 12} y={i * 55} width={160 - i * 24} height={34} rx={17} fill={AMARELO} />)}
            </g>
          </svg>
        </div>
      ) : null}
      {frame >= em(34.88, C6) ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 1060, display: "flex", justifyContent: "center", gap: 60 }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ ...FONT, fontSize: 120, color: AMARELO, transform: `translateY(${Math.sin(frame / 4 + i) * 30}px)` }}>♪</div>)}
        </div>
      ) : null}
      <PlayDispara em={em(30.48, C6)} x={820} />
      <Flash em={em(30.48, C6)} cor={PLAY} forca={0.3} />
      <Flash em={em(34.08, C6)} cor={PLAY} forca={0.3} />
    </AbsoluteFill>
  );
};

// C7 37,44 s: "Fica no Studio, na hora do upload: em Atributos, Uso de IA." (Studio 38,0; upload 38,8; Atributos 39,68; Uso 40,56)
const C7 = 37.44;
const Cena7 = () => {
  const frame = useCurrentFrame();
  const up = em(38.8, C7);
  const atr = em(39.68, C7);
  const uso = em(40.56, C7);
  const prog = interpolate(frame, [up, atr], [0, 100], clamp);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 90, right: 90, top: 300, borderRadius: 40, background: BRANCO, padding: 34, boxShadow: `0 24px 60px ${ESCURO}`, transform: `scale(${mola(frame, 0)})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Play size={70} />
          <div style={{ ...FONT, fontSize: 52, color: MAGENTA }}>Studio · Enviar vídeo</div>
        </div>
        <div style={{ height: 34, borderRadius: 17, background: `${MAGENTA}22`, marginTop: 24, overflow: "hidden" }}>
          <div style={{ width: `${prog}%`, height: "100%", background: AMARELO }} />
        </div>
        <div style={{ ...FONT, fontSize: 40, color: CINZA, marginTop: 10 }}>{frame < up ? "detalhes" : prog < 100 ? `upload ${Math.round(prog)}%` : "upload concluído ✓"}</div>
      </div>
      {frame >= atr ? (
        <div style={{ position: "absolute", left: 110, right: 110, top: 740, transform: `translateY(${(1 - mola(frame, atr)) * 400}px)` }}>
          <PainelUsoIA sim={frame >= uso + 10} destaque={frame >= uso} />
        </div>
      ) : null}
      {frame >= atr ? <Cursor x={interpolate(frame, [atr, uso + 8], [900, 290], clamp)} y={interpolate(frame, [atr, uso + 8], [1300, 1040], clamp)} clique={frame >= uso + 8 && frame < uso + 14} /> : null}
      <Sfx name="whoosh" atFrame={atr} />
      <Sfx name="pop" atFrame={uso + 10} />
      <Flash em={uso} forca={0.35} />
      <Texto em={up} saiEm={atr - 2} y={800} size={100} fundo={AMARELO} rot={-3}>na hora do upload</Texto>
    </AbsoluteFill>
  );
};

// C8 41,76 s: mito derrubado. Marcar 42,64; NÃO 43,2; alcance 44,2; monetização 45,28; Perigo 46,4; perder 48,64; suspenso 50,16
const C8 = 41.76;
const Cena8 = () => {
  const frame = useCurrentFrame();
  const nao = em(43.2, C8);
  const alc = em(44.2, C8);
  const mon = em(45.28, C8);
  const per = em(46.4, C8);
  const perder = em(48.64, C8);
  const susp = em(50.16, C8);
  return (
    <AbsoluteFill>
      {frame < per ? (
        <>
          <div style={{ position: "absolute", left: 140, right: 140, top: 300, borderRadius: 40, background: BRANCO, padding: 30, transform: `scale(${mola(frame, 4)})` }}>
            <div style={{ ...FONT, fontSize: 56, color: MAGENTA, textDecoration: frame >= nao ? `line-through 10px ${PLAY}` : "none" }}>"marcou IA, o vídeo morre"</div>
          </div>
          <Texto em={6} saiEm={nao - 2} y={700} size={140} fundo={AMARELO} rot={-3}>E o mito?</Texto>
          <Carimbo em={nao} y={520} size={110} cor={AMARELO} txt={MAGENTA} rot={-6}>MITO!</Carimbo>
          <Sfx name="error" atFrame={nao} />
          <Flash em={nao} />
          {frame >= alc ? (
            <div style={{ position: "absolute", left: 110, right: 110, top: 760, display: "flex", gap: 40 }}>
              {[["alcance", alc], ["monetização", mon]].map(([t, q]) => frame >= q ? (
                <div key={t} style={{ flex: 1, borderRadius: 40, background: BRANCO, padding: 26, transform: `scale(${mola(frame, q)})`, boxShadow: `0 20px 50px ${ESCURO}` }}>
                  <Sfx name="ding" atFrame={q} />
                  <div style={{ ...FONT, fontSize: 46, color: MAGENTA }}>{t}</div>
                  <svg width={340} height={220} viewBox="0 0 170 110">
                    {[50, 62, 58, 70, 74].map((h, i) => <rect key={i} x={10 + i * 32} y={105 - h * interpolate(frame, [q, q + 15], [0, 1.2], clamp)} width={22} height={h * interpolate(frame, [q, q + 15], [0, 1.2], clamp)} rx={5} fill={i === 4 ? AMARELO : MAGENTA} />)}
                  </svg>
                  <div style={{ ...FONT, fontSize: 50, color: VERDE }}>intacto ✓</div>
                </div>
              ) : <div key={t} style={{ flex: 1 }} />)}
            </div>
          ) : null}
        </>
      ) : (
        <>
          <Pilula em={per} y={300} cor={PLAY} txt={BRANCO}>⚠ perigo: esconder sempre</Pilula>
          <Sfx name="error" atFrame={per} />
          <Flash em={per} cor={PLAY} forca={0.4} />
          {frame >= perder ? (
            <div style={{ position: "absolute", left: 140, right: 140, top: 480, borderRadius: 40, background: BRANCO, padding: 30, transform: `scale(${mola(frame, perder)}) rotate(${frame >= susp ? -3 : 0}deg)`, opacity: frame >= susp ? 0.5 : 1 }}>
              <div style={{ height: 260, borderRadius: 26, background: `${MAGENTA}22`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div style={{ ...FONT, fontSize: 64, color: PLAY }}>vídeo removido</div>
              </div>
            </div>
          ) : (
            <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, per, { damping: 7 })})` }}>
              <Treme em={per} forca={20}><Play size={340} /></Treme>
            </div>
          )}
          {frame >= susp ? (
            <div style={{ position: "absolute", left: 110, right: 110, top: 880, borderRadius: 40, background: BRANCO, padding: 30, transform: `scale(${mola(frame, susp)})`, boxShadow: `0 20px 50px ${ESCURO}` }}>
              <div style={{ ...FONT, fontSize: 54, color: MAGENTA }}>Programa de Parcerias</div>
            </div>
          ) : null}
          <Carimbo em={susp + 6} y={1030} size={90} rot={-7}>SUSPENSO</Carimbo>
          <Sfx name="error" atFrame={susp + 6} />
        </>
      )}
    </AbsoluteFill>
  );
};

// C9 52,4 s: "E você, já marcou SIM alguma vez? Conta aqui nos comentários!" (SIM 53,6; Conta 54,8)
const C9 = 52.4;
const Cena9 = () => {
  const frame = useCurrentFrame();
  const sim = em(53.6, C9);
  const conta = em(54.8, C9);
  const txt = frame >= sim ? "já marquei SIM" : "";
  const n = Math.floor(interpolate(frame, [sim, sim + 20], [0, txt.length], clamp));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, 0)})` }}>
        <Logo largura={560} />
      </div>
      <div style={{ position: "absolute", left: 90, right: 90, top: 900, borderRadius: 40, background: BRANCO, padding: 30, display: "flex", alignItems: "center", gap: 24, transform: `scale(${mola(frame, 6)})` }}>
        <div style={{ width: 90, height: 90, borderRadius: 45, background: AMARELO, flexShrink: 0 }} />
        <div style={{ ...FONT, fontSize: 56, color: txt ? MAGENTA : CINZA, textAlign: "left" }}>{txt ? txt.slice(0, n) : "Adicione um comentário..."}<span style={{ opacity: frame % 14 < 7 ? 1 : 0 }}>|</span></div>
      </div>
      <Sfx name="pop" atFrame={sim} />
      <Texto em={conta} y={1140} size={76} fundo={AMARELO} rot={-2}>conta nos comentários!</Texto>
      <Sfx name="ding" atFrame={conta} />
    </AbsoluteFill>
  );
};

const CENAS = [
  [0, Cena1], [C2, Cena2], [C3, Cena3], [C4, Cena4], [C5, Cena5], [C6, Cena6], [C7, Cena7], [C8, Cena8], [C9, Cena9],
];

export const ShortRotuloIA = ({ words = [] }) => {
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
export const CapaRotuloIA = () => (
  <FundoAY>
    <Logo largura={300} coracao={false} style={{ position: "absolute", left: 390, top: 300 }} />
    <Texto em={-30} y={600} size={140} style={{ whiteSpace: "nowrap" }}>Usou IA?</Texto>
    <Texto em={-30} y={800} size={130} fundo={AMARELO} rot={-3} style={{ whiteSpace: "nowrap" }}>SIM ou NÃO?</Texto>
    <div style={{ position: "absolute", left: 110, right: 110, top: 1070 }}>
      <PainelUsoIA destaque />
    </div>
    <Texto em={-30} y={1440} size={70} fundo={PLAY}>o botão que assusta</Texto>
  </FundoAY>
);
