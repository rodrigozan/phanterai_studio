import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, radii, shadows } from "../theme";
import { Cartao, FONT, Rotulo, aparece, clamp, marca, pasta, useSlug } from "../base";

const Z = { okhu: "#4FA3D1", imbali: "#6FBF5B", zuri: "#E0663A", ayana: "#D9B26A", mbeze: "#9FB8FF", kasembe: "#F2B544", ted: "#E9D9B6" };

const Titulinho = ({ children, y = 150 }) => (
  <div style={{ position: "absolute", top: y, left: 0, right: 0, textAlign: "center", color: colors.amarelo, fontWeight: 900, fontSize: 84, textTransform: "uppercase", letterSpacing: 3 }}>{children}</div>
);

const em = (frame, m, k, dur = 14) => aparece(frame, (m?.[k] ?? 0) - 4, dur);

const Chip = ({ children, cor = colors.amarelo, fundo = colors.roxo, o = 1, style }) => (
  <div style={{ opacity: o, transform: `translateY(${(1 - o) * 40}px)`, background: fundo, border: `4px solid ${cor}`, borderRadius: radii.lg, color: colors.branco, boxShadow: shadows.suave, ...style }}>{children}</div>
);

export const DoisMundos = ({ marcas }) => {
  const frame = useCurrentFrame();
  const a = em(frame, marcas, "a"), b = em(frame, marcas, "b"), c = em(frame, marcas, "c");
  return (
    <AbsoluteFill>
      <Titulinho y={140}>Dois mundos, um método</Titulinho>
      <div style={{ position: "absolute", left: 140, right: 140, top: 310, display: "flex", gap: 60 }}>
        <Chip o={a} style={{ flex: 1, padding: "48px 40px", textAlign: "center" }}>
          <div style={{ fontSize: 110, fontWeight: 900, textTransform: "uppercase", color: colors.amarelo }}>Orikanda</div>
          <div style={{ fontSize: 54, fontWeight: 700, marginTop: 14 }}>mundo novo, criado agora, do zero</div>
          <div style={{ fontSize: 44, fontWeight: 700, marginTop: 10, color: colors.cinza }}>nome dado pelo Claude</div>
        </Chip>
        <Chip o={b} cor={Z.kasembe} fundo={colors.roxoEscuro} style={{ flex: 1, padding: "48px 40px", textAlign: "center" }}>
          <div style={{ fontSize: 110, fontWeight: 900, textTransform: "uppercase", color: Z.kasembe }}>Zanathos</div>
          <div style={{ fontSize: 54, fontWeight: 700, marginTop: 14 }}>o mundo dos meus Shorts</div>
          <div style={{ fontSize: 44, fontWeight: 700, marginTop: 10, color: colors.cinza }}>afrofuturista, sem elfos nem orcs</div>
        </Chip>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 810, textAlign: "center", opacity: c, color: colors.branco, fontSize: 60, fontWeight: 800 }}>Em cada passo: o que saiu nos dois</div>
    </AbsoluteFill>
  );
};

const PASSOS = ["O chão", "A origem", "A falta", "O defeito", "A queda", "Os povos", "O cânone"];

