---
name: montagem-video-pantera
description: Pipeline antiga com a identidade da PhanterAI (pantera); NÃO usar para o Aprenda YouTube (use make-long-videos-aprenda-youtube ou make-reels-aprendayoutube). Monta vídeos em Remotion a partir de um roteiro .md marcado, um áudio MP3 da voz do Rod e assets enviados por ele. Use quando o Rod pedir para montar, renderizar ou gerar preview de um vídeo do canal, ou mencionar roteiro marcado, pantera ou /montar.
---

# Montagem de vídeo — PhanterAI (pantera)

> Desde 27/11/2026 o Aprenda YouTube tem projeto e identidade próprios (`marcas/aprendayoutube`). Esta receita gera vídeo com a identidade da PhanterAI.

Pipeline fixo. Siga as etapas na ordem e não pule nenhuma.

## Estrutura do projeto

```
/var/lib/openbot/OpenBot/Shared/repos/phanterai_studio/          (uma pasta por marca; esta skill é da marca phanterai)
  src/Root.jsx                   junta as marcas (não registre composição aqui)
  marcas/phanterai/src/
    composicoes.jsx  registro das <Composition> da marca
    theme.js
    components/   Stage, Card, Badge, Title, Panther, Sfx
    templates/    um arquivo por template de cena
    Episode.jsx   lê phanterai/episodes/<slug>/timeline.json e monta as cenas
  public/
    sfx/                    pop, ding, whoosh, coin, error, riser (.mp3), comum às marcas
    phanterai/pantera/      feliz, triste, surpresa, comemorando, pensando, apontando (.png)
    phanterai/music/        trilhas de fundo
    phanterai/episodes/<slug>/  voz.mp3, roteiro.md, assets do Rod, words.json, timeline.json
  scripts/
    transcribe.py     faster-whisper com word_timestamps → words.json
    align.js          roteiro.md + words.json → timeline.json
  out/phanterai/
```

## Etapa 1 — Receber o episódio

1. Confirme que existe `public/phanterai/episodes/<slug>/` contendo `roteiro.md` e `voz.mp3`.
2. Leia a seção `## ASSETS_DO_ROD` do roteiro e confira se cada arquivo listado está na pasta.
3. Se faltar algum arquivo, pare e liste exatamente o que falta. Não invente substitutos.

## Etapa 2 — Transcrever com tempo por palavra

```
python3 scripts/transcribe.py public/phanterai/episodes/<slug>/voz.mp3
```

- Modelo: `faster-whisper` `medium`, idioma `pt`, `word_timestamps=True`.
- Saída: `words.json` no formato `[{ "w": "palavra", "start": 1.23, "end": 1.51 }]`.

## Etapa 3 — Alinhar roteiro e áudio

```
node scripts/align.js <slug>
```

O roteiro segue o formato da skill `pauta-roteiro-aprenda-youtube` (gramática completa no cabeçalho de `scripts/align.js`). Só a seção `## CENAS` é lida:

```
### C04a | template: print | pose: apontando
fala: "O YouTube já escreveu, preto no branco,"
dados: { arquivo: "print-09.png", legenda: "TechCrunch, 20/jul/2026" }
eventos: [{ ao: "preto", acao: "zoom-print" }]
```

Se o Rod pedir o roteiro aqui em vez de mandar pronto, escreva nesse mesmo formato.

1. Para cada bloco `### Cxx` do roteiro, localize o campo `fala:` dentro de `words.json` usando correspondência aproximada: normalize acentos e pontuação e aceite pequenas diferenças da transcrição.
2. `start` da cena = início da primeira palavra da fala. `end` = início da cena seguinte.
3. Cada item de `eventos` (`ao: "palavra"`) recebe o tempo dessa palavra dentro da fala. Palavra não encontrada também para o script.
4. Converta tudo para frames a 30 fps e grave `timeline.json`.
5. Se alguma fala ou palavra de evento não for encontrada, informe o ID da cena e o trecho. Não chute tempo.

## Etapa 4 — Montar as cenas

- `Episode.jsx` percorre `timeline.json` e renderiza o template de cada cena com os `dados` e a `pose` indicados.
- Templates disponíveis: `titulo-impacto`, `checklist-cards`, `contador`, `grafico-barras`, `studio-mockup`, `comparacao`, `lista-numerada`, `analogia`, `print`, `gravacao-tela`, `cta`.
- Template inexistente no roteiro: crie o componente novo em `templates/` seguindo `theme.js` e avise o Rod.
- Pose: troque o PNG com um pop de escala (spring de cerca de 6 frames) e toque `sfx/pop.mp3`.
- Toda entrada de card, badge ou número tem SFX sincronizado.
- Música de fundo (`musica: <arquivo>` no roteiro, arquivo em `public/phanterai/music/`) em loop o vídeo todo: −24 dB sob a voz, sobe para −14 dB nas pausas da narração (≥ 0,7 s, calculadas pelo `align.js`), com fade in. A última repetição toca a faixa inteira e termina junto com o vídeo, no fade out natural da faixa; `musica_fim:` (opcional) corta as repetições anteriores antes desse fade, em crossfade.

## Etapa 5 — Preview

```
yarn remotion render src/Root.jsx Episode out/phanterai/<slug>-preview.mp4 --scale=0.5 --props=public/phanterai/episodes/<slug>/props.json
```

Avise o Rod que o preview está pronto e aguarde aprovação ou ajustes. Não faça o render final sem aprovação.

## Etapa 6 — Render final

```
yarn remotion render src/Root.jsx Episode out/phanterai/<slug>.mp4 --props=public/phanterai/episodes/<slug>/props.json
```

Ao terminar, informe o caminho do arquivo, a duração e o tempo de render.

## Regras visuais (theme.js)

- Fundo: radial `#140B2E` → `#05040C`, manchas de luz roxa e dourada se movendo, spotlight e chão.
- Cores: violeta `#8B5CF6` e `#C084FC`, dourado `#FBBF24`, vermelho `#FB4B6B`, verde `#34D399`, texto `#F5F3FF`.
- Fonte: Montserrat ou Poppins 900, títulos em caixa alta.
- Cards: vidro em degradê com borda e glow da cor do contexto.
- Ritmo: algum elemento muda a cada 1,5 a 3 segundos. Nenhuma cena fica parada por mais de 3 segundos.
- A pantera nunca é espelhada (o boné tem lado fixo). A pose `apontando` aponta para a esquerda, então o alvo fica à esquerda dela.

## Comandos

- Use `yarn`, nunca `npm`.
- Um comando por linha. Nunca encadeie comandos com `&&`.
