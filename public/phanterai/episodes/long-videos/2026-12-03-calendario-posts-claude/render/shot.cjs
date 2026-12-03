const pw = require("/var/lib/openbot/pw-tools/node_modules/playwright-core");
(async () => {
  const b = await pw.chromium.launch({ executablePath: process.env.HOME + "/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome", args: ["--no-sandbox"] });
  const alvos = [["tela-planilha.html", "../prints/calendario.png", 1600, 900], ["tela-calendario.html", "calendario-16x9.png", 1920, 1080]];
  for (const [h, o, w, ht] of alvos) {
    const p = await b.newPage({ viewport: { width: w, height: ht } });
    await p.goto("file://" + process.cwd() + "/" + h); await p.screenshot({ path: o }); await p.close();
  }
  await b.close();
})();
