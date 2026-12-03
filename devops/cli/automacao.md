---
layout: default
title: Automação com CLI
description: "Crie scripts Bash e PowerShell com validação, tratamento de erros, JSON e logs."
---
# Automação com CLI

## Neste guia
- [Princípios](#principios)
- [Variáveis, condicionais e loops](#variaveis-condicionais-e-loops)
- [Erros e logs](#erros-e-logs)
- [Manipulação de JSON](#manipulacao-de-json)
- [Testes e workflows](#testes-e-workflows)
- [Integração CI/CD](#integracao-cicd)

<h2 id="principios">Princípios</h2>
Automatize rotina compreendida. Defina entradas, pré-condições, resultado esperado e recuperação. Prefira idempotência, valide valores e registre informações úteis sem segredos. Teste em laboratório antes de operar ambiente compartilhado.

<h2 id="variaveis-condicionais-e-loops">Variáveis, condicionais e loops</h2>
**Bash:** `set -Eeuo pipefail` ajuda a interromper em falhas não tratadas. Alguns comandos, como grep sem correspondência, retornam não zero por condição normal; trate esse caso deliberadamente.
```bash
#!/usr/bin/env bash
set -Eeuo pipefail
ambiente="staging"
[[ "$ambiente" == "staging" ]] || { echo "Ambiente não permitido" >&2; exit 2; }
for arquivo in ./config/*.json; do
  [[ -f "$arquivo" ]] || continue
  jq empty "$arquivo" || { echo "JSON inválido: $arquivo" >&2; exit 1; }
done
echo "Validação concluída para $ambiente"
```
**PowerShell:** `$ErrorActionPreference = 'Stop'` interrompe em erros de cmdlets; verifique `$LASTEXITCODE` após executáveis nativos.
```powershell
$ErrorActionPreference = 'Stop'
$ambiente = 'staging'
if ($ambiente -ne 'staging') { throw 'Ambiente não permitido' }
Get-ChildItem .\config\*.json | ForEach-Object {
  try {
    Get-Content -Raw $_.FullName | ConvertFrom-Json | Out-Null
    Write-Output "JSON válido: $($_.Name)"
  } catch {
    Write-Error "JSON inválido: $($_.Name)"
    throw
  }
}
```

<h2 id="erros-e-logs">Erros e logs</h2>
No Bash, envie diagnóstico ao stderr (`>&2`) e escolha códigos consistentes. No PowerShell, use `Write-Error`/`throw` para falha. Registre horário, etapa e ID não sensível. Evite `set -x` e transcrição com secrets. Use timeouts, limite tentativas e limpe temporários com `trap` ou `finally`. Não repita automaticamente operações não idempotentes.

<h2 id="manipulacao-de-json">Manipulação de JSON</h2>
`jq` processa JSON no Bash; PowerShell oferece `ConvertFrom-Json` e `ConvertTo-Json`.
```bash
jq -r '.items[] | select(.enabled == true) | .name' resposta.json
```
```powershell
$dados = Get-Content -Raw .
esposta.json | ConvertFrom-Json
$dados.items | Where-Object enabled | Select-Object -ExpandProperty name
```
Valide dados externos antes de usá-los em comandos.

<h2 id="testes-e-workflows">Testes e workflows</h2>
```bash
npm test
npm run build
```
Use scripts do projeto. No PowerShell, examine `$LASTEXITCODE`. Acompanhe Actions com `gh run list`, `gh run watch ID --exit-status` e `gh run view ID --log-failed`. Limite polling e duração.

<h2 id="integracao-cicd">Integração CI/CD</h2>
Separe lint, testes, build e deploy. Restrinja permissões dos tokens e injete secrets pelo mecanismo protegido do pipeline. Proteja produção por aprovação e identifique o alvo. Veja [CI/CD]({{ 'devops/cicd/index.html' | relative_url }}) e os guias de [GitHub CLI]({{ 'devops/cli/github-cli.html' | relative_url }}), [Firebase]({{ 'devops/cli/firebase-cli.html' | relative_url }}) e [Wrangler]({{ 'devops/cli/cloudflare-cli.html' | relative_url }}).
