---
layout: default
title: Firebase CLI
description: "Use Firebase CLI para projetos, Hosting, previews, emuladores e deploy seletivo."
---
# Firebase CLI

## Neste guia
- [Instalação e autenticação](#instalacao-e-autenticacao)
- [Projetos](#projetos)
- [Hosting e canais de preview](#hosting-e-canais-de-preview)
- [Emuladores locais](#emuladores-locais)
- [Deploy seletivo, validação e rollback](#deploy-seletivo-validacao-e-rollback)
- [Troubleshooting e segurança](#troubleshooting-e-seguranca)

<h2 id="instalacao-e-autenticacao">Instalação e autenticação</h2>
Com Node.js e npm, instale a CLI globalmente ou como ferramenta local.
```bash
npm install --global firebase-tools
firebase --version
firebase login
firebase projects:list
```
Em CI, configure Application Default Credentials (ADC) para uma conta de serviço do Google Cloud; a CLI detecta e usa essas credenciais. Para uma chave de conta de serviço, defina `GOOGLE_APPLICATION_CREDENTIALS` para o arquivo e armazene-o em um gerenciador de segredos, nunca no repositório. `firebase login:ci` está obsoleto; não o use em uma nova configuração de CI.

<h2 id="projetos">Projetos</h2>
Execute na raiz do projeto:
```bash
firebase init
firebase use --add
firebase use
firebase projects:list
```
`firebase.json` guarda configuração local; `.firebaserc` associa aliases a IDs. Confirme o ID ativo e use projeto de staging para testes.

<h2 id="hosting-e-canais-de-preview">Hosting e canais de preview</h2>
```bash
# Inicia emulador local.
firebase emulators:start --only hosting
# Preview temporário por sete dias.
firebase hosting:channel:deploy revisao-documentacao --expires 7d
firebase hosting:channel:list
```
Revise o conteúdo antes de compartilhar a URL; não publique dados privados.

<h2 id="emuladores-locais">Emuladores locais</h2>
```bash
firebase emulators:start
firebase emulators:start --only hosting,firestore
firebase emulators:exec --only firestore "npm test"
```
Configure serviços e portas em `firebase.json`. Emuladores não substituem a revisão de regras no ambiente real.

<h2 id="deploy-seletivo-validacao-e-rollback">Deploy seletivo, validação e rollback</h2>
**Atenção:** deploy altera recursos remotos. Confirme conta, ID do projeto, destino e aprovação. Teste e use preview antes do canal live.
```bash
firebase use
firebase hosting:channel:deploy revisao --expires 7d
# ID fictício: substitua por projeto staging autorizado.
firebase deploy --only hosting --project app-exemplo-staging
```
`--only hosting` limita recursos, mas altera o site live. Confira o histórico de versões no console para rollback e confirme projeto e site. O rollback não reverte automaticamente outros serviços.

<h2 id="troubleshooting-e-seguranca">Troubleshooting e segurança</h2>
- `firebase login:list` e `firebase projects:list` conferem conta e acesso.
- Verifique alias, `firebase use` e permissões se o projeto não for encontrado.
- Valide `firebase.json`, diretório público e exclusões se o deploy falhar.
- Não use `--force` para pular confirmação sem entender o efeito.
- Exclua credenciais locais do Git e de logs.

Fontes oficiais: [CLI](https://firebase.google.com/docs/cli), [Hosting](https://firebase.google.com/docs/hosting/quickstart), [deploy targets](https://firebase.google.com/docs/cli/targets) e [Emulator Suite](https://firebase.google.com/docs/emulator-suite).
