---
layout: default
title: Cloudflare Wrangler
description: "Use Wrangler para configurar, desenvolver, publicar e monitorar Workers."
---
# Cloudflare Wrangler

## Neste guia
- [Introdução e instalação](#introducao-e-instalacao)
- [Autenticação e configuração](#autenticacao-e-configuracao)
- [Desenvolvimento local](#desenvolvimento-local)
- [Deploy e versões](#deploy-e-versoes)
- [Variáveis, secrets e logs](#variaveis-secrets-e-logs)
- [Rollback e troubleshooting](#rollback-e-troubleshooting)

<h2 id="introducao-e-instalacao">Introdução e instalação</h2>
Wrangler é a CLI da Cloudflare. Mantenha-o como dependência local para fixar versão da equipe.
```bash
npm install --save-dev wrangler
npx wrangler --version
```
`npx` usa a cópia local quando disponível; sem ela pode buscar uma versão remota. Confirme pacote e versão.

<h2 id="autenticacao-e-configuracao">Autenticação e configuração</h2>
```bash
npx wrangler login
npx wrangler whoami
```
Em automação, configure `CLOUDFLARE_API_TOKEN` como secret com escopos mínimos. Não imprima nem versione o token. Mantenha `wrangler.toml` ou `wrangler.jsonc` versionado e separe staging de produção.

<h2 id="desenvolvimento-local">Desenvolvimento local</h2>
```bash
npx wrangler dev
npx wrangler types
```
Valide requisições e bindings antes do deploy. Exclua `.dev.vars` do Git.

<h2 id="deploy-e-versoes">Deploy e versões</h2>
**Deploy altera serviço remoto.** Confira conta, Worker, environment, rotas, bindings, testes e diff. Use staging.
```bash
npx wrangler deploy --env staging
npx wrangler deployments list
npx wrangler versions list
```
Inspecione toda configuração sugerida pelo Wrangler antes de aceitá-la.

<h2 id="variaveis-secrets-e-logs">Variáveis, secrets e logs</h2>
Use `vars` para valores não sensíveis; credenciais são secrets.
```bash
# Solicita valor sem colocá-lo na linha de comando.
npx wrangler secret put API_KEY --env staging
npx wrangler tail --env staging
```
`secret put` cria versão e pode implantá-la imediatamente. Confirme ambiente. Logs podem conter dados de requisição; limite campos, duração e acesso.

<h2 id="rollback-e-troubleshooting">Rollback e troubleshooting</h2>
Liste deployments e confirme Worker, environment, versão e tráfego antes de promover versão anterior. Rollback altera produção. Consulte [rollback de Workers](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/).
- `whoami` confirma conta; confira Worker e environment.
- Verifique Node.js, bindings, portas e configuração quando `wrangler dev` falhar.
- Para erro TLS em proxy, configure CA aprovada em `NODE_EXTRA_CA_CERTS`. Não desligue validação TLS.
- Consulte `npx wrangler <comando> --help`.

Fontes: [instalação](https://developers.cloudflare.com/workers/wrangler/install-and-update/), [comandos](https://developers.cloudflare.com/workers/wrangler/commands/workers/), [secrets](https://developers.cloudflare.com/workers/configuration/secrets/) e [configuração](https://developers.cloudflare.com/workers/wrangler/configuration/).
