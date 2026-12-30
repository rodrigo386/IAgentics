#!/bin/bash
# E2E completo em 5 grupos paralelos, contra um servidor só. Uso: e2e-paralelo.sh <pasta-de-logs>
# Grupo 1: specs que gravam no banco, em fila (dividem o mesmo Postgres local).
set -u
T=${1:?diga a pasta dos logs}; mkdir -p "$T"
cd "$(dirname "$0")/../../../.." || exit 1
AQUI=.claude/skills/verify/scripts

for p in 3000 4010; do
  if lsof -nP -iTCP:$p -sTCP:LISTEN >/dev/null; then echo "Porta $p ocupada: veja de quem é antes de encerrar."; lsof -nP -iTCP:$p -sTCP:LISTEN; exit 1; fi
done
lsof -nP -iTCP:54329 -sTCP:LISTEN >/dev/null || { echo "Banco local parado: npm run db:local"; exit 1; }
[ -f .next/BUILD_ID ] || { echo "Sem build: npx next build"; exit 1; }
NOVO=$(find app components lib content public middleware.ts next.config.mjs -type f -newer .next/BUILD_ID ! -name '*.test.ts' 2>/dev/null | head -1)
[ -z "$NOVO" ] || { echo "Build velho: $NOVO mudou depois dele. Rode npx next build."; exit 1; }

node --import tsx $AQUI/servidores.mts > "$T/servidores.log" 2>&1 & SERV=$!
trap 'kill $SERV 2>/dev/null' EXIT
pronto=0
for _ in $(seq 120); do curl -sf -o /dev/null localhost:3000 && curl -sf -o /dev/null 127.0.0.1:4010/__estado && { pronto=1; break; }; sleep 0.5; done
[ $pronto = 1 ] || { echo "O servidor não subiu em 60 s"; exit 1; }

G1="e2e/admin.spec.ts e2e/analytics.spec.ts e2e/assinatura.spec.ts e2e/bolsas.spec.ts e2e/cursos.spec.ts e2e/reforma.spec.ts e2e/sorteio.spec.ts e2e/voucher.spec.ts"
G4="e2e/nexo-demo.spec.ts"
G5="e2e/nexo-demo-ingles.spec.ts"
G2=""; G3=""; i=0
for f in e2e/*.spec.ts; do
  case " $G1 $G4 $G5 " in *" $f "*) continue;; esac
  if [ $((i % 2)) = 0 ]; then G2="$G2 $f"; else G3="$G3 $f"; fi; i=$((i + 1))
done
PIDS=""
roda() { n=$1; shift; npx playwright test "$@" --reporter=line --output="$T/pw$n" > "$T/g$n.log" 2>&1 & PIDS="$PIDS $!"; }
roda 1 $G1; roda 2 $G2; roda 3 $G3; roda 4 $G4; roda 5 $G5
FALHOU=0; n=0
for p in $PIDS; do
  n=$((n + 1)); wait "$p"; c=$?; [ $c = 0 ] || FALHOU=1
  echo "grupo $n: saída $c · $(tr '\r' '\n' < "$T/g$n.log" | grep -E '^ +[0-9]+ (passed|failed|flaky|skipped)' | tr -s ' ' | tr '\n' ' ')"
  [ $c = 0 ] || tr '\r' '\n' < "$T/g$n.log" | grep -E '^ +[0-9]+\) |Error:' | cut -c1-220
done
exit $FALHOU
