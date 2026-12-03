#!/bin/sh
# Renderiza os filmes de passo a passo do Nexo (remotion/nexo-filmes) em
# out/nexo-filmes/. A cópia para public/nexo/ com nome de versão novo
# (-v2, -v3...) é manual: o Cloudflare guarda o arquivo pelo endereço.
#
#   sh scripts/filmes-nexo.sh
#
# Sempre com --color-space=bt709 (sem ele o Chrome mostra o papel como branco
# puro) e depois faststart, para o vídeo começar antes de baixar inteiro.
set -e
mkdir -p out/nexo-filmes
for id in nexo-compras-passos nexo-ativos-passos; do
  npx remotion render remotion/nexo-filmes/index.ts "$id" "out/nexo-filmes/$id-cru.mp4" \
    --codec=h264 --crf=24 --pixel-format=yuv420p --color-space=bt709 --muted
  npx remotion ffmpeg -y -loglevel error -i "out/nexo-filmes/$id-cru.mp4" -c copy -movflags +faststart "out/nexo-filmes/$id.mp4"
  rm "out/nexo-filmes/$id-cru.mp4"
  npx remotion still remotion/nexo-filmes/index.ts "$id" "out/nexo-filmes/$id-poster.png" --frame=200
done
echo "Pronto: out/nexo-filmes/. Copie para public/nexo/ com o nome da versão nova."
