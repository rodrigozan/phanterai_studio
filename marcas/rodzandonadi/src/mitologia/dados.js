import { DIMS } from "../base";

const CAPS = [
  "01-voce-sabe-desenhar-mapas", "02-mapa-lugares-do-mundo", "03-origem-ndarua-e-yembe", "04-dez-faltas", "05-tabela-sete-ancestrais", "06-queda-de-mutape",
  "07-povos-tabela-1", "08-povos-nota-invencao", "09-mitologia-md-texto", "10-contradicoes-inicio", "11-contradicoes-meio", "12-regras-sem-consequencia",
];
CAPS.forEach((c) => { DIMS[c] = [1280, 715]; });

export const ETAPAS_MIT = ["Chão", "Origem", "Falta", "Defeito", "Queda", "Povos", "Cânone"];

const C = (n) => CAPS.find((c) => c.startsWith(n));

const PROMPT_2 = "É pra um vídeo de YouTube. Quero um mundo afrofuturista, sem elfos nem orcs, inspirado em mitos africanos e brasileiros. Pode inventar tudo. Estilo pergaminho.";
const PROMPT_4 = "Agora, antes de criar os outros deuses: o que Orikanda precisa ter para existir? Liste as faltas, uma por frase, começando com \"Faltava\".";

export const CENAS_MIT = [
  {
    id: "S01",
    etapa: null,
    shots: [
      { de: 0, tipo: "captura", img: C("01"), dest: { x: 262, y: 142, w: 690, h: 42 }, rotulo: "A conversa começou assim" },
      { de: "foi assim que nasceu", tipo: "zan", img: "ep1-mapa-final", titulo: "Zanathos", sub: "o mundo dos meus Shorts" },
      { de: "nesta vez eu refiz", tipo: "titulo", titulo: "Mitologia com IA", sub: "7 passos · do zero · com os prompts" },
    ],
    etiquetas: [],
  },
  {
    id: "S02",
    etapa: -1,
    shots: [
      { de: 0, tipo: "grafico", comp: "DoisMundos", marcas: { a: "o mundo novo se chama", b: "a cada passo eu te mostro", c: "para voce ver o mesmo" } },
      { de: "se voce escreve fantasia", tipo: "grafico", comp: "Passos", marcas: { a: "se voce escreve fantasia" } },
    ],
    etiquetas: [],
  },
  {
    id: "S03",
    etapa: 0,
    shots: [
      { de: 0, tipo: "titulo", titulo: "Passo 1", sub: "Escolha o chão antes dos deuses" },
      { de: "minha primeira pergunta", tipo: "captura", img: C("01"), dest: { x: 262, y: 142, w: 690, h: 42 }, rotulo: "Pergunta 1" },
      { de: "na segunda eu disse", tipo: "grafico", comp: "PromptCard", texto: PROMPT_2, rotulo: "Prompt 2" },
      { de: "e olha o que veio", tipo: "captura", img: C("02"), dest: { x: 262, y: 296, w: 660, h: 300 }, rotulo: "O mapa do Claude" },
      { de: "em zanathos foi o mesmo", tipo: "zan", img: "ep1-povos", titulo: "Zanathos", itens: ["Kishi · Angola", "Tokoloshe · zulu", "Anhangá · tupi", "Mapinguari · Amazônia"], marcas: { i0: "kishi", i1: "tokoloshe", i2: "anhanga", i3: "mapinguari" } },
      { de: "regra de ouro", tipo: "grafico", comp: "Regra", marcas: { a: "peca fonte", b: "e peca que ele avise", c: "inspirado nao copiado" } },
    ],
    etiquetas: [],
  },
  {
    id: "S04",
    etapa: 1,
    shots: [
      { de: 0, tipo: "titulo", titulo: "Passo 2", sub: "A origem em uma frase" },
      { de: "eu tambem pedi um nome", tipo: "captura", img: C("03"), dest: { x: 262, y: 222, w: 260, h: 22 }, rotulo: "O Claude batiza o mundo" },
      { de: "quem quer o mundo e ndarua", tipo: "captura", img: C("03"), dest: { x: 262, y: 255, w: 330, h: 22 } },
      { de: "quem da forma e yembe", tipo: "captura", img: C("03"), dest: { x: 262, y: 288, w: 330, h: 22 } },
      { de: "a forma e uma espiral", tipo: "captura", img: C("03"), dest: { x: 262, y: 373, w: 690, h: 62 } },
      { de: "em zanathos foram ozare", tipo: "zan", img: "ep1-ozare-ted", titulo: "Zanathos", itens: ["Ozaré · fala o propósito", "TED Tage · dá forma"], marcas: { i0: "ozare", i1: "ted tage" } },
    ],
    etiquetas: [],
  },
  {
    id: "S05",
    etapa: 2,
    shots: [
      { de: 0, tipo: "titulo", titulo: "Passo 3", sub: "Pergunte o que falta" },
      { de: "eu escrevi o que orikanda", tipo: "grafico", comp: "PromptCard", texto: PROMPT_4, rotulo: "Prompt 4" },
      { de: "o claude listou dez", tipo: "captura", img: C("04"), dest: { x: 262, y: 122, w: 690, h: 315 }, rotulo: "10 faltas" },
      { de: "em zanathos a mesma pergunta", tipo: "zan", img: "ep2-seis-faltas", titulo: "Zanathos", sub: "seis faltas", itens: ["mexer", "crescer", "endurecer", "lembrar", "o alto", "luz"], marcas: { i0: "mexer", i1: "crescer", i2: "endurecer", i3: "lembrar", i4: "o alto", i5: "e luz" } },
      { de: "repare no que acontece", tipo: "grafico", comp: "Dupla", marcas: { a: "em vez de seis rostos", b: "ganha seis necessidades" } },
      { de: "um deus que nasce", tipo: "grafico", comp: "Equacao", marcas: { a: "um deus que nasce", b: "ja vem com funcao", c: "figurinha" } },
    ],
    etiquetas: [],
  },
  {
    id: "S06",
    etapa: 3,
    shots: [
      { de: 0, tipo: "titulo", titulo: "Passo 4", sub: "Verbo, cor e defeito" },
      { de: "um verbo uma cor", tipo: "grafico", comp: "Tres", marcas: { a: "um verbo", b: "uma cor", c: "e um defeito" } },
      { de: "em orikanda ficou assim", tipo: "captura", img: C("05"), rotulo: "Os 7 Ancestrais de Orikanda" },
      { de: "kimbala revela", tipo: "captura", img: C("05"), dest: { x: 266, y: 305, w: 735, h: 52 } },
      { de: "mutape faz brotar", tipo: "captura", img: C("05"), dest: { x: 266, y: 422, w: 735, h: 50 } },
      { de: "e yembe que curva", tipo: "captura", img: C("05"), dest: { x: 266, y: 480, w: 735, h: 50 } },
      { de: "em zanathos ted tage desenhou", tipo: "zan", img: "ep2-mapa-perfeito", titulo: "TED Tage", sub: "o mapa perfeito", itens: ["Sem nenhum espaço em branco", "Um cantinho vazio evitaria a guerra"], marcas: { i0: "sem nenhum espaco", i1: "um cantinho vazio" } },
      { de: "e imbali a vida verde", tipo: "zan", img: "ep3-imbali-ofensa", titulo: "Imbali", sub: "a vida verde", itens: ["Cresce e não pede licença", "Cresceu por cima da linha"], marcas: { i0: "cresce e nao", i1: "ela cresceu por cima" } },
      { de: "os defeitos dos outros quatro", tipo: "grafico", comp: "Pendente", marcas: { a: "os defeitos dos outros quatro" } },
      { de: "defeito e onde mora", tipo: "titulo", titulo: "Defeito é onde mora a história", y: 380, size: 120 },
    ],
    etiquetas: [],
  },
  {
    id: "S07",
    etapa: 4,
    shots: [
      { de: 0, tipo: "titulo", titulo: "Passo 5", sub: "Uma queda que explica o mapa" },
      { de: "eu pedi ao claude que escolhesse", tipo: "captura", img: C("06"), dest: { x: 266, y: 197, w: 680, h: 150 }, rotulo: "A queda de Mutapê" },
      { de: "onde a vida transbordou", tipo: "grafico", comp: "Cicatrizes", marcas: { a: "onde a vida transbordou", b: "onde ela foi sugada", c: "no rasgo central", d: "e o ceu aberto" } },
      { de: "percebe o truque", tipo: "titulo", titulo: "A queda explica a geografia", y: 380, size: 120 },
      { de: "em zanathos foi kasembe", tipo: "zan", img: "ep1-queda", titulo: "Kasembe", sub: "quis ser a própria fonte, e caiu", itens: ["Lagos de cristal", "Oceano de chama branca", "Arquipélago suspenso", "Continentes afundados"], marcas: { i0: "os lagos de cristal", i1: "o oceano de chama", i2: "o arquipelago suspenso", i3: "os continentes afundados" } },
    ],
    etiquetas: [],
  },
  {
    id: "S08",
    etapa: 5,
    shots: [
      { de: 0, tipo: "titulo", titulo: "Passo 6", sub: "Povos e regras de crença" },
      { de: "eu pedi quatro povos", tipo: "captura", img: C("07"), dest: { x: 266, y: 130, w: 735, h: 60 }, rotulo: "Figura, fonte e regra" },
      { de: "os mboita do pantano", tipo: "grafico", comp: "Povos", marcas: { a: "os mboita", b: "os yarande do lago", c: "os ebitu", d: "os ndula" } },
      { de: "cada povo tem regra", tipo: "captura", img: C("07"), dest: { x: 266, y: 372, w: 735, h: 150 }, rotulo: "Yarandê" },
      { de: "e o claude avisou", tipo: "captura", img: C("08"), dest: { x: 262, y: 312, w: 690, h: 100 }, rotulo: "O Claude avisa" },
      { de: "crenca nao e so nome", tipo: "titulo", titulo: "Crença é regra", y: 380, size: 150 },
      { de: "em zanathos na mata", tipo: "zan", img: "ep3-curupira", titulo: "Mata de Imbali", sub: "peça licença", itens: ["Curupira", "Eloko · sino de capim"], marcas: { i0: "curupira", i1: "eloko" } },
    ],
    etiquetas: [],
  },
  {
    id: "S09",
    etapa: 6,
    shots: [
      { de: 0, tipo: "titulo", titulo: "Passo 7", sub: "Guarde o cânone e teste" },
      { de: "eu pedi ao claude para reunir", tipo: "captura", img: C("09"), dest: { x: 262, y: 275, w: 735, h: 345 }, rotulo: "mitologia.md" },
      { de: "e achou muita coisa", tipo: "captura", img: C("10"), dest: { x: 266, y: 448, w: 735, h: 40 }, rotulo: "Contradições" },
      { de: "os ebitu morrem", tipo: "captura", img: C("10"), dest: { x: 266, y: 476, w: 735, h: 60 } },
      { de: "a queda fala em tres", tipo: "captura", img: C("10"), dest: { x: 266, y: 540, w: 735, h: 50 } },
      { de: "ndarua e ndula", tipo: "captura", img: C("11"), dest: { x: 266, y: 535, w: 735, h: 50 } },
      { de: "e o pior nenhuma regra", tipo: "captura", img: C("12"), dest: { x: 266, y: 265, w: 735, h: 100 } },
      { de: "aconteceu tambem no meu", tipo: "grafico", comp: "Citacao", rotulo: "Vídeo: Como escrever um livro com IA", texto: "O primeiro planejamento falava em costurar um rasgo que já tinha se desfeito.", autor: "O Claude, e eu li e apontei", marcas: { a: "o primeiro planejamento" } },
      { de: "releia sempre", tipo: "titulo", titulo: "Releia sempre", sub: "O cânone é a memória do mundo", y: 380, size: 150 },
    ],
    etiquetas: [],
  },
  {
    id: "S10",
    etapa: null,
    shots: [
      { de: 0, tipo: "grafico", comp: "Recap", marcas: { a: "o chao", b: "a origem", c: "a falta", d: "o defeito", e: "a queda", f: "os povos", g: "o canone" } },
      { de: "e zanathos ainda esta", tipo: "zan", img: "ep1-mapa-final", titulo: "Próximo episódio", sub: "Zanathos ainda está crescendo", itens: ["Okhu, e o mar que não aceitou régua"], marcas: { i0: "okhu" } },
      { de: "se voce quer acompanhar", tipo: "grafico", comp: "FinalCanal", marcas: { a: "se inscreve" } },
    ],
    etiquetas: [],
  },
];

export const CORTES_MIT = {};