export const Passos = ({ marcas }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Titulinho y={140}>Os 7 passos</Titulinho>
      <div style={{ position: "absolute", left: 150, right: 150, top: 300, display: "flex", flexWrap: "wrap", gap: 26, justifyContent: "center" }}>
        {PASSOS.map((p, i) => {
          const o = aparece(frame, (marcas.a ?? 0) + i * 9, 14);
          const ult = i === PASSOS.length - 1;
          return (
            <Chip key={p} o={o} cor={ult ? colors.branco : colors.amarelo} fundo={ult ? colors.amarelo : colors.roxo} style={{ width: 380, padding: "26px 10px", textAlign: "center", color: ult ? colors.roxoEscuro : colors.branco }}>
              <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: 4, opacity: 0.8 }}>PASSO {i + 1}</div>
              <div style={{ fontSize: 64, fontWeight: 900, textTransform: "uppercase" }}>{p}</div>
            </Chip>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const PromptCard = ({ texto, rotulo, dur }) => {
  const frame = useCurrentFrame();
  const n = Math.floor(interpolate(frame, [14, Math.max(40, dur - 50)], [0, texto.length], clamp));
  const caret = Math.floor(frame / 12) % 2 === 0;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 180, right: 180, top: 230, background: colors.cinza, borderRadius: radii.lg, border: `6px solid ${colors.roxo}`, boxShadow: shadows.suave, padding: "42px 56px", minHeight: 420 }}>
        <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 4, color: colors.roxo, textTransform: "uppercase", marginBottom: 18 }}>{rotulo ?? "Prompt"}</div>
        <div style={{ fontSize: 56, fontWeight: 700, color: colors.preto, lineHeight: 1.12 }}>
          {texto.slice(0, n)}
          <span style={{ opacity: caret ? 1 : 0, color: colors.roxo }}>|</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Regra = ({ marcas }) => {
  const frame = useCurrentFrame();
  const a = em(frame, marcas, "a"), b = em(frame, marcas, "b"), c = em(frame, marcas, "c", 18);
  return (
    <AbsoluteFill>
      <Titulinho y={140}>Regra de ouro</Titulinho>
      <div style={{ position: "absolute", left: 160, right: 160, top: 310, display: "flex", gap: 50 }}>
        <Chip o={a} style={{ flex: 1, padding: "50px 30px", textAlign: "center", fontSize: 76, fontWeight: 900, textTransform: "uppercase" }}>Peça a fonte</Chip>
        <Chip o={b} style={{ flex: 1, padding: "50px 30px", textAlign: "center", fontSize: 76, fontWeight: 900, textTransform: "uppercase" }}>Peça que avise o que é invenção</Chip>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 690, textAlign: "center", opacity: c, color: colors.amarelo, fontSize: 90, fontWeight: 900, textTransform: "uppercase", transform: `scale(${0.92 + 0.08 * c})` }}>Inspirado, não copiado</div>
    </AbsoluteFill>
  );
};

export const Dupla = ({ marcas }) => {
  const frame = useCurrentFrame();
  const a = em(frame, marcas, "a"), b = em(frame, marcas, "b");
  const seta = aparece(frame, (marcas.b ?? 0) - 14, 12);
  return (
    <AbsoluteFill>
      <Titulinho y={140}>Faltas viram necessidades</Titulinho>
      <div style={{ position: "absolute", left: 150, right: 150, top: 330, display: "flex", alignItems: "center", gap: 36 }}>
        <Chip o={a} cor={colors.cinza} fundo={colors.roxoEscuro} style={{ flex: 1, padding: "60px 20px", textAlign: "center" }}>
          <div style={{ fontSize: 150, fontWeight: 900, color: colors.cinza }}>6</div>
          <div style={{ fontSize: 60, fontWeight: 800, textTransform: "uppercase" }}>rostos soltos</div>
        </Chip>
        <div style={{ fontSize: 120, color: colors.amarelo, fontWeight: 900, opacity: seta }}>→</div>
        <Chip o={b} style={{ flex: 1, padding: "60px 20px", textAlign: "center" }}>
          <div style={{ fontSize: 150, fontWeight: 900, color: colors.amarelo }}>6</div>
          <div style={{ fontSize: 60, fontWeight: 800, textTransform: "uppercase" }}>necessidades</div>
        </Chip>
      </div>
    </AbsoluteFill>
  );
};

