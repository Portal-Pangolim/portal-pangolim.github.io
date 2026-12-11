# Fase 5 — modernização, segurança e otimização de CI/CD

## Registro inicial

Auditoria iniciada em 2026-12-11, antes de aplicar alterações da Fase 5.

- Branch: `feat/ci-modernization`; commit inicial `90008ce`; árvore rastreada limpa; upstream `origin/feat/ci-modernization`.
- Preservado `stash@{0}` da integração Linux AD. Nenhuma ação de limpeza ou publicação foi executada.
- Workflow existente: `.github/workflows/quality.yml`, acionado por `pull_request` e `workflow_dispatch`, matriz Ubuntu/Windows, permissão `contents: read`, sem secrets nem `pull_request_target`.
- Actions iniciais: `actions/checkout@v4`, `ruby/setup-ruby@v1`, `actions/setup-node@v4` e `actions/upload-artifact@v4`. Actions com runtime JavaScript exibiram aviso de Node 20 no CI da Fase 4; o Node configurado para o projeto já era 24. Não há `actions/cache`, `download-artifact` ou configuração de cancelamento de runs obsoletos.
- O Bundler já usa `bundler-cache: true`. `package-lock.json` não existe e `npm ls --depth=0` não encontrou dependências de aplicação; portanto, um cache npm não tem conteúdo de dependências para reutilizar. O navegador é descoberto no runner e não há cache Playwright.
- `npm test` usa `node --test` sem limitar concorrência. Os testes Ruby criam diretórios exclusivos por fixture, mas não os removem; também há perfis Chrome e relatórios sob `.tmp/`. Os servidores HTTP de teste usam porta dinâmica em `127.0.0.1`; o browser-test fecha servidor e navegador em `finally`, mas não aguarda explicitamente a saída do processo do browser.
- A workflow faz uma renderização completa dentro do teste editorial, outra para links/metadados e uma terceira com `baseurl /portal`; os dois testes de navegador reutilizam as renderizações normal e baseurl. Os destinos fixos sob `.tmp/` não colidem em jobs hospedados separados, mas não aceitam repetição no mesmo workspace sem diretório novo.
- Evidência local da Fase 4: execução paralela de `npm test` terminou em cerca de 182,4 s com 21/23 testes, incluindo timeout de 180 s no build editorial e timeout de 60 s no build de exclusão. A execução serial terminou em cerca de 151,3 s com 23/23. Isso sustenta contenção de builds Ruby/Jekyll como causa provável; não houve telemetria suficiente para atribuir a contenção especificamente a CPU, memória, disco ou unidade `Z:`.
- Referência de CI anterior fornecida para comparação: Ubuntu 4m45s e Windows 6m08s. Não havia run de GitHub Actions associado à branch no momento da auditoria inicial; esses tempos serão comparados com a execução final equivalente.
- Ambiente local no início: Node 24.22.3, npm 11.19.1, Ruby 3.2.11, Bundler 4.0.21; runner Windows com 16 GB de memória visível, cerca de 1,2 GB livres na amostra observada. A unidade `Z:` aparece como `FileSystem`; o impacto de I/O será tratado como hipótese até existir comparação medida.

## Decisões e alterações

### Ações, permissões e credenciais

- Atualizados e fixados por SHA os quatro actions JavaScript que geravam ou podiam gerar aviso de runtime: `actions/checkout` v7.0.1 (`3d3c42e5aac5ba805825da76410c181273ba90b1`), `ruby/setup-ruby` v1.349.0 (`d04e0ade5751d863a3a446549819cebffb0a6973`), `actions/setup-node` v7.1.0 (`949feb2413d6458794dcd2491c4babbbce0c15c1`) e `actions/upload-artifact` v7.0.2 (`cf430e030ddbb5b0abf93d22962f4752f3646cd9`). Os runtimes dos actions usam Node 24; o Node 24 do projeto continua configurado separadamente.
- Mantidas permissões mínimas `contents: read`; `checkout` não persiste credenciais. Não há token de publicação, `pull_request_target` ou etapa de publicação. A concorrência cancela execução substituída do mesmo PR/ref. Limite de 20 minutos é uma proteção superior do job, não um timeout esperado dos testes.
- O cache Ruby/Bundler existente continua habilitado. Não foi adicionado cache npm: o projeto não possui `package-lock.json` nem dependências npm de aplicação. Também não há cache de browser a manter. Não houve atualização de dependências do projeto.

