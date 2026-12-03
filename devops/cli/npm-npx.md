---
layout: default
title: Node.js, npm e npx
description: "Instale Node.js e gerencie dependências, scripts e ferramentas com npm e npx."
---
# Node.js, npm e npx

## Neste guia
- [Conceitos](#conceitos)
- [Instalação no Windows e Linux](#instalacao-no-windows-e-linux)
- [package.json e lockfile](#packagejson-e-lockfile)
- [Dependências e instalação](#dependencias-e-instalacao)
- [Scripts, testes e builds](#scripts-testes-e-builds)
- [npx e auditoria](#npx-e-auditoria)
- [Troubleshooting e segurança](#troubleshooting-e-seguranca)

<h2 id="conceitos">Conceitos</h2>
**Node.js** executa JavaScript fora do navegador. **npm** gerencia pacotes. **npx**, incluído com npm, executa binários locais ou remotos. Nenhum deles é um shell.

<h2 id="instalacao-no-windows-e-linux">Instalação no Windows e Linux</h2>
Use versão LTS suportada pelo projeto. Baixe em [nodejs.org](https://nodejs.org/en/download/) ou use gerenciador de versões mantido. O instalador oficial do Windows inclui npm; no Linux siga instruções oficiais ou gerenciador de versões.
```bash
node --version
npm --version
```
Fixe a versão da equipe em `.nvmrc`, `engines` ou documentação. Verifique assinatura/checksum ao instalar binário manualmente.

<h2 id="packagejson-e-lockfile">package.json e lockfile</h2>
`package.json` declara metadados, dependências, scripts e faixas de versão. `package-lock.json` registra a árvore resolvida. Versione ambos e deixe npm atualizar o lockfile; revise o diff.

<h2 id="dependencias-e-instalacao">Dependências e instalação</h2>
- Dependências locais pertencem ao projeto.
- `--save-dev` registra ferramenta de desenvolvimento.
- Evite exigir instalação global para builds reproduzíveis.
```bash
npm install
npm ci
```
`npm ci` remove `node_modules` antes de instalar; confirme a raiz e não guarde arquivos manuais nessa pasta.

<h2 id="scripts-testes-e-builds">Scripts, testes e builds</h2>
Scripts ficam em `package.json`; `npm test` executa script `test`, se definido.
```bash
npm run
npm test
npm run build
```
Investigue falhas; não mascare códigos de saída.

<h2 id="npx-e-auditoria">npx e auditoria</h2>
```bash
npx eslint .
npx --yes prettier@3.5.3 --check .
npm audit
npm audit --json
```
Confirme nome, versão e origem antes de executar pacote remoto. `npm audit fix` altera dependências; `--force` pode aceitar mudança incompatível. Revise e teste.

<h2 id="troubleshooting-e-seguranca">Troubleshooting e segurança</h2>
- Se executável não for encontrado, confira PATH e abra novo terminal.
- No Linux, prefira gerenciador de versões ou prefixo do usuário a `sudo`.
- Para `ERESOLVE`, examine peer dependencies antes de considerar `--force`.
- Compare manifesto e lockfile em erros de integridade.
- Confira registry/proxy sem expor credenciais de `.npmrc`.
- Scripts de instalação executam código de terceiros; avalie dependências e limite permissões de CI.

Fontes: [Node.js](https://nodejs.org/en/download/), [npm ci](https://docs.npmjs.com/cli/commands/npm-ci/), [npm audit](https://docs.npmjs.com/cli/commands/npm-audit/) e [comandos](https://docs.npmjs.com/cli/commands/).
