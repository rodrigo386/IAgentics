# Segurança do site

O que proteger, de quem e como. Leia antes de mexer em cobrança, cadastro, `/admin`, e-mail, banco ou script de terceiro.

Este repositório é público: aqui entram regras e defesas. Falha aberta, credencial e dado de cliente não entram; avise o Rodrigo por fora.

## O que vale proteger, em ordem

1. **Chave de produção do Asaas**: cria cobrança em nome da empresa.
2. **Dados pessoais no banco**: nome, e-mail, celular e situação de pagamento de assinantes, inscritos e leads.
3. **Credenciais de `/admin`, Railway e Resend**: dão acesso aos dados, ao site no ar e ao envio de e-mail com o nosso nome.
4. **O que o site promete**: preço, garantia, bolsas e textos legais.

O conteúdo público, o código e os dados fictícios das demos não são segredo. Não crie barreira para protegê-los.

## Ameaças reais e a defesa de hoje

| Ameaça | Defesa | Onde |
|---|---|---|
| Cobrança real saindo de teste ou desenvolvimento | `ASAAS_URL_BASE` sem valor padrão: sem ela o cliente recusa cobrar. O e2e usa um Asaas falso | `lib/asaas/cliente.ts`, `playwright.config.ts` |
| Aviso de pagamento forjado liberando assinatura | O webhook exige o token do Asaas, comparado em tempo constante | `app/api/asaas/webhook/route.ts` |
| Robô enchendo formulário ou checkout | Limite de tentativas por endereço | `lib/assinatura/limite.ts` |
| Acesso a dados pelo `/admin` | Senha no middleware, para toda rota sob `/admin`. Sem as variáveis, responde 503 e não abre | `middleware.ts` |
| Alguém testar e-mails para descobrir quem é cliente | A resposta pública é a mesma, com ou sem cadastro | Rotas em `app/api` |
| CPF vazando em log | Vai direto ao Asaas, nunca é gravado, e a mensagem de erro é mascarada | `lib/asaas/cliente.ts`, `lib/catalogo/cpf.ts` |
| Fórmula maliciosa em CSV exportado | Campos que começam com `=`, `+`, `-` ou `@` são neutralizados | `lib/admin/csv.ts` |
| E-mail real saindo de teste | `RESEND_API_KEY` vazia no e2e | `playwright.config.ts` |
| Página carregando script, imagem ou moldura de fora | Lista do que o navegador pode carregar (`Content-Security-Policy`), mais HTTPS obrigatório e bloqueio de câmera, microfone e localização | `next.config.mjs`, `e2e/seguranca.spec.ts` |
| Outro site exibindo o nosso para enganar o visitante | `frame-ancestors` e `X-Frame-Options` | `next.config.mjs` |
| Medidor de terceiro sem permissão | Google Analytics e Metricool só carregam depois do aceite | `lib/cookies.ts` |

## Regras

### Segredos

- `.env.local` nunca vai para git, Docker ou Railway. `EMAIL_CAIXA_TESTE` nunca vai para o Railway.
- Valor de chave não aparece no chat, em log nem em argumento de linha de comando. Passe por arquivo ou stdin.
- O `.env.local` tem a chave de produção do Asaas. `ASAAS_URL_BASE` não entra nele.
- O `RAILWAY_TOKEN` do `.env.local` é token de conta: use como `RAILWAY_API_TOKEN`.
- Ambiente na nuvem (rotina agendada, CI) não recebe chave de produção.

### Dados pessoais

- CPF nunca é gravado nem logado.
- Colete só o que a página usa. Mudou o que o site coleta, mede ou compartilha, inclusive por script de terceiro? Atualize a política de privacidade em pt e en no mesmo commit.
- Rota pública não revela se um e-mail está cadastrado nem devolve dados de outro cadastro.
- Dado de cliente não entra em teste, captura, artigo nem no repositório.

### Código

- Valide no servidor. A validação do navegador é só conforto.
- Preço vem do servidor (`VALOR_ASSINATURA_CENTAVOS`), nunca do que o navegador mandou.
- Rota pública que grava, manda e-mail ou chama serviço pago tem limite por endereço.
- Na falta de configuração, falhe fechado: recuse e registre o erro.
- Compare token e senha em tempo constante.
- Serviço novo no navegador (script, imagem, chamada ou vídeo de outro endereço) entra na lista de `next.config.mjs` e na política de privacidade. Sem isso, o navegador o recusa em silêncio.
- Todo mês, rode `npm audit --omit=dev`. Correção dentro da mesma versão principal entra com `npm update <pacote>` e a bateria completa. O aviso do `postcss` dentro do `next` pode ficar: ele só lê o nosso CSS, no build.

## Escolhas de propósito

Não "corrija" sem combinar com o Rodrigo:

- **`/admin` com senha do navegador, sem contas**: há um operador só.
- **Limite de tentativas em memória**: o site roda em uma instância. Reiniciar zera a contagem. Com duas instâncias, isso precisa mudar.
- **Webhook responde 200 a evento que não interessa**: erros seguidos fazem o Asaas pausar a fila, e pagamento confirmado deixa de chegar. Falha do banco responde 500, para ele reenviar.
- **Nexo Demo sem cadastro**: roda no navegador, com dados fictícios.
- **Liberar e revogar curso é manual**: ninguém ganha acesso por erro de integração.

## Se algo vazar

1. Troque a credencial no serviço de origem (Asaas, Railway ou Resend) antes de limpar o rastro.
2. Atualize a variável no Railway como descrito em [DEPLOY.md](DEPLOY.md).
3. Avise o Rodrigo. Se houver dado pessoal, a LGPD pode exigir comunicar a ANPD e as pessoas afetadas: a decisão é dele, com apoio jurídico.
