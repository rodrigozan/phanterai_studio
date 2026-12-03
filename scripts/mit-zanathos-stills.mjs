#!/usr/bin/env node
// Stills dos reels de Zanathos usados como "callbacks" no vídeo mitologia-com-ia.
//   node scripts/mit-zanathos-stills.mjs
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
const pub = "/tmp/pub-mit-zan";
fs.rmSync(pub, { recursive: true, force: true });
for (const rel of ["sfx", "rodzandonadi/marca", ...["zanathos-ep1", "zanathos-cap1", "zanathos-ep2", "zanathos-ep3"].map((e) => `rodzandonadi/episodes/${e}`)]) {
  fs.mkdirSync(path.dirname(`${pub}/${rel}`), { recursive: true });
  fs.symlinkSync(path.resolve("public", rel), `${pub}/${rel}`);
}
const serveUrl = await bundle({ entryPoint: path.resolve("src/Root.jsx"), publicDir: pub });
const out = "public/rodzandonadi/episodes/long-videos/mitologia-com-ia/zanathos";
fs.mkdirSync(out, { recursive: true });
const alvos = [
  ["ZanathosEp1", 17.8, "ep1-ozare-ted"], ["ZanathosEp1", 41.5, "ep1-queda"], ["ZanathosEp1", 54.5, "ep1-povos"], ["ZanathosEp1", 59.5, "ep1-mapa-final"],
  ["ZanathosEp2", 40, "ep2-seis-faltas"], ["ZanathosEp2", 58.5, "ep2-mapa-perfeito"],
  ["ZanathosEp3", 36.5, "ep3-imbali-ofensa"], ["ZanathosEp3", 47, "ep3-curupira"],
];
for (const id of [...new Set(alvos.map((a) => a[0]))]) {
  const comp = await selectComposition({ serveUrl, id });
  for (const [i, s, nome] of alvos.filter((a) => a[0] === id)) {
    await renderStill({ composition: comp, serveUrl, frame: Math.min(comp.durationInFrames - 1, Math.round(s * 30)), output: `${out}/${nome}.png` });
    console.log(nome);
  }
}
