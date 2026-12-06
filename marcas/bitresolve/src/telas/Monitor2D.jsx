import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const ROXO = "#7c5cf0";

const Cartao = ({ n, titulo, texto, entrada, destaque }) => (
  <div
    style={{
      background: "#fff",
      borderRadius: 26,
      padding: "30px 38px",
      boxShadow: "0 10px 30px rgba(40,20,120,0.18)",
      border: destaque ? `6px solid ${ROXO}` : "6px solid transparent",
      transform: `translateY(${(1 - entrada) * 60}px) scale(${0.9 + entrada * 0.1})`,
      opacity: entrada,
    }}
  >
    <div style={{ fontSize: 60, fontWeight: 800, color: ROXO }}>
      {n}. {titulo}
    </div>
    {texto ? <div style={{ fontSize: 44, color: "#3b3561", marginTop: 10, lineHeight: 1.25 }}>{texto}</div> : null}
  </div>
);

const Briefing = ({ t, fps }) => {
  const notas = ["mudar cor?", "logo maior", "+1 gráfico", "fonte?", "piada", "slide 14", "dados 2019", "foto time", "rever", "título v6"];
  return (
    <div style={{ position: "relative", height: "100%" }}>
      <div style={{ fontSize: 62, fontWeight: 800, color: "#1f1a3d" }}>BRIEFING · Cliente Aurora</div>
      {["Fechar o projeto até sexta", "Mostrar o resultado do piloto", "Pedir aprovação do orçamento"].map((o, i) => {
        const c = spring({ frame: t - 8 - i * 6, fps, config: { damping: 14 } });
        return (
          <div key={o} style={{ position: "relative", fontSize: 46, color: "#2c2650", margin: "34px 0 0 10px" }}>
            {i + 1}. {o}
            <div
              style={{
                position: "absolute",
                left: -22,
                top: -14,
                width: 720,
                height: 86,
                border: "5px solid #ef4444",
                borderRadius: "50%",
                transform: `scale(${c})`,
                opacity: c,
              }}
            />
          </div>
        );
      })}
      {notas.map((n, i) => {
        const e = spring({ frame: t - i * 2, fps, config: { damping: 12 } });
        return (
          <div
            key={n}
            style={{
              position: "absolute",
              left: 10 + ((i * 197) % 620),
              top: 440 + Math.floor(i / 4) * 150 + ((i * 37) % 40),
              background: ["#fde047", "#f9a8d4", "#86efac", "#93c5fd"][i % 4],
              padding: "16px 22px",
              fontSize: 38,
              color: "#3f3a2a",
              transform: `rotate(${((i * 47) % 20) - 10}deg) scale(${e})`,
              boxShadow: "0 4px 10px rgba(0,0,0,0.15)",
            }}
          >
            {n}
          </div>
        );
      })}
    </div>
  );
};

const Cursor = ({ x, y }) => (
  <svg width="90" height="90" viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: y }}>
    <path d="M3 2l7 19 2.5-7.5L20 11z" fill="#111" stroke="#fff" strokeWidth="1.2" />
  </svg>
);

export const Monitor2D = ({ modo, t }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const zoom = interpolate(t, [0, 120], [1, 1.06], { extrapolateRight: "clamp" });
  const tremor = Math.sin(frame * 0.9) * 3;
  let conteudo = null;
  if (modo === "briefing") conteudo = <Briefing t={t} fps={fps} />;
  if (modo === "objetivo") {
    const e = spring({ frame: t - 4, fps, config: { damping: 13 } });
    const cx = interpolate(t, [0, 30, 45, 70], [700, 480, 520, 760], { extrapolateRight: "clamp" });
    conteudo = (
      <div style={{ position: "relative", height: "100%" }}>
        <Cartao n={1} titulo="Objetivo" texto="Aprovar o orçamento do projeto Aurora nesta reunião." entrada={e} destaque />
        <div style={{ marginTop: 40, display: "inline-block", background: ROXO, color: "#fff", fontSize: 48, fontWeight: 800, padding: "20px 40px", borderRadius: 18 }}>
          Adicionar tudo
        </div>
        <Cursor x={cx + tremor} y={220 + tremor} />
      </div>
    );
  }
  if (modo === "publico") {
    const e = spring({ frame: t - 4, fps, config: { damping: 13 } });
    conteudo = (
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <Cartao n={1} titulo="Objetivo" texto="Aprovar o orçamento nesta reunião." entrada={1} />
        <Cartao n={2} titulo="Público + promessa" texto="Diretoria da Aurora: lançamento pronto em 3 semanas." entrada={e} destaque />
      </div>
    );
  }
  if (modo === "passos") {
    conteudo = (
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        {[
          ["Objetivo", "O que precisa ser decidido."],
          ["Público", "Para quem e o que ganham."],
          ["Próximo passo", "Quem faz o quê, até quando."],
        ].map(([ti, tx], i) => (
          <Cartao key={ti} n={i + 1} titulo={ti} texto={tx} entrada={spring({ frame: t - 6 - i * 14, fps, config: { damping: 13 } })} destaque={t > 6 + i * 14 && t < 20 + i * 14} />
        ))}
      </div>
    );
  }
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #2b2470 0%, #0b0a24 75%)", alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          width: width * 0.9,
          height: height * 0.56,
          marginTop: height * 0.08,
          background: "#101014",
          borderRadius: 40,
          padding: 26,
          boxShadow: "0 40px 80px rgba(0,0,0,0.5), 0 0 120px rgba(124,92,240,0.35)",
          transform: `scale(${zoom}) rotate(-1.2deg)`,
        }}
      >
        <div style={{ width: "100%", height: "100%", background: "#efedff", borderRadius: 22, padding: 44, overflow: "hidden", fontFamily: "inherit" }}>
          {conteudo}
        </div>
      </div>
    </AbsoluteFill>
  );
};