export const Equacao = ({ marcas }) => {
  const frame = useCurrentFrame();
  const itens = [["a", "Necessidade"], ["b", "Função"], ["c", "Deus com história"]];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 90, right: 90, top: 380, display: "flex", alignItems: "center", justifyContent: "center", gap: 30 }}>
        {itens.map(([k, t], i) => (
          <div key={k} style={{ display: "flex", alignItems: "center", gap: 30 }}>
            <Chip o={em(frame, marcas, k)} cor={i === 2 ? colors.branco : colors.amarelo} fundo={i === 2 ? colors.amarelo : colors.roxo} style={{ padding: "36px 40px", fontSize: 70, fontWeight: 900, textTransform: "uppercase", color: i === 2 ? colors.roxoEscuro : colors.branco }}>{t}</Chip>
            {i < 2 && <div style={{ fontSize: 90, color: colors.amarelo, fontWeight: 900, opacity: em(frame, marcas, itens[i + 1][0]) }}>→</div>}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const Tres = ({ marcas }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Titulinho y={140}>Cada Ancestral tem</Titulinho>
      <div style={{ position: "absolute", left: 160, right: 160, top: 330, display: "flex", gap: 44 }}>
        {[["a", "Um verbo", "Revelar, brotar, curvar"], ["b", "Uma cor", "Dourado, verde, branco"], ["c", "Um defeito", "Consequência da função"]].map(([k, t, s]) => (
          <Chip key={k} o={em(frame, marcas, k)} style={{ flex: 1, padding: "56px 20px", textAlign: "center" }}>
            <div style={{ fontSize: 84, fontWeight: 900, textTransform: "uppercase", color: colors.amarelo }}>{t}</div>
            <div style={{ fontSize: 44, fontWeight: 700, marginTop: 14, color: colors.cinza }}>{s}</div>
          </Chip>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const Pendente = ({ marcas }) => {
  const frame = useCurrentFrame();
  const itens = [["Okhu", "as águas", Z.okhu], ["Zuri-Ndaba", "ferro e fogo", Z.zuri], ["Ayana", "a memória", Z.ayana], ["Mbeze", "o céu", Z.mbeze]];
  return (
    <AbsoluteFill>
      <Titulinho y={130}>Zanathos: defeitos a criar</Titulinho>
      <div style={{ position: "absolute", left: 120, right: 120, top: 300, display: "flex", gap: 30 }}>
        {itens.map(([n, d, cor], i) => (
          <Chip key={n} o={aparece(frame, (marcas.a ?? 0) + i * 10, 14)} cor={cor} fundo={colors.roxoEscuro} style={{ flex: 1, padding: "44px 12px", textAlign: "center" }}>
            <div style={{ fontSize: 64, fontWeight: 900, color: cor, textTransform: "uppercase" }}>{n}</div>
            <div style={{ fontSize: 42, fontWeight: 700, color: colors.cinza, marginTop: 6 }}>{d}</div>
            <div style={{ fontSize: 50, fontWeight: 900, color: colors.amarelo, marginTop: 36, textTransform: "uppercase" }}>defeito: ?</div>
          </Chip>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const Cicatrizes = ({ marcas }) => {
  const frame = useCurrentFrame();
  const itens = [["a", "Pântano da Boiúna", "a vida transbordou e apodreceu"], ["b", "Deserto de Cobre", "a vida foi sugada até o fim"], ["c", "Lago de Iara", "o rasgo central, cheio de água"], ["d", "Serras de Xangô", "o céu aberto, onde os raios se juntam"]];
  return (
    <AbsoluteFill>
      <Titulinho y={125}>A queda de Mutapê no mapa</Titulinho>
      <div style={{ position: "absolute", left: 130, right: 130, top: 290, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30 }}>
        {itens.map(([k, t, s]) => (
          <Chip key={k} o={em(frame, marcas, k)} style={{ padding: "34px 36px" }}>
            <div style={{ fontSize: 66, fontWeight: 900, color: colors.amarelo, textTransform: "uppercase" }}>{t}</div>
            <div style={{ fontSize: 44, fontWeight: 700, marginTop: 6 }}>{s}</div>
          </Chip>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const Povos = ({ marcas }) => {
  const frame = useCurrentFrame();
  const itens = [["a", "Mboitá", "Boiúna · cobra grande tupi"], ["b", "Yarandê", "Iara · mãe-d'água"], ["c", "Ebitu", "Abiku · criança-espírito iorubá"], ["d", "Ndulá", "Impundulu · pássaro-relâmpago zulu"]];
  return (
    <AbsoluteFill>
      <Titulinho y={125}>Quatro povos, quatro figuras reais</Titulinho>
      <div style={{ position: "absolute", left: 130, right: 130, top: 290, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 30 }}>
        {itens.map(([k, t, s]) => (
          <Chip key={k} o={em(frame, marcas, k)} style={{ padding: "34px 36px" }}>
            <div style={{ fontSize: 76, fontWeight: 900, color: colors.amarelo, textTransform: "uppercase" }}>{t}</div>
            <div style={{ fontSize: 44, fontWeight: 700, marginTop: 6 }}>{s}</div>
          </Chip>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const Citacao = ({ marcas, rotulo, texto, autor }) => {
  const frame = useCurrentFrame();
  const a = em(frame, marcas, "a", 18);
  return (
    <AbsoluteFill>
      <Titulinho y={150}>{rotulo}</Titulinho>
      <div style={{ position: "absolute", left: 200, right: 200, top: 330, opacity: a, transform: `translateY(${(1 - a) * 30}px)`, background: colors.cinza, borderRadius: radii.lg, border: `6px solid ${colors.roxo}`, padding: "50px 60px", boxShadow: shadows.suave }}>
        <div style={{ fontSize: 70, fontWeight: 800, color: colors.preto, lineHeight: 1.1 }}>“{texto}”</div>
        <div style={{ fontSize: 40, fontWeight: 800, color: colors.roxo, marginTop: 22, textTransform: "uppercase", letterSpacing: 3 }}>{autor}</div>
      </div>
    </AbsoluteFill>
  );
};

export const Recap = ({ marcas }) => {
  const frame = useCurrentFrame();
  const itens = ["a", "b", "c", "d", "e", "f", "g"];
  return (
    <AbsoluteFill>
      <Titulinho y={100}>7 passos</Titulinho>
      <div style={{ position: "absolute", left: 460, top: 215, display: "flex", flexDirection: "column", gap: 8 }}>
        {itens.map((k, i) => {
          const o = em(frame, marcas, k);
          return (
            <div key={k} style={{ display: "flex", alignItems: "center", gap: 26, opacity: o, transform: `translateX(${(1 - o) * -60}px)` }}>
              <div style={{ width: 60, height: 60, borderRadius: 16, background: colors.amarelo, color: colors.roxoEscuro, fontWeight: 900, fontSize: 44, display: "flex", alignItems: "center", justifyContent: "center" }}>✓</div>
              <div style={{ fontSize: 54, fontWeight: 900, color: colors.branco, textTransform: "uppercase" }}>{PASSOS[i]}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const Zan = ({ img, titulo, sub, itens = [], marcas = {}, cor = Z.kasembe }) => {
  const slug = useSlug();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 190, top: 112, width: 432, height: 768, borderRadius: 38, overflow: "hidden", border: `6px solid ${cor}`, boxShadow: `0 0 60px ${cor}66, ${shadows.suave}`, transform: `translateY(${(1 - sp) * 50}px) rotate(${(1 - sp) * -3}deg)`, opacity: sp }}>
        <Img src={pasta(slug, `zanathos/${img}.png`)} style={{ width: 432, height: 768, objectFit: "cover", display: "block" }} />
      </div>
      <div style={{ position: "absolute", left: 720, right: 130, top: 140 }}>
        <div style={{ opacity: sp, fontSize: 40, fontWeight: 800, letterSpacing: 6, color: cor, textTransform: "uppercase" }}>No meu mundo</div>
        <div style={{ opacity: sp, fontSize: 130, fontWeight: 900, color: colors.branco, textTransform: "uppercase", lineHeight: 0.95 }}>{titulo}</div>
        {sub && <div style={{ opacity: sp, fontSize: 50, fontWeight: 700, color: colors.cinza, marginTop: 8 }}>{sub}</div>}
        <div style={{ marginTop: 34, display: "flex", flexDirection: "column", gap: 16 }}>
          {itens.map((t, i) => {
            const o = aparece(frame, (marcas[`i${i}`] ?? 14 + i * 8) - 4, 14);
            return (
              <div key={t} style={{ opacity: o, transform: `translateX(${(1 - o) * 50}px)`, background: colors.roxo, borderLeft: `14px solid ${cor}`, borderRadius: radii.md, padding: "12px 26px 16px", fontSize: 54, fontWeight: 800, color: colors.branco, lineHeight: 1.05 }}>{t}</div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const FinalCanal = ({ marcas }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const b = aparece(frame, (marcas.a ?? 0) - 10, 18);
  const pulso = 1 + 0.03 * Math.sin(frame / 7);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", background: colors.roxoEscuro }}>
      <div style={{ textAlign: "center", transform: `scale(${0.9 + a * 0.1})`, opacity: a, marginTop: -40 }}>
        <Img src={marca("simbolo-amarelo.png")} style={{ height: 330 }} />
        <div><Img src={marca("logotipo-amarelo.png")} style={{ height: 70, marginTop: 20 }} /></div>
        <div style={{ marginTop: 40, display: "inline-block", opacity: b, transform: `scale(${pulso})`, background: colors.amarelo, color: colors.roxoEscuro, fontWeight: 900, fontSize: 84, textTransform: "uppercase", padding: "12px 56px", borderRadius: radii.pill, fontFamily: FONT }}>Inscreva-se no canal</div>
        <div style={{ marginTop: 22, color: colors.cinza, fontWeight: 800, fontSize: 56, opacity: b }}>@rodzandonadi</div>
      </div>
    </AbsoluteFill>
  );
};
