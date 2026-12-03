// Short "2 milhões em 7 dias. E depois?" (Aprenda YouTube, 03/12/2026 10:00). Estrutura: pergunta e resposta (a curva depois do pico).
// Fonte: Tubefilter Charts (dados GospelStats), semanas de 15, 22 e 29/11/2026: Gabrielmiranda_ofc +2.000.000 (1º), +900.000 (5º), +400.000 (21º).
// Mídia real: prints (Playwright) das três páginas do Tubefilter, gravação muda da página do canal e vídeos verticais do Pexels. Sem mascote, sem IA.
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CenaInterna, FundoAY, LegendaCurta, Logo, Play, Sfx, Texto } from "../components/identidade";
import { AMARELO, BRANCO, FONT, MAGENTA, MUSIC_VOLUME, PLAY, colors } from "../theme";

export const CDP_FPS = 30;
const FPS = CDP_FPS;
const TAIL = 1.6;
const SLUG = "yt-short-2026-12-03-1000-curva-do-pico";
const f = (p) => staticFile(`aprendayoutube/episodes/shorts-reels-tiktok/${SLUG}/${p}`);
const MUSICA = "aprendayoutube/music/CuriousFocus.mp3";
const F = (s) => Math.round(s * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
const ESCURO = colors.fundoEscuro;
const VERDE = colors.verde;
const em = (t, ini) => F(t) - F(ini);
const mola = (frame, q, cfg = { damping: 11, mass: 0.6 }) => (frame < q ? 0 : spring({ frame: frame - q, fps: FPS, config: cfg }));
const milhar = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const suave = (v) => 1 - Math.pow(1 - v, 3);

export const calculateCurvaDoPicoMetadata = async () => {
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

const Carimbo = ({ em: q, children, cor = PLAY, y = 900, size = 120, rot = -8, txt = BRANCO, saiEm }) => {
  const frame = useCurrentFrame();
  if (frame < q || (saiEm != null && frame > saiEm)) return null;
  const s = interpolate(frame - q, [0, 6], [2.2, 1], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", justifyContent: "center", transform: `scale(${s}) rotate(${rot}deg)` }}>
      <div style={{ ...FONT, fontSize: size, color: txt, background: cor, padding: "10px 46px", borderRadius: 30, border: `8px solid ${BRANCO}`, whiteSpace: "nowrap" }}>{children}</div>
    </div>
  );
};

// Print real (PNG do Playwright) num cartão branco; `ate` = escala final do zoom (origem `org`), `dur` frames até chegar nela.
const Print = ({ src, em: q = 0, saiEm, x = 90, y = 380, w = 900, rot = 0, ate = 1.08, org = "50% 50%", dur = 60, borda = AMARELO, h, centrar }) => {
  const frame = useCurrentFrame();
  if (frame < q || (saiEm != null && frame > saiEm)) return null;
  const s = mola(frame, q, { damping: 12, mass: 0.7 });
  const sai = saiEm != null ? interpolate(frame, [saiEm - 6, saiEm], [1, 0], clamp) : 1;
  const pz = suave(interpolate(frame - q, [0, dur], [0, 1], clamp));
  const z = 1 + (ate - 1) * pz;
  const tr = centrar ? `translate(${(0.5 - centrar[0]) * (w - 20) * pz}px, ${(0.5 - centrar[1]) * (h || 380) * pz}px) ` : "";
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `translateY(${(1 - s) * 500}px) scale(${(0.7 + 0.3 * s) * sai}) rotate(${rot * s}deg)`, opacity: Math.min(1, s * 1.5) * sai, borderRadius: 30, overflow: "hidden", border: `10px solid ${borda}`, background: BRANCO, boxShadow: `0 24px 60px ${ESCURO}cc`, boxSizing: "border-box" }}>
      <Img src={f(`prints/${src}`)} style={{ width: "100%", display: "block", transform: `${tr}scale(${z})`, transformOrigin: org }} />
    </div>
  );
};

// Clipe (mudo) num quadro arredondado.
const Clipe = ({ src, em: q = 0, saiEm, x = 90, y = 960, w = 900, h = 480, de = 0, rot = 0, pos = "50% 50%" }) => {
  const frame = useCurrentFrame();
  if (frame < q || (saiEm != null && frame > saiEm)) return null;
  const s = mola(frame, q, { damping: 12, mass: 0.7 });
  const sai = saiEm != null ? interpolate(frame, [saiEm - 6, saiEm], [1, 0], clamp) : 1;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: 40, overflow: "hidden", border: `10px solid ${BRANCO}`, boxSizing: "border-box", transform: `scale(${(0.6 + 0.4 * s) * sai}) rotate(${rot * s}deg)`, opacity: Math.min(1, s * 1.5) * sai, boxShadow: `0 20px 50px ${ESCURO}cc`, background: ESCURO }}>
      <OffthreadVideo src={f(`clipes/${src}`)} muted startFrom={de} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
    </div>
  );
};

