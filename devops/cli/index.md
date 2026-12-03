---
layout: default
title: CLI — linha de comando
description: "Introdução às interfaces de linha de comando, seus usos em DevOps e trilha de estudo."
---
# CLI — linha de comando

## Neste guia
- [O que é uma CLI](#o-que-e-uma-cli)
- [CLI, GUI, terminal, console e shell](#cli-gui-terminal-console-e-shell)
- [Aplicações](#aplicacoes)
- [Documentação da trilha](#documentacao-da-trilha)
- [Trilha recomendada](#trilha-recomendada)

<h2 id="o-que-e-uma-cli">O que é uma CLI</h2>
Uma **Command Line Interface (CLI)** é uma interface em que a pessoa solicita operações digitando comandos e recebe texto, dados estruturados, arquivos ou códigos de saída. Uma CLI pode iniciar programas locais e consultar ou administrar serviços remotos por APIs.

Ferramentas atuais oferecem ajuda contextual, saída JSON, autenticação segura e integração com scripts e pipelines. Comandos claros podem ser repetidos e registrados, facilitando auditoria e automação.

<h2 id="cli-gui-terminal-console-e-shell">CLI, GUI, terminal, console e shell</h2>
| Termo | Significado | Exemplo |
| --- | --- | --- |
| CLI | Interface baseada em comandos textuais | `gh pr list` |
| GUI | Interface gráfica com janelas, menus e controles | GitHub no navegador |
| Terminal | Aplicativo ou sessão que recebe texto e apresenta saída | Windows Terminal |
| Console | Interface de interação com sistema; também pode ser serial ou de nuvem | Console serial de uma VM |
| Shell | Programa que interpreta comandos e inicia processos | Bash, PowerShell, `cmd.exe` |

O terminal hospeda o shell; o shell interpreta a linha e inicia a CLI. Por exemplo, no Windows Terminal pode-se abrir PowerShell e executar `gh`. No Linux, um emulador de terminal pode abrir Bash e executar a mesma ferramenta.

<h2 id="aplicacoes">Aplicações</h2>
- **Infraestrutura:** consultar sistemas, redes e armazenamento; administrar recursos de nuvem; coletar logs e validar configurações.
- **Desenvolvimento:** executar formatadores, testes, builds e ferramentas de linguagem.
- **DevOps:** automatizar rotinas, acompanhar pipelines, criar releases e controlar deploys com rastreabilidade.

A CLI pode realizar mudanças remotas rapidamente. Confirme conta, projeto, ambiente e alvo antes de operações que alterem recursos, principalmente em produção.

<h2 id="documentacao-da-trilha">Documentação da trilha</h2>
<div class="wiki-topic-list">
  <a class="wiki-topic" href="{{ 'devops/cli/fundamentos.html' | relative_url }}"><span class="wiki-topic-title">Fundamentos</span><span class="wiki-topic-description">Sintaxe, shell, fluxos de dados e códigos de saída.</span></a>
  <a class="wiki-topic" href="{{ 'devops/cli/github-cli.html' | relative_url }}"><span class="wiki-topic-title">GitHub CLI</span><span class="wiki-topic-description">Repositórios, Issues, Pull Requests e Actions.</span></a>
  <a class="wiki-topic" href="{{ 'devops/cli/firebase-cli.html' | relative_url }}"><span class="wiki-topic-title">Firebase CLI</span><span class="wiki-topic-description">Projetos, Hosting, previews e emuladores.</span></a>
  <a class="wiki-topic" href="{{ 'devops/cli/cloudflare-cli.html' | relative_url }}"><span class="wiki-topic-title">Cloudflare Wrangler</span><span class="wiki-topic-description">Desenvolvimento e deploy de Workers.</span></a>
  <a class="wiki-topic" href="{{ 'devops/cli/npm-npx.html' | relative_url }}"><span class="wiki-topic-title">Node.js, npm e npx</span><span class="wiki-topic-description">Dependências, scripts, execução e auditoria.</span></a>
  <a class="wiki-topic" href="{{ 'devops/cli/automacao.html' | relative_url }}"><span class="wiki-topic-title">Automação</span><span class="wiki-topic-description">Scripts Bash e PowerShell com erros tratados.</span></a>
  <a class="wiki-topic" href="{{ 'devops/cli/troubleshooting.html' | relative_url }}"><span class="wiki-topic-title">Troubleshooting</span><span class="wiki-topic-description">PATH, autenticação, rede e TLS.</span></a>
  <a class="wiki-topic" href="{{ 'devops/cli/referencia-rapida.html' | relative_url }}"><span class="wiki-topic-title">Referência rápida</span><span class="wiki-topic-description">Comandos frequentes por ferramenta.</span></a>
</div>

<h2 id="trilha-recomendada">Trilha recomendada</h2>
```mermaid
flowchart TD
  A[Conceitos de CLI] --> B[Shell e fluxos]
  B --> C[GitHub CLI e npm]
  C --> D[Firebase e Wrangler]
  D --> E[Automação]
  E --> F[Troubleshooting e referência]
```

Comece pelos [fundamentos]({{ 'devops/cli/fundamentos.html' | relative_url }}) e pratique em laboratório. Consulte também [Git]({{ 'devops/git/index.html' | relative_url }}), [Docker]({{ 'devops/docker/index.html' | relative_url }}) e [CI/CD]({{ 'devops/cicd/index.html' | relative_url }}).
