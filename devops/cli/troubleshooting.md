---
layout: default
title: Troubleshooting de CLI
description: "Diagnostique PATH, autenticação, HTTP, proxy, DNS, conectividade e certificados TLS."
---
# Troubleshooting de CLI

## Neste guia
- [Fluxo de diagnóstico](#fluxo-de-diagnostico)
- [Comando não encontrado e PATH](#comando-nao-encontrado-e-path)
- [Autenticação e permissões](#autenticacao-e-permissoes)
- [HTTP 401, 403, 407 e 429](#http-401-403-407-e-429)
- [Proxy, DNS e conectividade](#proxy-dns-e-conectividade)
- [Certificados SSL/TLS](#certificados-ssltls)
- [Diferenças entre Windows e Linux](#diferencas-entre-windows-e-linux)

<h2 id="fluxo-de-diagnostico">Fluxo de diagnóstico</h2>
1. Registre comando, horário, shell, sistema, versão da ferramenta e erro sem tokens.
2. Confirme diretório, conta, projeto, ambiente e alvo antes de repetir.
3. Reproduza a menor etapa com consulta somente leitura ou `--help`.
4. Verifique DNS, proxy, rota, porta e TLS na ordem da conexão.
5. Consulte status e limites; respeite `Retry-After` e use espera progressiva para 429.
6. Altere uma variável por vez e valide. Não repita deploy: a mutação pode ter ocorrido mesmo que a resposta tenha se perdido.

<h2 id="comando-nao-encontrado-e-path">Comando não encontrado e PATH</h2>
- Localize executável: `command -v gh` (Bash), `Get-Command gh` (PowerShell), `where gh` (CMD).
- Confirme instalação e versão; verifique alias no PowerShell.
- Confira PATH com `printf '%s\n' "$PATH"`, `$env:Path` ou `echo %PATH%`.
- Abra novo terminal após mudança persistente. Não acrescente diretório não confiável ao PATH privilegiado.

<h2 id="autenticacao-e-permissoes">Autenticação e permissões</h2>
- Confirme conta/host pelo comando de status sem revelar token.
- Reautentique pelo fluxo oficial; confira MFA e relógio.
- Verifique variável de ambiente que possa sobrepor credencial sem imprimir valor.
- Autenticação não garante autorização; solicite escopo mínimo.
- Revogue credencial exposta e analise seu uso.

<h2 id="http-401-403-407-e-429">HTTP 401, 403, 407 e 429</h2>
| Código | Causa possível | Ação |
| --- | --- | --- |
| 401 | Credencial ausente, inválida ou expirada | Reautenticar e confirmar host |
| 403 | Permissão, política, SSO ou limite | Conferir acesso, escopos e limites |
| 407 | Proxy exige autenticação | Configurar pelo método aprovado; não pôr credencial em URL/log |
| 429 | Limite de requisições | Respeitar `Retry-After`, reduzir frequência |

Registre serviço, endpoint, horário e ID de requisição não sensível. O código sozinho não determina a causa.

<h2 id="proxy-dns-e-conectividade">Proxy, DNS e conectividade</h2>
Use somente destinos autorizados. `example.invalid` é reservado e não resolve.
**Bash:** `getent hosts HOST`, `curl -I --max-time 10 https://HOST`.
**PowerShell:** `Resolve-DnsName HOST`, `Test-NetConnection HOST -Port 443`.
Não imprima variáveis de proxy: podem conter credenciais. Timeout pode envolver DNS, rota, firewall, proxy, serviço ou prazo curto. Consulte [Squid]({{ 'squid/index.html' | relative_url }}) e [DNS]({{ 'redes/dns/index.html' | relative_url }}).

<h2 id="certificados-ssltls">Certificados SSL/TLS</h2>
Nunca desative validação TLS: não use `curl -k`, `NODE_TLS_REJECT_UNAUTHORIZED=0` nem `strict-ssl=false`. Isso remove verificação de identidade e permite interceptação.

Confira data/hora e cadeia de certificados. Em proxy de inspeção autorizado, obtenha a CA pelo canal oficial e configure confiança, por exemplo `NODE_EXTRA_CA_CERTS` para Node.js. Não instale certificado de origem desconhecida.

<h2 id="diferencas-entre-windows-e-linux">Diferenças entre Windows e Linux</h2>
- Caminhos: `C:\projeto` e `/home/usuario/projeto`.
- Aspas, expansão e pipes variam; veja [fundamentos]({{ 'devops/cli/fundamentos.html' | relative_url }}).
- ACLs Windows e permissões Unix diferem; use menor privilégio.
- Proxy, certificados, arquitetura e runtimes podem diferir entre estação e CI.
- Reproduza no mesmo shell e versão da automação.