const Chip = ({ children, em: q = 0, x, y, cor = BRANCO, txt = MAGENTA, size = 46, rot = 0, borda, saiEm }) => {
  const frame = useCurrentFrame();
  if (frame < q || (saiEm != null && frame > saiEm)) return null;
  const s = mola(frame, q, { damping: 9, mass: 0.5 });
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `scale(${s}) rotate(${rot}deg)` }}>
      <div style={{ ...FONT, fontSize: size, color: txt, background: cor, padding: "8px 26px", borderRadius: 40, border: borda ? `6px solid ${borda}` : "none", whiteSpace: "nowrap", display: "inline-block", boxShadow: `0 8px 0 ${ESCURO}88` }}>{children}</div>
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

const Raio = ({ size = 200 }) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <path d="M24 2 L8 23 H18 L14 38 L32 15 H22 Z" fill={AMARELO} stroke={BRANCO} strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

// Bandeira do Brasil desenhada (verde, losango amarelo, círculo azul).
const Bandeira = ({ w = 300 }) => (
  <svg width={w} height={w * 0.7} viewBox="0 0 100 70" style={{ borderRadius: 14, boxShadow: `0 10px 0 ${ESCURO}88` }}>
    <rect width="100" height="70" fill="#1BA148" />
    <path d="M50 8 L92 35 L50 62 L8 35 Z" fill="#FFD400" />
    <circle cx="50" cy="35" r="15" fill="#1D3F94" />
    <path d="M36 32 Q50 27 64 38" stroke={BRANCO} strokeWidth="2.4" fill="none" />
  </svg>
);

// Barra do gráfico semanal: cresce com mola, contador sobe junto.
const Barra = ({ em: q, x, base = 1430, alt, valor, cor = AMARELO, rotulo, rank, w = 250, txtRank = MAGENTA }) => {
  const frame = useCurrentFrame();
  if (frame < q) return (
    <div style={{ position: "absolute", left: x - w / 2, top: base + 8, width: w, textAlign: "center", ...FONT, fontSize: 40, color: BRANCO, opacity: 0.55 }}>{rotulo}</div>
  );
  const g = suave(interpolate(frame - q, [0, 22], [0, 1], clamp));
  const h = alt * g;
  return (
    <>
      <div style={{ position: "absolute", left: x - w / 2, top: base - h, width: w, height: h, background: cor, borderRadius: "26px 26px 0 0", boxShadow: `0 10px 0 ${ESCURO}66` }}>
        <div style={{ ...FONT, fontSize: 58, color: txtRank, paddingTop: 14, opacity: g > 0.6 ? 1 : 0 }}>{rank}</div>
      </div>
      <div style={{ position: "absolute", left: x - w / 2 - 60, top: base - h - 76, width: w + 120, textAlign: "center", ...FONT, fontSize: 56, color: BRANCO, textShadow: `0 5px 0 ${ESCURO}` }}>{milhar(valor * g)}</div>
      <div style={{ position: "absolute", left: x - w / 2, top: base + 8, width: w, textAlign: "center", ...FONT, fontSize: 40, color: BRANCO }}>{rotulo}</div>
    </>
  );
};

