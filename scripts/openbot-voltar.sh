#!/usr/bin/env bash
# Traz para o root o que a Piper (usuário openbot) produz: pautas (vault) e resultados dos agendamentos (relatório matinal).
# A leitura roda como openbot e só leva arquivo comum .md/.json; arquivo mais novo no destino não é sobrescrito.
set -euo pipefail
O=/var/lib/openbot
S=$O/OpenBot/Shared/repos/phanterai_studio

traz() { # origem destino
  [ -d "$1" ] || return 0
  mkdir -p "$2"
  (cd / && runuser -u openbot -- sh -c 'cd "$1" && find . -type f \( -name "*.md" -o -name "*.json" \) -print0 | tar --null -T - -cf -' _ "$1") \
    | tar -C "$2" -xf - --keep-newer-files --no-same-owner --no-same-permissions --no-overwrite-dir --warning=no-ignore-newer
}

for m in aprendayoutube phanterai; do
  traz "$O/obsidian/brainiac/pauta/$m" "/root/obsidian/brainiac/pauta/$m"
done
# out/ agora vive no proprio clone compartilhado, nao ha mais o que espelhar para o root