### Builds e timeouts

- A workflow renderiza o site normal uma vez, antes da suíte, e informa esse destino ao teste editorial por `PORTAL_VALIDATION_SITE`. O teste editorial valida o site já renderizado em vez de iniciar outro Jekyll. O teste de navegador normal também reutiliza essa saída.
- A renderização com `baseurl /portal` permanece separada e é compartilhada com o segundo teste de navegador. Assim, o caminho de CI reduz três builds completos anteriores para dois, sem retirar a validação de links/metadados ou o navegador nos dois contextos.
- `npm test` agora executa Node test sequencialmente. A comparação anterior da Fase 4 mostrou 182,4 s e 21/23 com testes paralelos, incluindo dois timeouts de build (180 s e 60 s), contra 151,3 s e 23/23 serializados. A contenção entre builds concorrentes é a causa provável; os dados anteriores não isolam CPU, memória, armazenamento ou unidade `Z:` como causa única.

### Temporários e relatórios

- `tools/manage-ci-temp.mjs` só cria diretórios únicos sob `.tmp` com prefixo `portal-ci-`/`portal-test-` e marcador próprio. `list`, `preview` e `clean` sem alvo são somente prévias; remoção exige o caminho exato mais `--apply`.
- O comando `verify --path` confirma propriedade, marcador e raiz do artefato sem inspecionar conteúdo descendente; isso permite reutilizar um diretório de execução enquanto o navegador cria arquivos transitórios. `clean` continua inspecionando a árvore completa antes de qualquer remoção.
- A inspeção de checkout, `.tmp`, alvo e árvore bloqueia caminhos fora do checkout, traversal, links/junctions, conteúdo rastreado, `.git`/worktrees e nomes protegidos de backups/credenciais. A workflow usa um diretório por run/attempt/sistema operacional, envia relatórios conhecidos como artifact e só então pede limpeza com `if: always()`. Se uma proteção bloquear a operação, o passo avisa e preserva evidências.
- O wrapper `tools/run-managed-test.mjs` aplica o mesmo isolamento a testes locais; limpa somente sua própria pasta após sucesso e preserva a evidência após falha. Os perfis Chrome são criados exclusivamente com `mkdtemp` e removidos apenas depois de confirmar a saída do processo; se o processo ou o caminho não puder ser confirmado, o perfil é preservado. As fixtures de testes são isoladas em diretórios temporários do sistema e removidas no `after` de cada teste.

### Consulta de run por SHA

`tools/check-deploy-run.ps1` procura a execução por repositório, SHA completo e nome exato do workflow usando `gh run list --json`, `ConvertFrom-Json` e `Where-Object`; então consulta `gh run view --json` até conclusão ou timeout. Tempos-limite de CLI e encerramento de processo são finitos. Em caso de ausência, falha de identidade, erro de CLI ou timeout retorna JSON e código de saída distinto. A opção `-Simulation` lê fixtures sem executar `gh`. O script não dispara workflow, faz merge ou publica.

Exemplo de uso somente para consulta:

```powershell
pwsh -File tools/check-deploy-run.ps1 `
  -Repository Portal-Pangolim/portal-pangolim.github.io `
  -CommitSha <sha-completo> `
  -WorkflowName 'Qualidade do portal' `
  -TimeoutSeconds 900
```

### Referências oficiais

- GitHub anunciou o fim do runtime Node 20 em runners Actions a partir de 23/09/2026: <https://github.blog/changelog/2026-09-23-node-20-is-no-longer-available-in-github-actions/>.
- Releases pinadas: <https://github.com/actions/checkout/releases/tag/v7.0.1>, <https://github.com/ruby/setup-ruby/releases/tag/v1.349.0>, <https://github.com/actions/setup-node/releases/tag/v7.1.0> e <https://github.com/actions/upload-artifact/releases/tag/v7.0.2>.
- Documentação de cache de dependências no `setup-node`: <https://github.com/actions/setup-node#caching-global-packages-data>.

