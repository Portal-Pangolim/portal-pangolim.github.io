---
layout: default
title: Referência rápida de CLI
description: "Tabelas de comandos para GitHub CLI, Firebase, Wrangler, npm, shells e conectividade."
---
# Referência rápida de CLI

<h2 id="github-cli-gh">GitHub CLI (`gh`)</h2>
| Tarefa | Comando |
| --- | --- |
| Login e status | `gh auth login`; `gh auth status` |
| Repositório atual | `gh repo view` |
| Issues abertas | `gh issue list --state open` |
| PRs e verificações | `gh pr list`; `gh pr checks` |
| Workflows e execuções | `gh workflow list`; `gh run list` |
| Acompanhar execução | `gh run watch ID --exit-status` |
| Logs de falha | `gh run view ID --log-failed` |
| Releases | `gh release list`; `gh release view TAG` |

Detalhes: [GitHub CLI]({{ 'devops/cli/github-cli.html' | relative_url }}).

<h2 id="firebase-cli">Firebase CLI</h2>
| Tarefa | Comando |
| --- | --- |
| Login/projetos | `firebase login`; `firebase projects:list` |
| Projeto ativo | `firebase use` |
| Emuladores | `firebase emulators:start` |
| Preview | `firebase hosting:channel:deploy CANAL --expires 7d` |
| Hosting staging | `firebase deploy --only hosting --project ID_STAGING` |

Deploy live altera site remoto; confirme alvo. [Detalhes Firebase]({{ 'devops/cli/firebase-cli.html' | relative_url }}).

<h2 id="cloudflare-wrangler">Cloudflare Wrangler</h2>
| Tarefa | Comando |
| --- | --- |
| Instalar local | `npm install --save-dev wrangler` |
| Login/conta | `npx wrangler login`; `npx wrangler whoami` |
| Desenvolvimento | `npx wrangler dev` |
| Deploy staging | `npx wrangler deploy --env staging` |
| Secret | `npx wrangler secret put NOME --env staging` |
| Logs | `npx wrangler tail --env staging` |

[Detalhes Wrangler]({{ 'devops/cli/cloudflare-cli.html' | relative_url }}).

<h2 id="npm-e-npx">npm e npx</h2>
| Tarefa | Comando |
| --- | --- |
| Versões | `node --version`; `npm --version` |
| Instalação reproduzível | `npm ci` |
| Dependência dev | `npm install --save-dev PACOTE` |
| Scripts | `npm run` |
| Testes/build | `npm test`; `npm run build` |
| Auditoria | `npm audit` |
| Ferramenta | `npx FERRAMENTA --help` |

`npm ci` remove `node_modules`. [Detalhes Node.js/npm]({{ 'devops/cli/npm-npx.html' | relative_url }}).

<h2 id="bash-e-powershell">Bash e PowerShell</h2>
| Tarefa | Bash | PowerShell |
| --- | --- | --- |
| Localizar | `command -v gh` | `Get-Command gh` |
| Código nativo | `$?` | `$LASTEXITCODE` |
| Variável sessão | `export MODE=dev` | `$env:MODE = 'dev'` |
| JSON | `jq -r '.name' arquivo.json` | `Get-Content -Raw arquivo.json \| ConvertFrom-Json` |
| Arquivos | `ls -la` | `Get-ChildItem -Force` |

[Fundamentos]({{ 'devops/cli/fundamentos.html' | relative_url }}) e [automação]({{ 'devops/cli/automacao.html' | relative_url }}).

<h2 id="diagnostico-de-conectividade">Diagnóstico de conectividade</h2>
| Objetivo | Bash/Linux | PowerShell |
| --- | --- | --- |
| DNS | `getent hosts HOST` | `Resolve-DnsName HOST` |
| TCP 443 | `nc -vz HOST 443` | `Test-NetConnection HOST -Port 443` |
| HTTPS | `curl -I --max-time 10 https://HOST` | `Invoke-WebRequest -Method Head -Uri https://HOST -TimeoutSec 10` |
| Certificado | `openssl s_client -connect HOST:443 -servername HOST` | `curl.exe -Iv --max-time 10 https://HOST` |

Use somente destino autorizado e não ignore TLS. [Troubleshooting]({{ 'devops/cli/troubleshooting.html' | relative_url }}).
