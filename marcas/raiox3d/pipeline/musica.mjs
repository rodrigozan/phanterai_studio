// Música própria do episódio (ElevenLabs Music). Uso: node marcas/raiox3d/pipeline/musica.mjs <slug>
// Lê public/raiox3d/episodes/<slug>/musica.json (composition_plan) e grava
// public/raiox3d/music/<slug>.mp3 + <slug>.json (registro de direitos com song-id).
import fs from "node:fs";
import path from "node:path";
import "dotenv/config";

const slug = process.argv[2];
if (!slug) throw new Error("uso: node marcas/raiox3d/pipeline/musica.mjs <slug>");
const plano = JSON.parse(fs.readFileSync(path.join("public/raiox3d/episodes", slug, "musica.json"), "utf8"));
const key = process.env.ELEVENLABS_API_KEY;
if (!key) throw new Error("ELEVENLABS_API_KEY não definido no .env");
const pedido = { model_id: "music_v1", respect_sections_durations: true, composition_plan: plano };
const res = await fetch("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128", {
  method: "POST",
  headers: { "xi-api-key": key, "content-type": "application/json" },
  body: JSON.stringify(pedido),
});
if (!res.ok) throw new Error(`ElevenLabs Music ${res.status}: ${(await res.text()).slice(0, 400)}`);
const saida = path.join("public/raiox3d/music", `${slug}.mp3`);
fs.writeFileSync(saida, Buffer.from(await res.arrayBuffer()));
const cab = Object.fromEntries([...res.headers].filter(([k]) => ["date", "song-id", "request-id", "x-request-id"].includes(k)));
fs.writeFileSync(
  path.join("public/raiox3d/music", `${slug}.json`),
  JSON.stringify({ arquivo: saida, fonte: "ElevenLabs Music API (music_v1), conta paga", gerado_em: cab.date, request_id: cab["request-id"] || cab["x-request-id"] || null, cabecalhos: cab, pedido }, null, 2),
);
console.log("ok", saida, cab);
