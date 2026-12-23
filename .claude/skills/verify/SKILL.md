---
name: verify
description: Confere uma mudança no site da IAgentics de ponta a ponta. Use depois de mudar código, texto ou estilo, antes de commitar ou publicar, e logo depois de um deploy. Cobre tipos, testes de unidade, build, e2e em paralelo, fotos em computador e celular e checagem em produção.
---

# Conferir o site

Rode da raiz do repositório. Escolha uma pasta temporária para fotos e logs (`$T` abaixo), fora do projeto.

## Quanto conferir

| Mudou | Rode |
|---|---|
| Só docs, scripts ou skills | O próprio script; nada do site |
| Texto ou artigo | 1, 2, 3 e fotos da página |
| Componente, estilo ou página | Tudo, com fotos em computador e celular |
| Cobrança, cadastro, banco ou `/admin` | Tudo, e leia `docs/SECURITY.md` antes |

Enquanto trabalha, rode só os testes do que mudou. A bateria completa roda uma vez, no fim.

## Passos

1. **Build**: `npx next build`, sem `next dev` nem servidor de pé (os dois dividem o `.next`). O e2e testa o build que estiver no disco.
2. **Tipos**: `npx tsc --noEmit`, depois do build. Junto com ele dá erro falso, porque o build apaga `.next/types`.
3. **Unidade**: `npm run test:unit`. Parte grava no banco: `npm run db:local` antes, e `DATABASE_URL` tem de apontar para o banco local.
4. **E2E completo**: `bash .claude/skills/verify/scripts/e2e-paralelo.sh $T` (cerca de 2 minutos, 4 grupos). Um spec só: `npx playwright test e2e/arquivo.spec.ts`.
5. **Fotos e rolagem lateral**: suba o servidor e fotografe as páginas mexidas.

   ```sh
   node --import tsx .claude/skills/verify/scripts/servidores.mts & SP=$!
   until curl -sf -o /dev/null localhost:3000; do sleep 0.5; done
   node .claude/skills/verify/scripts/telas.mjs http://localhost:3000 $T / /nexo/demo
   kill $SP
   ```

   **Abra as imagens e olhe.** Teste verde não acusa cartão vazio, texto cortado nem número que não bate com o da tela ao lado. Tela que só aparece depois de cliques pede um script próprio, feito a partir do `telas.mjs`.
6. **Depois do deploy**: espere a versão nova responder e rode `telas.mjs https://iagentics.com.br $T <rotas>`. `home 200` não prova versão nova: procure um texto que só existe nela.

## Armadilhas

- Sempre `servidores.mts` ou o Playwright para subir o site. À mão, sem as variáveis de `playwright.config.ts`, ele pode mandar e-mail real e o checkout falha.
- Porta 3000 ocupada: descubra de quem é o processo. Pode ser de outra sessão; só encerre o que você abriu.
- Build de outra sessão nesta pasta troca o `.next` no meio do seu teste e derruba o servidor. Falhou com conexão recusada? Compare a hora de `.next/BUILD_ID` com a do teste antes de culpar o código.
- Spec novo que grava no banco entra no grupo 1 do `e2e-paralelo.sh`: esses rodam em fila, porque dividem o mesmo banco.
- Em produção, `telas.mjs` marca o navegador como "não contar", para a visita não entrar nas estatísticas. Mantenha isso em qualquer script novo.
- Texto `sr-only` dentro de uma faixa com `overflow-x-auto` alarga a página no celular se a faixa não for `relative`.

## Ao relatar

Diga o que rodou, quantos passaram e o que não foi conferido. Falhou: mostre a mensagem.
