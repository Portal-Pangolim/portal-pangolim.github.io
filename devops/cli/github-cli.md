---
layout: default
title: GitHub CLI (gh)
description: "Instale e use gh para repositórios, Issues, Pull Requests, Actions e releases."
---
# GitHub CLI (gh)

## Neste guia
- [Instalação](#instalacao)
- [Autenticação e configuração](#autenticacao-e-configuracao)
- [Repositórios, Issues e Pull Requests](#repositorios-issues-e-pull-requests)
- [Actions e monitoramento](#actions-e-monitoramento)
- [Releases e tags](#releases-e-tags)
- [JSON e jq](#json-e-jq)
- [Troubleshooting e segurança](#troubleshooting-e-seguranca)

<h2 id="instalacao">Instalação</h2>
No Windows, use o MSI oficial ou `winget install --id GitHub.cli`. No Linux, siga o [guia oficial](https://github.com/cli/cli#installation) para a distribuição e prefira repositórios assinados. Confirme com `gh --version`. A CLI complementa [Git]({{ 'devops/git/index.html' | relative_url }}).

<h2 id="autenticacao-e-configuracao">Autenticação e configuração</h2>
```bash
gh auth login
gh auth status
gh config set editor "code --wait"
```
O login interativo autoriza pelo navegador e usa o cofre do sistema quando disponível. Em automação, use token curto e de privilégio mínimo como secret `GH_TOKEN`; nunca o imprima ou versione.

<h2 id="repositorios-issues-e-pull-requests">Repositórios, Issues e Pull Requests</h2>
```bash
gh repo view --json nameWithOwner,url
gh repo clone octo-org/hello-world
gh issue list --state open --limit 20
gh issue create --title "Corrige guia" --body "Descreva o problema."
gh pr list --state open
gh pr checks
```
Os nomes são fictícios. Após publicar a branch, crie PR com `gh pr create --base main --title "docs: atualiza guia" --body "Resumo e validações."`. `gh pr merge` integra alterações; siga o processo de revisão do repositório.

<h2 id="actions-e-monitoramento">Actions e monitoramento</h2>
```bash
gh workflow list
gh run list --branch docs/exemplo --limit 10
gh run watch 123456789 --exit-status
gh run view 123456789 --log-failed
```
IDs são fictícios. `--exit-status` propaga falha. `gh workflow run quality.yml --ref docs/exemplo` inicia execução remota se o workflow declara `workflow_dispatch`; confirme arquivo e ref.

<h2 id="releases-e-tags">Releases e tags</h2>
```bash
git tag -a v1.2.0 -m "Versão 1.2.0"
git show v1.2.0
gh release create v1.2.0 --title "Versão 1.2.0" --notes "Resumo das mudanças."
gh release list
```
Uma release segue as regras de acesso do repositório: pessoas com acesso de leitura podem visualizá-la. Publicá-la em um repositório privado não o torna público. O comando também pode criar uma tag ausente. Revise repositório, tag, artefatos e notas.

<h2 id="json-e-jq">JSON e jq</h2>
`--json` escolhe campos e `--jq` filtra com jq, que deve estar instalado.
```bash
gh pr list --json number,title,url,state --jq '.[] | "#\(.number) \(.title) — \(.url)"'
gh run list --json databaseId,name,status,conclusion --jq '.[] | select(.status == "completed")'
```
Trate conteúdo retornado por usuários como dado não confiável; não use `eval`.

<h2 id="troubleshooting-e-seguranca">Troubleshooting e segurança</h2>
- `gh auth status` confirma conta e host sem mostrar token.
- `gh repo view` confirma repositório inferido do diretório.
- 401 geralmente indica credencial inválida/expirada; 403 pode indicar permissão, SSO ou limite.
- Verifique se GH_TOKEN existe sem imprimir: Bash `test -n "$GH_TOKEN"`; PowerShell `if ($env:GH_TOKEN) { 'definido' }`.
- Em dispositivo compartilhado use `gh auth logout`; revogue credenciais expostas.

Fontes oficiais: [manual](https://cli.github.com/manual/), [login](https://cli.github.com/manual/gh_auth_login), [runs](https://cli.github.com/manual/gh_run) e [workflows](https://cli.github.com/manual/gh_workflow).
