// Simulação do engarrafamento fantasma (Raio-X 3D · EP02). Tudo determinístico e pré-calculado.
//
// ESTRADA: uma faixa, carros em fila. O carro 0 freia de leve; cada carro de trás reage com
// atraso (TAU) e freia mais forte, até alguém parar. O ponto de parada anda para trás.
// Posição x cresce para a frente; na cena 3D o carro fica em z = -x.
//
// ANEL: experimento de Sugiyama et al. (2008): 22 carros numa pista circular de 230 m.
// A onda nasce sem obstáculo e anda para trás; no fim, um carro "calmo" desfaz a onda
// (Stern et al., 2018).

export const V0 = 6; // velocidade de cruzeiro (unidades/s)
export const ESPACO = 12; // distância entre carros andando (centro a centro)
export const TAU = 1.1; // atraso de reação de um carro para o próximo
export const T_LIDER = 1.0; // instante (tempo de simulação) em que o carro 0 freia
export const DAVI = 9; // índice do carro do Davi
export const N_CARROS = 13; // carros na fila (0 = o que freou primeiro)
export const N_FRENTE = 2; // carros à frente do 0, que seguem sem frear
export const COMPRIMENTO = 4.4;

const RAMPA_FREIA = 1.2;
const RAMPA_ACELERA = 2.0;
const PROF = [0.25, 0.5, 0.75, 0.92]; // quanto cada um dos primeiros freia (fração de V0)
const PLATO = [0, 0.15, 0.35, 0.6, 0.9, 1.3]; // quanto tempo fica no fundo da freada

const suave = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

const perfil = (i) => ({
  t0: T_LIDER + i * TAU,
  prof: i < 0 ? 0 : i < PROF.length ? PROF[i] : 1,
  plato: i < 0 ? 0 : i < PLATO.length ? PLATO[i] : 1.6,
});

// fração de freada do carro i no tempo t (0 = livre, 1 = parado)
const freada = (i, t) => {
  const { t0, prof, plato } = perfil(i);
  if (prof === 0) return 0;
  const u = t - t0;
  if (u <= 0) return 0;
  if (u < RAMPA_FREIA) return prof * suave(u / RAMPA_FREIA);
  if (u < RAMPA_FREIA + plato) return prof;
  return prof * (1 - suave((u - RAMPA_FREIA - plato) / RAMPA_ACELERA));
};

export const SIM_MIN = -1;
export const SIM_MAX = 26;
const DT = 1 / 120;
const PASSOS = Math.ceil((SIM_MAX - SIM_MIN) / DT) + 1;

// tabela [carro][passo] de posição e velocidade (carros -N_FRENTE..N_CARROS-1)
const tabela = (() => {
  const out = {};
  for (let i = -N_FRENTE; i < N_CARROS; i++) {
    const x = new Float32Array(PASSOS);
    const v = new Float32Array(PASSOS);
    let pos = -i * ESPACO;
    for (let k = 0; k < PASSOS; k++) {
      const t = SIM_MIN + k * DT;
      const vel = V0 * (1 - freada(i, t));
      x[k] = pos;
      v[k] = vel;
      pos += vel * DT;
    }
    out[i] = { x, v };
  }
  return out;
})();

const ler = (arr, t) => {
  const f = Math.min(PASSOS - 1, Math.max(0, (t - SIM_MIN) / DT));
  const k = Math.floor(f);
  const r = f - k;
  return k + 1 < PASSOS ? arr[k] * (1 - r) + arr[k + 1] * r : arr[k];
};

export const carro = (i, t) => {
  const c = tabela[i];
  const x = ler(c.x, t);
  const v = ler(c.v, t);
  const v2 = ler(c.v, t + 0.05);
  return { x, v, freando: v2 < v - 0.01 || v < 0.3 * V0 };
};

export const indices = () => Array.from({ length: N_CARROS + N_FRENTE }, (_, k) => k - N_FRENTE);

// trecho da estrada onde os carros estão quase parados (a "onda")
export const onda = (t) => {
  let min = Infinity;
  let max = -Infinity;
  let intensidade = 0;
  for (let i = 0; i < N_CARROS; i++) {
    const { x, v } = carro(i, t);
    const lento = 1 - v / V0;
    if (lento > 0.45) {
      min = Math.min(min, x);
      max = Math.max(max, x);
      intensidade = Math.max(intensidade, lento);
    }
  }
  return intensidade > 0 ? { de: min - 3.5, ate: max + 3.5, intensidade } : null;
};

