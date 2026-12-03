# Zanathos Ep. 3: Imbali, a floresta que não coube no mapa (rascunho de roteiro, ~66 s)

Status: roteiro e título aprovados pelo Rod (02/12). Voz, composição e render prontos; falta publicar.

- Título aprovado: Pedi pro Claude uma floresta num mapa sem espaço em branco
- Voz: `node scripts/zanathos-ep3-voz.mjs` (ElevenLabs eleven_v4, voz do Rod, +5%; 171 palavras, 59,0 s). Cache em `public/rodzandonadi/episodes/zanathos-ep3/audio/raw.json`.
- Código: `marcas/rodzandonadi/src/zanathos/Ep3.jsx`, composições `ZanathosEp3` e `ZanathosEp3Capa`.
- Render: `node scripts/zanathos-ep3-render.mjs 1 [--scale=0.5]`; capa: `capa`; stills: `still:5,20,40`. Saída em `out/rodzandonadi/zanathos-ep3/` (62,4 s, 1080x1920).

## Molde: Ep. 1 (viral, 1.226 views) → Ep. 3

| Bloco | Ep. 1 | Ep. 3 |
|---|---|---|
| 1. Gancho (0–9 s), sem saudação, em primeira pessoa, com o Claude | "Perguntei pro Claude se ele sabia desenhar mapas. Ele disse que sim... Então a gente criou um mundo do zero." | "Perguntei pro Claude o que acontece quando uma floresta nasce num mundo sem espaço em branco. Ele disse que ela cresce mesmo assim. Então a gente foi atrás de Imbali." |
| 2. Quem manda (≈13 s) | Ozaré, TED Tage e os sete Ancestrais | Imbali e o que ela faz: crescer |
| 3. A quebra (≈14 s) | Kasembe quer ser a fonte, cai, o mundo racha | TED Tage tenta pôr Imbali num quadradinho; ela passa da linha |
| 4. Pagamento visual com mitos reais (≈15 s) | Kishi, Tokoloshe, Anhangá, Mapinguari, depois o mapa | Eloko (Congo), Curupira, depois o mapa com a mancha verde |
| 5. Fecho (≈5 s) | "No próximo episódio... Segue pra não perder." | "No próximo episódio, Okhu... Segue pra não perder." |

Regras copiadas do Ep. 1: sem saudação, 1ª frase com "Perguntei pro Claude", frases curtas, nomes próprios e mitos reais citados com a origem, mapa na tela do começo ao fim, fecho com teaser + "Segue pra não perder".

Diferença deliberada do Ep. 2 (127 views): o Ep. 2 abriu dentro da história ("O melhor arquiteto do universo desenhou o mundo perfeito"). O Ep. 3 abre no mundo real (Rod + Claude) e só depois entra na história.

## Ligações com o Ep. 2 (já estabelecido)
- Mapa perfeito sem espaço em branco, "um cantinho vazio teria sido a diferença entre um mundo e uma guerra".
- "Uma mancha verde aparece e some" (cap1) e card "A primeira ofensa de Imbali" (Ep2.jsx).
- Imbali = "a vida verde", Mata-Mãe, a falta "crescer".

## Inventado neste rascunho (Rod precisa aprovar)
- Imbali ultrapassar a linha do quadradinho de TED Tage como "primeira ofensa".
- Curupira como inspiração de guardiões (o Eloko já está nas fontes do Ep. 1 e os Biloko já existem no mapa).
- "Okhu, e o mar que não aceitou régua" como gancho do Ep. 4.

## Título e gancho na tela (testar um)
1. Pedi pro Claude uma floresta num mapa sem espaço em branco
2. A IA criou uma floresta que não cabe no mapa
3. Criei uma floresta com IA que passou da linha do mapa
Gancho na tela: "Uma floresta nasceu onde não tinha espaço."