// ---------- cenas (tempos em segundos do áudio já tratado) ----------
// C1 0 s: "Ganhou dois milhões em SETE dias! Um canal brasileiro. E na semana seguinte? Fica até o fim que eu mostro a curva!"
const Cena1 = () => {
  const frame = useCurrentFrame();
  const sete = em(1.61, 0);
  const dias = em(2.08, 0);
  const canal = em(2.85, 0);
  const sem = em(3.88, 0);
  const fica = em(5.19, 0);
  const s0 = interpolate(frame, [0, 8], [1.18, 1], clamp);
  const valor = 1100000 + 900000 * suave(interpolate(frame, [0, F(1.6)], [0, 1], clamp));
  const tremor = frame < F(1.7) ? Math.sin(frame * 2.9) * interpolate(frame, [0, 24], [10, 3], clamp) : 0;
  return (
    <AbsoluteFill>
      <Sfx name="whoosh" atFrame={0} />
      <Sfx name="riser" atFrame={0} />
      {frame < sete ? (
        <div style={{ position: "absolute", left: 330, top: 920, transform: `scale(${(0.6 + 0.4 * mola(frame, 0, { damping: 6, mass: 0.6 })) * (1 + 0.06 * Math.sin(frame / 2))}) rotate(${Math.sin(frame / 5) * 5}deg)` }}><Play size={420} /></div>
      ) : null}
      {frame < sem ? (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center", transform: `scale(${s0}) translateX(${tremor}px) rotate(${tremor / 3}deg)` }}>
            <div style={{ ...FONT, fontSize: 150, color: MAGENTA, background: AMARELO, padding: "0 44px", borderRadius: 64, boxShadow: `0 18px 0 ${ESCURO}`, whiteSpace: "nowrap" }}>+{milhar(valor)}</div>
          </div>
          <Pilula em={F(0.92)} y={585} size={64} cor={BRANCO} rot={-2}>inscritos ganhos</Pilula>
          <Flash em={F(0.92)} forca={0.35} />
          <Sfx name="coin" atFrame={F(0.92)} />
          {[1, 2, 3, 4, 5, 6, 7].map((n) => {
            const qd = F(0.08 + (n - 1) * 0.22);
            if (frame < qd) return null;
            const sc = mola(frame, qd, { damping: 8, mass: 0.5 });
            const ult = n === 7 && frame >= sete;
            return (
              <div key={n} style={{ position: "absolute", left: 45 + (n - 1) * 142, top: 715, width: 124, height: 124, borderRadius: 30, background: ult ? PLAY : n % 2 ? BRANCO : AMARELO, color: ult ? BRANCO : MAGENTA, ...FONT, fontSize: 74, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${sc * (ult ? 1.18 : 1)})`, boxShadow: `0 8px 0 ${ESCURO}88`, border: ult ? `6px solid ${BRANCO}` : "none", boxSizing: "border-box" }}>{n}</div>
            );
          })}
          {[1, 2, 3, 4, 5, 6, 7].map((n) => <Sfx key={n} name="pop" atFrame={F(0.08 + (n - 1) * 0.22)} />)}
          {frame >= sete ? (
            <Texto em={sete} y={880} size={230} fundo={AMARELO} rot={-3} style={{ whiteSpace: "nowrap" }}>{frame >= dias ? "7 DIAS" : "7"}</Texto>
          ) : null}
          <Flash em={sete} forca={0.5} />
          <Flash em={dias} cor={PLAY} forca={0.35} />
          <Sfx name="ding" atFrame={sete} />
          <Sfx name="pop" atFrame={dias} />
          {frame >= canal ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: 1170, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, canal, { damping: 8, mass: 0.5 })}) rotate(3deg)` }}>
              <Bandeira w={250} />
            </div>
          ) : null}
          <Chip em={em(3.27, 0)} x={300} y={1385} size={52} cor={BRANCO} rot={-2}>canal brasileiro</Chip>
          <Sfx name="pop" atFrame={canal} />
        </>
      ) : null}
      {frame >= sem ? (
        <>
          <Treme em={sem} forca={16} style={{ position: "absolute", left: 0, right: 0, top: 330, display: "flex", justifyContent: "center" }}>
            <div style={{ ...FONT, fontSize: 560, color: BRANCO, background: PLAY, padding: "0 110px", borderRadius: 90, border: `10px solid ${BRANCO}`, boxShadow: `0 20px 0 ${ESCURO}`, transform: "rotate(3deg)", lineHeight: 1.05 }}>?</div>
          </Treme>
          <Pilula em={sem + 4} y={1010} size={70} rot={-2}>semana seguinte</Pilula>
          <Flash em={sem} cor={PLAY} forca={0.5} />
          <Sfx name="error" atFrame={sem} />
          <PlayDispara em={em(4.42, 0)} x={80} />
          {frame >= fica ? (
            <>
              <Pilula em={fica} y={1130} size={58} cor={BRANCO} rot={2}>fica até o fim</Pilula>
              <svg width="900" height="200" viewBox="0 0 900 200" style={{ position: "absolute", left: 90, top: 1240 }}>
                <path d="M20 170 C180 170 220 20 360 30 C520 40 560 150 700 150 C780 150 840 120 880 110" stroke={AMARELO} strokeWidth="14" fill="none" strokeLinecap="round" strokeDasharray="1000" strokeDashoffset={1000 - 1000 * interpolate(frame - fica, [0, F(1.9)], [0, 1], clamp)} />
              </svg>
              <Sfx name="whoosh" atFrame={fica} />
            </>
          ) : null}
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// C2 7,27 s: "É o Gabriel Miranda oficial! Na semana de quinze de novembro, ele foi o primeiro do ranking mundial de inscritos ganhos,
// segundo o Tubefilter. Na semana anterior? Nono!"
const C2 = 7.27;
const Cena2 = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Clipe src="canal-pagina.mp4" em={0} saiEm={em(10.55, C2)} x={80} y={420} w={920} h={520} rot={-1.5} de={0} pos="30% 25%" />
      <Pilula em={em(7.42, C2)} y={300} size={58} saiEm={em(10.55, C2)}>o canal</Pilula>
      <Chip em={em(7.88, C2)} x={190} y={980} size={56} cor={BRANCO} saiEm={em(10.55, C2)}>@gabrielmiranda_ofc</Chip>
      <Sfx name="pop" atFrame={em(7.88, C2)} />
      <Chip em={em(9.63, C2)} x={340} y={1100} size={80} cor={AMARELO} rot={-3} saiEm={em(10.55, C2)}>15 nov</Chip>
      <Sfx name="pop" atFrame={em(9.63, C2)} />
      <Print src="tf-1115-linha.png" em={em(10.63, C2)} saiEm={em(13.5, C2)} x={90} y={330} w={900} rot={-1} ate={1.3} org="50% 60%" dur={70} />
      <Sfx name="whoosh" atFrame={em(10.63, C2)} />
      <Carimbo em={em(11.21, C2)} saiEm={em(13.5, C2)} y={790} size={130} rot={-5} cor={AMARELO} txt={MAGENTA}>1º LUGAR</Carimbo>
      <Sfx name="ding" atFrame={em(11.21, C2)} />
      <Flash em={em(11.21, C2)} forca={0.4} />
      <Chip em={em(12.63, C2)} x={150} y={1060} size={56} cor={BRANCO} saiEm={em(13.5, C2)}>inscritos ganhos na semana</Chip>
      <Sfx name="pop" atFrame={em(12.63, C2)} />
      <Print src="tf-1115-intro.png" em={em(13.6, C2)} saiEm={em(15.55, C2)} x={90} y={430} w={900} rot={1.5} ate={1.4} org="45% 80%" dur={50} />
      <Chip em={em(13.99, C2)} x={290} y={760} size={90} cor={AMARELO} rot={-2} saiEm={em(15.55, C2)}>Tubefilter</Chip>
      <Sfx name="whoosh" atFrame={em(13.6, C2)} />
      <Sfx name="pop" atFrame={em(13.99, C2)} />
      <Pilula em={em(14.64, C2)} y={300} size={60} cor={BRANCO} rot={-2} saiEm={em(15.55, C2)}>semana anterior</Pilula>
      {frame >= em(15.7, C2) ? (
        <>
          <Treme em={em(15.73, C2)} forca={16} style={{ position: "absolute", left: 0, right: 0, top: 540 }}>
            <Carimbo em={em(15.73, C2)} y={0} size={420} rot={-6} cor={PLAY}>9º</Carimbo>
          </Treme>
          <Flash em={em(15.73, C2)} cor={PLAY} forca={0.5} />
          <Sfx name="error" atFrame={em(15.73, C2)} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// C3 16,21 s: "E depois do pico? Novecentos mil, quinto lugar! Menos da metade! Na outra semana? Quatrocentos mil, vigésimo primeiro!"
const C3 = 16.21;
const Cena3 = () => {
  const frame = useCurrentFrame();
  const k = 560 / 2000000;
  const b2 = em(17.22, C3);
  const b3 = em(21.43, C3);
  return (
    <AbsoluteFill>
      <Pilula em={0} y={380} size={80} saiEm={b2} rot={-2}>e depois do pico?</Pilula>
      <Sfx name="riser" atFrame={0} />
      <Print src="tf-1122-linha.png" em={b2} saiEm={b3 - 2} x={110} y={290} w={860} rot={-1} ate={1.18} org="50% 60%" dur={50} />
      <Print src="tf-1129-linha.png" em={b3} x={110} y={290} w={860} rot={1} ate={1.18} org="50% 60%" dur={50} />
      <Sfx name="whoosh" atFrame={b2} />
      <Sfx name="whoosh" atFrame={b3} />
      {frame >= em(19.45, C3) ? <div style={{ position: "absolute", left: 60, right: 60, top: 1430 - 280, borderTop: `6px dashed ${AMARELO}`, opacity: frame < b3 ? 1 : 0.4 }} /> : null}
      <Barra em={4} x={220} alt={2000000 * k} valor={2000000} rotulo="15/11" rank="1º" />
      <Barra em={b2} x={540} alt={900000 * k} valor={900000} cor={BRANCO} rotulo="22/11" rank="5º" />
      <Barra em={b3} x={860} alt={400000 * k} valor={400000} cor={PLAY} rotulo="29/11" rank="21º" txtRank={BRANCO} />
      <Sfx name="pop" atFrame={4} />
      <Sfx name="coin" atFrame={b2 + 6} />
      <Sfx name="coin" atFrame={b3 + 6} />
      {frame >= em(19.45, C3) ? (
        <>
          <Chip em={em(19.45, C3)} x={760} y={1430 - 280 - 80} size={48} cor={AMARELO}>metade</Chip>
          <Sfx name="ding" atFrame={em(19.45, C3)} />
        </>
      ) : null}
      <Carimbo em={em(18.83, C3)} saiEm={b3} y={700} size={90} rot={-4} cor={PLAY}>-55%</Carimbo>
      <Carimbo em={em(22.2, C3)} y={700} size={90} rot={4} cor={PLAY}>-56%</Carimbo>
      <Flash em={em(22.66, C3)} cor={PLAY} forca={0.35} />
      <Sfx name="error" atFrame={em(22.66, C3)} />
    </AbsoluteFill>
  );
};

// C4 23,68 s: "Fracasso? Nada! São três milhões e trezentos mil em três semanas! Mas o ritmo não é linha reta: subiu forte e caiu rápido!"
const C4 = 23.68;
const Cena4 = () => {
  const frame = useCurrentFrame();
  const total = em(25.37, C4);
  const linha = em(28.43, C4);
  const sobe = em(30.16, C4);
  const cai = em(30.96, C4);
  const prog = interpolate(frame - linha, [0, F(2.9)], [0, 1], clamp);
  return (
    <AbsoluteFill>
      {frame < total ? (
        <>
          <Clipe src="reacao-grafico.mp4" em={0} saiEm={total} x={110} y={330} w={860} h={620} rot={-1.5} de={10} pos="50% 30%" />
          <Carimbo em={0} saiEm={em(24.66, C4)} y={1010} size={120} rot={-4} cor={PLAY}>FRACASSO?</Carimbo>
          <Carimbo em={em(24.68, C4)} saiEm={total} y={1010} size={150} rot={4} cor={VERDE} txt={ESCURO}>NADA!</Carimbo>
          <Flash em={em(24.68, C4)} cor={VERDE} forca={0.45} />
          <Sfx name="error" atFrame={0} />
          <Sfx name="coin" atFrame={em(24.68, C4)} />
        </>
      ) : null}
      {frame >= total && frame < linha ? (
        <>
          <Pilula em={total} y={300} size={58} cor={BRANCO} rot={-2}>soma das 3 semanas</Pilula>
          <Chip em={em(25.7, C4)} x={250} y={440} size={80} cor={AMARELO}>+2.000.000</Chip>
          <Chip em={em(26.25, C4)} x={290} y={590} size={80} cor={BRANCO}>+900.000</Chip>
          <Chip em={em(26.75, C4)} x={290} y={740} size={80} cor={BRANCO}>+400.000</Chip>
          <Sfx name="pop" atFrame={em(25.7, C4)} />
          <Sfx name="pop" atFrame={em(26.25, C4)} />
          <Sfx name="pop" atFrame={em(26.75, C4)} />
          {frame >= em(27.1, C4) ? (
            <>
              <div style={{ position: "absolute", left: 140, right: 140, top: 895, height: 8, background: BRANCO, borderRadius: 4 }} />
              <div style={{ position: "absolute", left: 0, right: 0, top: 940, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, em(27.1, C4), { damping: 7, mass: 0.5 })}) rotate(-2deg)` }}>
                <div style={{ ...FONT, fontSize: 168, color: MAGENTA, background: AMARELO, padding: "0 46px", borderRadius: 60, boxShadow: `0 16px 0 ${ESCURO}`, whiteSpace: "nowrap" }}>
                  {milhar(3300000 * suave(interpolate(frame - em(27.1, C4), [0, 18], [0, 1], clamp)))}
                </div>
              </div>
              <Flash em={em(27.1, C4)} forca={0.45} />
              <Sfx name="coin" atFrame={em(27.1, C4)} />
              <Chip em={em(27.5, C4)} x={300} y={1210} size={64} cor={BRANCO} rot={-2}>em 3 semanas</Chip>
              <Sfx name="ding" atFrame={em(27.5, C4)} />
            </>
          ) : null}
        </>
      ) : null}
      {frame >= linha ? (
        <>
          <Pilula em={linha} y={300} size={60} cor={BRANCO} rot={-2}>o ritmo não é linha reta</Pilula>
          <Sfx name="riser" atFrame={linha} />
          <div style={{ position: "absolute", left: 90, top: 440, width: 900, height: 620, borderRadius: 40, background: BRANCO, boxShadow: `0 20px 50px ${ESCURO}cc`, border: `10px solid ${AMARELO}`, boxSizing: "border-box" }}>
            <svg width="880" height="600" viewBox="0 0 880 600">
              <line x1="40" y1="560" x2="850" y2="560" stroke="#cdbac6" strokeWidth="6" />
              <path d="M40 540 L820 80" stroke="#b9a5b0" strokeWidth="8" strokeDasharray="22 16" fill="none" opacity={interpolate(frame - linha, [0, 12], [0, 1], clamp)} />
              <text x="470" y="250" fill="#8a7580" fontSize="44" fontFamily="sans-serif" fontWeight="800" transform="rotate(-30 470 250)" opacity={interpolate(frame - linha, [6, 18], [0, 1], clamp)}>linha reta</text>
              <path d="M40 540 C130 520 190 130 270 100 C380 60 470 330 560 360 C650 390 740 480 820 500" stroke={PLAY} strokeWidth="16" fill="none" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - prog} />
              {prog > 0.3 ? <circle cx="270" cy="100" r="18" fill={AMARELO} stroke={MAGENTA} strokeWidth="6" /> : null}
              {prog > 0.62 ? <circle cx="560" cy="360" r="18" fill={AMARELO} stroke={MAGENTA} strokeWidth="6" /> : null}
              {prog > 0.97 ? <circle cx="820" cy="500" r="18" fill={AMARELO} stroke={MAGENTA} strokeWidth="6" /> : null}
            </svg>
          </div>
          {prog > 0.3 ? <Chip em={linha + F(0.9)} x={150} y={480} size={46} cor={MAGENTA} txt={BRANCO}>2 milhões</Chip> : null}
          {prog > 0.62 ? <Chip em={linha + F(1.7)} x={430} y={760} size={46} cor={MAGENTA} txt={BRANCO}>900 mil</Chip> : null}
          {prog > 0.97 ? <Chip em={linha + F(2.6)} x={650} y={870} size={46} cor={MAGENTA} txt={BRANCO}>400 mil</Chip> : null}
          {frame >= sobe && frame < cai ? <Carimbo em={sobe} y={1130} size={110} rot={-3} cor={VERDE} txt={ESCURO}>SUBIU FORTE</Carimbo> : null}
          {frame >= cai ? <Carimbo em={cai} y={1130} size={110} rot={3} cor={PLAY}>CAIU RÁPIDO</Carimbo> : null}
          <Sfx name="ding" atFrame={sobe} />
          <Sfx name="error" atFrame={cai} />
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// C5 31,96 s: "E por que subiu? O Tubefilter não diz, e eu também não sei! Sem fórmula pra te vender. O que dá pra ver: ele é marcado
// como canal de Shorts, e trinta e seis dos cinquenta da lista são assim!"
const C5 = 31.96;
const Cena5 = () => {
  const frame = useCurrentFrame();
  const ver = em(36.75, C5);
  const marc = em(37.55, C5);
  const trinta = em(39.4, C5);
  const grade = em(39.59, C5);
  const pontos = Array.from({ length: 50 }, (_, i) => i);
  return (
    <AbsoluteFill>
      {frame < ver ? (
        <>
          <Treme em={0} forca={14} style={{ position: "absolute", left: 0, right: 0, top: 330 }}>
            <Texto em={0} y={0} size={210} fundo={AMARELO} rot={-3} style={{ whiteSpace: "nowrap" }}>POR QUÊ?</Texto>
          </Treme>
          <Flash em={0} cor={PLAY} forca={0.4} />
          <Sfx name="riser" atFrame={0} />
          <Chip em={em(32.93, C5)} x={130} y={640} size={60} cor={BRANCO} rot={-2}>Tubefilter: não diz</Chip>
          <Sfx name="pop" atFrame={em(32.93, C5)} />
          <div style={{ position: "absolute", left: 800, top: 600, transform: `scale(${mola(frame, em(33.43, C5), { damping: 6 })})` }}><Xis size={130} /></div>
          <Chip em={em(34.09, C5)} x={150} y={800} size={60} cor={AMARELO} rot={2}>eu: também não sei</Chip>
          <Sfx name="pop" atFrame={em(34.09, C5)} />
          <div style={{ position: "absolute", left: 830, top: 760, transform: `scale(${mola(frame, em(34.86, C5), { damping: 6 })})` }}><Xis size={120} /></div>
          <Carimbo em={em(35.7, C5)} y={1020} size={110} rot={-4} cor={PLAY}>SEM FÓRMULA</Carimbo>
          <Sfx name="error" atFrame={em(35.7, C5)} />
          <Flash em={em(35.7, C5)} cor={PLAY} forca={0.35} />
        </>
      ) : null}
      {frame >= ver ? (
        <>
          <Pilula em={ver} y={290} size={62} cor={BRANCO} rot={-2}>o que dá pra ver</Pilula>
          <Sfx name="pop" atFrame={ver} />
          {frame < trinta ? (
            <>
              <Print src="tf-1115-linha.png" em={marc} saiEm={trinta} x={90} y={420} w={900} h={380} rot={-1.2} ate={2.4} org="88% 12%" centrar={[0.88, 0.12]} dur={22} />
              <Sfx name="whoosh" atFrame={marc} />
              <Chip em={em(38.82, C5)} x={330} y={840} size={80} cor={AMARELO} rot={-3} saiEm={trinta}>canal de Shorts</Chip>
              <Sfx name="ding" atFrame={em(38.82, C5)} />
              <Clipe src="gravando-experimento.mp4" em={ver + 8} saiEm={trinta} x={240} y={960} w={600} h={460} rot={2} de={30} pos="50% 35%" />
            </>
          ) : (
            <>
              <Texto em={trinta} y={380} size={190} fundo={AMARELO} rot={-3} style={{ whiteSpace: "nowrap" }}>36 de 50</Texto>
              <Sfx name="ding" atFrame={trinta} />
              <div style={{ position: "absolute", left: 110, top: 680, width: 860, display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 14 }}>
                {pontos.map((i) => {
                  const q = grade + Math.floor(i * 0.9);
                  const ligado = i < 36 && frame >= q;
                  return <div key={i} style={{ width: 70, height: 70, borderRadius: 35, background: ligado ? AMARELO : "rgba(255,255,255,0.3)", border: ligado ? `5px solid ${BRANCO}` : "none", boxSizing: "border-box", transform: `scale(${ligado ? 1 : 0.85})` }} />;
                })}
              </div>
              <Print src="tf-1115-shorts36.png" em={em(40.5, C5)} x={110} y={1260} w={860} ate={1.04} />
              <Sfx name="coin" atFrame={grade + 10} />
              <Sfx name="coin" atFrame={grade + 24} />
            </>
          )}
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// C6 42,1 s: "No meu canal também teve pico! Quase mil e quinhentas views num dia, por volta de vinte de novembro. Dia vinte e dois?
// Uns novecentos! Passou mais rápido que o Flash!"
const C6 = 42.1;
const Cena6 = () => {
  const frame = useCurrentFrame();
  const card = em(43.8, C6);
  const sobe = interpolate(frame - card, [0, F(1.7)], [0, 1], clamp);
  const desce = interpolate(frame - em(47.15, C6), [0, F(1.5)], [0, 1], clamp);
  const raio = em(49.3, C6);
  return (
    <AbsoluteFill>
      {frame < card ? (
        <>
          <Pilula em={0} y={290} size={64} rot={-2}>no meu canal</Pilula>
          <Clipe src="celular-numeros.mp4" em={4} saiEm={card} x={150} y={420} w={780} h={800} rot={-2} de={20} pos="50% 30%" />
          <Carimbo em={em(43.26, C6)} saiEm={card} y={1240} size={120} rot={-4} cor={AMARELO} txt={MAGENTA}>TEVE PICO!</Carimbo>
          <Flash em={em(43.26, C6)} forca={0.4} />
          <Sfx name="ding" atFrame={em(43.26, C6)} />
        </>
      ) : null}
      {frame >= card ? (
        <>
          <Pilula em={card} y={290} size={52} cor={BRANCO} rot={-1}>views por dia, no meu Studio</Pilula>
          <div style={{ position: "absolute", left: 90, top: 400, width: 900, height: 640, borderRadius: 40, background: BRANCO, boxShadow: `0 20px 50px ${ESCURO}cc`, border: `10px solid ${AMARELO}`, boxSizing: "border-box", transform: `scale(${mola(frame, card, { damping: 12 })})` }}>
            <svg width="880" height="620" viewBox="0 0 880 620">
              <line x1="40" y1="560" x2="850" y2="560" stroke="#cdbac6" strokeWidth="6" />
              <path d="M40 540 C120 520 220 480 300 360 C380 240 440 100 520 90" stroke={PLAY} strokeWidth="16" fill="none" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - sobe} />
              <path d="M520 90 C600 100 700 270 820 360" stroke={PLAY} strokeWidth="16" fill="none" strokeLinecap="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - desce} />
              {sobe > 0.97 ? <circle cx="520" cy="90" r="20" fill={AMARELO} stroke={MAGENTA} strokeWidth="7" /> : null}
              {desce > 0.97 ? <circle cx="820" cy="360" r="20" fill={AMARELO} stroke={MAGENTA} strokeWidth="7" /> : null}
            </svg>
          </div>
          <Chip em={em(44.41, C6)} x={300} y={440} size={56} cor={MAGENTA} txt={BRANCO}>~1,5 mil</Chip>
          <Sfx name="coin" atFrame={em(44.41, C6)} />
          <Chip em={em(46.56, C6)} x={535} y={1075} size={52} cor={BRANCO} borda={AMARELO}>~20/11</Chip>
          <Chip em={em(47.57, C6)} x={790} y={1075} size={52} cor={BRANCO} borda={AMARELO}>22/11</Chip>
          <Chip em={em(48.26, C6)} x={740} y={690} size={56} cor={MAGENTA} txt={BRANCO}>~900</Chip>
          <Sfx name="pop" atFrame={em(46.56, C6)} />
          <Sfx name="error" atFrame={em(48.26, C6)} />
          {frame >= raio ? (
            <>
              <div style={{ position: "absolute", left: interpolate(frame - raio, [0, 14], [-300, 1100], clamp), top: 500, transform: "rotate(-8deg)" }}><Raio size={300} /></div>
              <Carimbo em={raio + 6} y={1200} size={62} rot={-3} cor={AMARELO} txt={MAGENTA}>mais rápido que o Flash</Carimbo>
              <Flash em={raio} forca={0.5} />
              <Sfx name="whoosh" atFrame={raio} />
            </>
          ) : null}
        </>
      ) : null}
    </AbsoluteFill>
  );
};

// C7 50,77 s: "Então não decida olhando um dia só! Comenta PICO se o seu gráfico já fez essa curva!"
const C7 = 50.77;
const Cena7 = () => {
  const frame = useCurrentFrame();
  const pico = em(53.29, C7);
  const comenta = em(52.82, C7);
  const curva = em(54.13, C7);
  return (
    <AbsoluteFill>
      {frame < comenta ? (
        <>
          <Texto em={0} y={420} size={230} fundo={AMARELO} rot={-3} style={{ whiteSpace: "nowrap" }}>1 DIA</Texto>
          <div style={{ position: "absolute", left: 0, right: 0, top: 760, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, em(51.69, C7), { damping: 6 })})` }}><Xis size={260} /></div>
          <Pilula em={em(51.3, C7)} y={1100} size={64} cor={BRANCO} rot={2}>não decide a curva</Pilula>
          <Sfx name="error" atFrame={em(51.69, C7)} />
          <Flash em={0} cor={PLAY} forca={0.3} />
        </>
      ) : (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 290, display: "flex", justifyContent: "center", transform: `scale(${mola(frame, comenta)})` }}>
            <Logo largura={420} />
          </div>
          <Sfx name="coin" atFrame={comenta} />
          {frame >= pico ? <Texto em={pico} y={700} size={300} fundo={AMARELO} rot={-3} style={{ whiteSpace: "nowrap" }}>PICO</Texto> : null}
          <Flash em={pico} forca={0.4} />
          <Sfx name="ding" atFrame={pico} />
          <Chip em={curva} x={110} y={1090} size={52} cor={BRANCO}>se o seu gráfico já fez essa curva</Chip>
          <Sfx name="pop" atFrame={curva} />
          <svg width="900" height="190" viewBox="0 0 900 190" style={{ position: "absolute", left: 90, top: 1190 }}>
            <path d="M20 170 C130 170 190 20 300 20 C410 20 450 140 580 140 C700 140 780 120 880 110" stroke={AMARELO} strokeWidth="14" fill="none" strokeLinecap="round" strokeDasharray="1000" strokeDashoffset={1000 - 1000 * interpolate(frame - curva, [0, F(1.5)], [0, 1], clamp)} />
          </svg>
        </>
      )}
    </AbsoluteFill>
  );
};

const CENAS = [[0, Cena1], [C2, Cena2], [C3, Cena3], [C4, Cena4], [C5, Cena5], [C6, Cena6], [C7, Cena7]];

export const ShortCurvaDoPico = ({ words = [] }) => {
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

// Capa (still 1080x1920, zona segura y 285–1635): barras em queda (2 milhões, 900 mil, 400 mil), "900 MIL" e "-55%".
export const CapaCurvaDoPico = () => (
  <FundoAY>
    <Logo largura={300} coracao={false} style={{ position: "absolute", left: 390, top: 300 }} />
    {[[200, 420, AMARELO, "2M"], [540, 190, BRANCO, "900 mil"], [880, 84, PLAY, "400 mil"]].map(([cx, h, cor, r], i) => (
      <div key={i}>
        <div style={{ position: "absolute", left: cx - 125, top: 1400 - h, width: 250, height: h, background: cor, borderRadius: "26px 26px 0 0", boxShadow: `0 12px 0 ${ESCURO}66` }} />
        <div style={{ position: "absolute", left: cx - 140, top: 1400 - h - 80, width: 280, textAlign: "center", ...FONT, fontSize: 54, color: BRANCO, textShadow: `0 5px 0 ${ESCURO}` }}>{r}</div>
      </div>
    ))}
    <div style={{ position: "absolute", left: 0, right: 0, top: 600, display: "flex", justifyContent: "center", transform: "rotate(-3deg)" }}>
      <div style={{ ...FONT, fontSize: 210, color: MAGENTA, background: AMARELO, padding: "0 56px", borderRadius: 70, boxShadow: `0 16px 0 ${ESCURO}`, border: `8px solid ${BRANCO}`, whiteSpace: "nowrap" }}>900 MIL</div>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1470, display: "flex", justifyContent: "center", transform: "rotate(3deg)" }}>
      <div style={{ ...FONT, fontSize: 130, color: BRANCO, background: PLAY, padding: "0 50px", borderRadius: 50, border: `8px solid ${BRANCO}`, whiteSpace: "nowrap" }}>-55%</div>
    </div>
  </FundoAY>
);