## Validação e estado final

- `git diff --check`, leitura do YAML da workflow via Psych e `node --check` nos scripts/testes alterados passaram.
- A renderização normal `ruby tools/validate.rb --write ...` passou: 423 páginas HTML, 13 arquivos estáticos, 76.851 referências verificadas, zero destinos/fragmentos ausentes e zero erros de metadados.
- `npm test` passou com 44/44 testes em 125,3 s no Windows local; isso inclui os testes PowerShell simulados. Os focados passaram novamente: gerenciador temporário 10/10 e consulta PowerShell 11/11.
- `npm run check` passou com 423 páginas e zero erros. `npm run check:baseurl` também passou, com os mesmos 76.851 destinos válidos; a renderização com escrita para `/portal` passou e foi reutilizada pelo navegador.
- `npm run test:browser` passou 26/26 no site normal e 26/26 em `/portal`, no Chrome headless 158.0.8127.108, antes do ajuste final de limpeza. Depois do ajuste, duas execuções normais sequenciais passaram 26/26 cada, sem exceções JavaScript locais, e a limpeza do diretório temporário foi concluída.
- A limpeza do diretório local recém-criado foi primeiro simulada. O primeiro resultado revelou que a palavra genérica `token` bloqueava o arquivo interno `Trust Tokens-journal` do perfil descartável do Chrome. O filtro foi restringido para reconhecer nomes de arquivo de credencial como `api-token.json`, mantendo também `.ssh`, `.aws`, chaves privadas, backups e credenciais protegidas; os testes confirmaram ambos os comportamentos. A prévia passou e o gerenciador removeu apenas `.tmp/portal-test-phase5-20261211-validation`. Nenhum temporário preexistente foi removido.
- Uma rodada integrada anterior, com 43 testes e cache Ruby frio, levou 225,1 s; a rodada final, com 44 testes, levou 125,3 s depois de aquecer o ambiente. Como contagem de testes e cache diferem, o desempenho é comparado pelas durações equivalentes dos jobs Ubuntu/Windows, não por essas duas execuções locais.
- Auditoria remota inicial consultou Dependabot sem alertas abertos. `npm ls --depth=0` continuou sem dependências de aplicação e não foi adicionado lockfile npm.
- No primeiro run do PR, o Windows passou e o Ubuntu falhou antes de iniciar o segundo teste de navegador: a verificação prévia do wrapper executava a inspeção profunda de limpeza sobre o diretório temporário inteiro. O log expôs a falha de propriedade, mas não a razão detalhada da inspeção. Separar `verify` de `clean` eliminou essa inspeção desnecessária em reuso; a limpeza completa permanece restrita ao fim do job. O encerramento do perfil Chrome aguarda o processo com limites finitos e remove só o perfil criado pela execução após validar seu caminho.
- A primeira validação completa após as correções foi o run `48819330135` do commit `480b6d7`: Ubuntu passou em 3m31s (211 s) e Windows em 4m54s (294 s). Comparados às referências anteriores (285 s e 368 s), esses tempos foram 26,0% e 20,1% menores. Em ambos, a limpeza removeu somente `.tmp/portal-ci-48819330135-1-<sistema>` sem bloqueios; os logs não contêm avisos `Node.js 20`, `Node 20` ou `node20`.
- O run `48820720232` validou novamente o HEAD documental `4704abf`: Ubuntu e Windows passaram, e ambos limparam somente os diretórios gerenciados com `blocked: []`. Os jobs levaram 3m11s (Ubuntu) e 5m57s (Windows). A variação, sobretudo no Windows, mostra a influência do runner; a redução comparativa de runtime acima é observada na primeira execução completa após a mudança de workflow, não uma garantia em cada run subsequente.
- PR #16 está aberto em rascunho: <https://github.com/Portal-Pangolim/portal-pangolim.github.io/pull/16>. Nenhum merge ou deploy foi executado.

A branch `feat/ci-modernization` foi enviada ao remoto, o PR #16 permanece em rascunho e a árvore de trabalho será deixada limpa. O stash Linux AD e os três diretórios temporários protegidos permanecem preservados.