// menor distância entre para-choques (para conferir que ninguém bate)
export const menorFolga = () => {
  let menor = Infinity;
  for (let k = 0; k < PASSOS; k += 6) {
    for (let i = -N_FRENTE + 1; i < N_CARROS; i++) {
      const d = tabela[i - 1].x[k] - tabela[i].x[k] - COMPRIMENTO;
      menor = Math.min(menor, d);
    }
  }
  return menor;
};

// ---------------- ANEL (pista circular) ----------------
export const ANEL_N = 22;
export const ANEL_R = 230 / (2 * Math.PI); // 230 m de circunferência
const W0 = 0.42; // rad/s dos carros livres (acelerado para caber no vídeo)
const W_ONDA = 0.14; // rad/s da onda andando para trás
const SIGMA = 0.45;
const ANEL_DT = 1 / 120;
export const ANEL_MAX = 18;
const ANEL_PASSOS = Math.ceil(ANEL_MAX / ANEL_DT) + 1;
export const CALMO = 5; // carro que desfaz a onda

const wrap = (a) => {
  let r = (a + Math.PI) % (2 * Math.PI);
  if (r < 0) r += 2 * Math.PI;
  return r - Math.PI;
};

// amp(t): 0 = fluxo livre, 1 = onda formada. tempos dados no tempo do anel (s).
export const criaAnel = ({ nasce = [2.5, 6.5], some = [12.5, 15.5] }) => {
  const amp = (t) => suave((t - nasce[0]) / (nasce[1] - nasce[0])) * (1 - suave((t - some[0]) / (some[1] - some[0])));
  const th = new Float32Array(ANEL_N * ANEL_PASSOS);
  const vv = new Float32Array(ANEL_N * ANEL_PASSOS);
  const pos = Array.from({ length: ANEL_N }, (_, i) => (i * 2 * Math.PI) / ANEL_N);
  for (let k = 0; k < ANEL_PASSOS; k++) {
    const t = k * ANEL_DT;
    const a = amp(t);
    const centro = 0.6 - W_ONDA * t;
    const vel = pos.map((p, i) => {
      const lento = a * 0.8 * Math.exp(-((wrap(p - centro) / SIGMA) ** 2));
      // depois que a onda some, os carros voltam a se espaçar por igual
      const frente = wrap(pos[(i + 1) % ANEL_N] - p + Math.PI) + Math.PI;
      const tras = wrap(p - pos[(i - 1 + ANEL_N) % ANEL_N] + Math.PI) + Math.PI;
      const iguala = (1 - a) * 0.5 * (frente - tras);
      return W0 * (1 - lento) + iguala;
    });
    for (let i = 0; i < ANEL_N; i++) {
      th[i * ANEL_PASSOS + k] = pos[i];
      vv[i * ANEL_PASSOS + k] = vel[i];
      pos[i] += vel[i] * ANEL_DT;
    }
  }
  const lerAnel = (arr, i, t) => {
    const f = Math.min(ANEL_PASSOS - 1, Math.max(0, t / ANEL_DT));
    const k = Math.floor(f);
    const r = f - k;
    const b = i * ANEL_PASSOS;
    return k + 1 < ANEL_PASSOS ? arr[b + k] * (1 - r) + arr[b + k + 1] * r : arr[b + k];
  };
  return {
    amp,
    carro: (i, t) => ({ ang: lerAnel(th, i, t), v: lerAnel(vv, i, t) / W0 }),
    centroOnda: (t) => 0.6 - W_ONDA * t,
    menorFolga: () => {
      let menor = Infinity;
      for (let k = 0; k < ANEL_PASSOS; k += 6)
        for (let i = 0; i < ANEL_N; i++) {
          const d = wrap(th[((i + 1) % ANEL_N) * ANEL_PASSOS + k] - th[i * ANEL_PASSOS + k] + Math.PI) + Math.PI;
          menor = Math.min(menor, d * ANEL_R);
        }
      return menor;
    },
  };
};
