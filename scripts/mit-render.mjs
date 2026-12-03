#!/usr/bin/env node
// node scripts/mit-render.mjs <still:C01,C07|video> [--scale=0.5]
// Vídeo longo mitologia-com-ia (composição RodMitologiaIA). Pasta pública mínima para bundle rápido.
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
const [alvo = "video", ...resto] = process.argv.slice(2);
const scale = Number((resto.find((a) => a.startsWith("--scale=")) || "--scale=1").split("=")[1]);
const slug = "mitologia-com-ia";
const pub = `/tmp/pub-${slug}`;
fs.rmSync(pub, { recursive: true, force: true });
for (const rel of ["sfx", "rodzandonadi/marca", "phanterai/music", `rodzandonadi/episodes/long-videos/${slug}`].filter((r) => fs.existsSync(path.resolve("public", r)))) {
  fs.mkdirSync(path.dirname(`${pub}/${rel}`), { recursive: true });
  fs.symlinkSync(path.resolve("public", rel), `${pub}/${rel}`);
}
const serveUrl = await bundle({ entryPoint: path.resolve("src/Root.jsx"), publicDir: pub });
const comp = await selectComposition({ serveUrl, id: alvo === "capa" ? "RodMitologiaCapa" : "RodMitologiaIA", inputProps: { slug } });
const out = "out/rodzandonadi/mitologia-com-ia";
fs.mkdirSync(out, { recursive: true });
if (alvo === "capa") {
  await renderStill({ composition: comp, serveUrl, output: `${out}/capa.png`, inputProps: { slug } });
  console.log("capa ok");
} else if (alvo.startsWith("still")) {
  const tl = JSON.parse(fs.readFileSync(`public/rodzandonadi/episodes/long-videos/${slug}/timeline.json`, "utf8"));
  const ids = (alvo.split(":")[1] ?? "").split(",").filter(Boolean);
  const pos = (resto.find((a) => a.startsWith("--pos=")) || "").split("=")[1];
  const frames = pos ? pos.split(",").map(Number) : null;
  for (const c of tl.cenas) {
    if (ids.length && !ids.includes(c.id)) continue;
    for (const p of frames ?? [0.15, 0.4, 0.7, 0.9]) {
      const f = Math.min(comp.durationInFrames - 1, Math.round(c.start + (c.end - c.start) * p));
      await renderStill({ composition: comp, serveUrl, output: `${out}/qa-${c.id}-${Math.round(p * 100)}.png`, frame: f, inputProps: { slug }, scale: 0.5 });
    }
    console.log(c.id);
  }
} else {
  const saida = `${out}/mitologia-com-ia${scale < 1 ? "-rascunho" : ""}.mp4`;
  let ultimo = -1;
  await renderMedia({ composition: comp, serveUrl, codec: "h264", outputLocation: saida, inputProps: { slug }, scale, concurrency: 2, offthreadVideoCacheSizeInBytes: 200 * 1024 * 1024, crf: scale < 1 ? 26 : 20,
    onProgress: ({ progress }) => { const p = Math.floor(progress * 100); if (p % 5 === 0 && p !== ultimo) { ultimo = p; console.log(`${p}%`); } } });
  console.log("pronto:", saida);
}
