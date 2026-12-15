import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import "dotenv/config";

const MODELO = "eleven_multilingual_v2";
const AJUSTES = {
  narrador: { stability: 0.45, similarity_boost: 0.8, style: 0.35, use_speaker_boost: true, speed: 1.2 },
  davi: { stability: 0.3, similarity_boost: 0.8, style: 0.55, use_speaker_boost: true, speed: 1.08 },
};
const PAUSA_FALAS = 0.15;
const FOLGA_BATIDA = 0.25;
const CAUDA = 0.9;

const slug = process.argv[2];
if (!slug) throw new Error("uso: node marcas/raiox3d/pipeline/vozes.mjs <slug>");
const dir = path.join("public/raiox3d/episodes", slug);
const roteiro = JSON.parse(fs.readFileSync(path.join(dir, "roteiro.json"), "utf8"));
fs.mkdirSync(path.join(dir, "voz"), { recursive: true });

const duracao = (arquivo) =>
  Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", arquivo]).toString().trim());

async function sintetiza(vozId, texto, ajustes) {
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) throw new Error("ELEVENLABS_API_KEY não definido no .env");
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${vozId}?output_format=mp3_44100_128`;
  for (let tentativa = 1; tentativa <= 3; tentativa++) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "xi-api-key": key, "content-type": "application/json" },
      body: JSON.stringify({ text: texto, model_id: MODELO, language_code: "pt", voice_settings: ajustes }),
    });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    const corpo = await res.text();
    if (res.status < 500 && res.status !== 429) throw new Error(`ElevenLabs ${res.status}: ${corpo.slice(0, 300)}`);
    await new Promise((r) => setTimeout(r, 2000 * tentativa));
  }
  throw new Error("ElevenLabs falhou 3 vezes");
}

const batidas = [];
let fimAnterior = 0;
for (const b of roteiro.batidas) {
  const inicio = Math.max(b.inicio, fimAnterior);
  let t = inicio + 0.12;
  const falas = [];
  for (const [i, [quem, texto, extra]] of b.falas.entries()) {
    const vozId = roteiro.vozes[quem];
    // extra (opcional): ajustes de voz só desta fala, ex. { stability: 0.6, speed: 1 } para fala mais clara
    // extra.pronuncia (opcional): grafia só para a voz (ex. "xorume"); a legenda continua com o texto
    const { pronuncia, ...extraVoz } = extra || {};
    const ajustes = extra ? { ...AJUSTES[quem], ...extraVoz } : AJUSTES[quem];
    const textoVoz = pronuncia || texto;
    const hash = crypto.createHash("sha1").update(JSON.stringify([MODELO, vozId, ajustes, textoVoz])).digest("hex").slice(0, 12);
    const nome = `${b.id}-${i + 1}-${quem}-${hash}.mp3`;
    const arquivo = path.join(dir, "voz", nome);
    if (!fs.existsSync(arquivo)) {
      fs.writeFileSync(arquivo, await sintetiza(vozId, textoVoz, ajustes));
      console.log("gerado", nome);
    }
    const d = duracao(arquivo);
    falas.push({ quem, texto, arquivo: `raiox3d/episodes/${slug}/voz/${nome}`, inicio: +t.toFixed(3), fim: +(t + d).toFixed(3) });
    t += d + PAUSA_FALAS;
  }
  const fim = Math.max(t - PAUSA_FALAS + FOLGA_BATIDA, inicio + 1.2);
  batidas.push({ ...b, inicio: +inicio.toFixed(3), fim: +fim.toFixed(3), falas });
  fimAnterior = fim;
}
for (let i = 0; i < batidas.length - 1; i++) batidas[i].fim = batidas[i + 1].inicio;
batidas[batidas.length - 1].fim = +(batidas[batidas.length - 1].fim + CAUDA).toFixed(3);
const total = batidas[batidas.length - 1].fim;
for (const f of fs.readdirSync(path.join(dir, "voz"))) {
  if (!batidas.some((b) => b.falas.some((x) => x.arquivo.endsWith("/" + f)))) fs.unlinkSync(path.join(dir, "voz", f));
}
fs.writeFileSync(path.join(dir, "timeline.json"), JSON.stringify({ slug, titulo: roteiro.titulo, duracao: +total.toFixed(3), batidas }, null, 2));
console.log(`timeline: ${batidas.length} batidas, ${total.toFixed(2)} s`);
