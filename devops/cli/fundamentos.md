---
layout: default
title: Fundamentos de CLI
description: "Sintaxe, argumentos, variáveis, fluxos de dados, códigos de saída e shells."
---
# Fundamentos de CLI

## Neste guia
- [Anatomia de um comando](#anatomia-de-um-comando)
- [Argumentos, parâmetros e flags](#argumentos-parametros-e-flags)
- [Ambiente e PATH](#ambiente-e-path)
- [Entrada, saída e pipes](#entrada-saida-e-pipes)
- [Códigos de saída](#codigos-de-saida)
- [Bash, PowerShell e CMD](#bash-powershell-e-cmd)
- [Exercícios](#exercicios)

<h2 id="anatomia-de-um-comando">Anatomia de um comando</h2>
Uma forma comum é `programa [subcomando] [opções] [argumentos]`; a sintaxe concreta depende do programa. Em `git log --oneline -5`, `git` é o programa, `log` o subcomando e `--oneline` uma opção. Aspas agrupam valores com espaços: `git add "relatório final.md"`. Consulte `comando --help` ou `man comando` no Linux.

<h2 id="argumentos-parametros-e-flags">Argumentos, parâmetros e flags</h2>
| Forma | Uso comum | Exemplo |
| --- | --- | --- |
| Posicional | Significado depende da posição | `git switch main` |
| Opção curta | Forma compacta | `ls -la` |
| Opção longa | Nome descritivo | `npm install --save-dev eslint` |
| Flag | Ativa comportamento | `gh run list --limit 10` |

Convenções variam. `--force` pode ignorar proteções; entenda o efeito antes de usar.

<h2 id="ambiente-e-path">Ambiente e PATH</h2>
`PATH` lista diretórios em que o sistema procura executáveis. Se um programa não for encontrado, confirme instalação e caminho. Abra um terminal novo depois de alterar PATH persistente.

**Bash:** `printf '%s\n' "$PATH"`; sessão: `export APP_MODE=dev`.
**PowerShell:** `$env:Path`; sessão: `$env:APP_MODE = 'dev'`.
**CMD:** `echo %PATH%`; sessão: `set APP_MODE=dev`. `setx` altera janelas futuras; não substitua o PATH inteiro sem preservar seu valor.

<h2 id="entrada-saida-e-pipes">Entrada, saída e pipes</h2>
Processos usam stdin (entrada padrão), stdout (saída padrão) e stderr (saída de erro).
| Operador | Bash | PowerShell | Efeito |
| --- | --- | --- | --- |
| `>` | `>` | `>` | Cria ou substitui destino |
| `>>` | `>>` | `>>` | Acrescenta ao arquivo |
| stderr | `2>` | `2>` | Encaminha erros |
| pipe | `|` | `|` | Passa saída ao próximo comando |

O operador `>` pode sobrescrever dados. Bash transmite texto/bytes; cmdlets PowerShell passam objetos. `2>&1` mistura fluxos.
```bash
# Bash: grava somente as linhas encontradas.
printf '%s\n' alpha beta | grep beta > resultado.txt
```
```powershell
# PowerShell: filtra texto e grava os resultados.
Get-Content .\entrada.txt | Select-String 'erro' | Set-Content .\erros.txt
```

<h2 id="codigos-de-saida">Códigos de saída</h2>
Por convenção, 0 indica sucesso e outro valor indica falha ou condição especial. Bash usa `$?`; PowerShell expõe o código do executável nativo em `$LASTEXITCODE`; CMD usa `%ERRORLEVEL%`. Cmdlets também sinalizam falhas por exceções. Verifique o resultado antes de continuar; `; ` sozinho não interrompe sequência após falha.

<h2 id="bash-powershell-e-cmd">Bash, PowerShell e CMD</h2>
| Tarefa | Bash | PowerShell | CMD |
| --- | --- | --- | --- |
| Variável | `export MODE=dev` | `$env:MODE = 'dev'` | `set MODE=dev` |
| Ler variável | `$MODE` | `$env:MODE` | `%MODE%` |
| Arquivos | `ls -la` | `Get-ChildItem -Force` | `dir` |
| Ajuda | `man`, `--help` | `Get-Help` | `/?` |

PowerShell trabalha com objetos e cmdlets `Verbo-Substantivo`; aliases como `ls` não garantem opções Unix. Bash e CMD passam principalmente texto pelos pipes. Identifique o shell antes de adaptar scripts.

<h2 id="exercicios">Exercícios</h2>
1. Consulte `git status --help` e identifique subcomando e opções.
2. Em uma pasta de laboratório, filtre uma palavra com grep ou Select-String.
3. Redirecione stdout e stderr separadamente; consulte um caminho inexistente.
4. Compare códigos de saída após sucesso e uma falha inofensiva.

**Resultado esperado:** explicar partes do comando, prever sobrescrita e verificar falhas antes da próxima etapa.
