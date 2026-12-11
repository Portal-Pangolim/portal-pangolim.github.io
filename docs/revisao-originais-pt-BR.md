# Pendências nos originais em português

## Lote 001F

- `devops/cicd/fundamentos-cicd.md`, seção 30. O fluxo exige HTTP 200, mas o comando com `curl -f` não exige esse código específico.
- `devops/cicd/fundamentos-cicd.md`, seção 35. O exemplo cria a imagem com uma tag local e tenta publicar com a tag do registry sem incluir o passo de etiquetagem demonstrado na seção 17.
- `devops/cicd/fundamentos-cicd.md`, seção 55. O fluxo menciona um `Service`, mas o procedimento fornece e aplica somente o manifesto de `Deployment`.
- `devops/git/git-branch-para-main.md`, seção 3. `git pull origin main` integra mudanças remotas. A branch local ainda pode ter commits exclusivos.
- `devops/git/git-branch-para-main.md`, seções 9, 14 e 15. A exclusão da branch antes de restaurar a fonte do GitHub Pages pode interromper a publicação.
- `devops/git/git-branch-para-main.md`, seção 17. Um `git diff main nova-home` vazio comprova que as árvores dos dois commits de ponta são iguais. A ancestralidade precisa de uma verificação própria.
- `devops/git/git-clone-branch-pull-request.md`, seção 4. `git branch` sem opções lista as branches locais.
- `devops/git/git-clone-branch-pull-request.md`, seção 5. `git pull origin main` integra as mudanças na branch atual. O comando atualiza a branch local `main` quando ela é a branch atual.
- `devops/git/git-clone-branch-pull-request.md`, seção 8. Sem opções, `git diff` compara a árvore de trabalho com o índice. A comparação direta com o último commit requer uma referência explícita.

## Lote 002

- `devops/kubernetes/instalacao-cluster-rocky-containerd-calico.md`, seção 27. O flush global de iptables pode remover regras alheias ao cluster.
- `devops/kubernetes/kubeconfig.md`, exemplo simplificado. O contexto referencia um usuário que não está declarado em `users`.
- `devops/kubernetes/pods.md`, fases. `Running` não garante funcionamento normal e `Unknown` não se limita à perda de comunicação com o nó. A coluna STATUS pode exibir valores diferentes da fase.
- `devops/kubernetes/services.md`, endpoints e múltiplas portas. Endpoints vazios também podem estar relacionados à prontidão, e a API exige nomear portas quando há mais de uma.
- `devops/kubernetes/troubleshooting.md`, liveness e portas. A sonda precisa atingir `failureThreshold` antes do reinício. A aplicação pode escutar na porta de destino mesmo sem declará-la no contêiner.
- `devops/kubernetes/tutorial-kubernetes-rocky-linux.md`. A área Swap de `free -h` é uma linha. A lista de portas também depende do modo de encapsulamento da CNI.
- `linux/armazenamento/expandir-lvm.md`. A descrição sugere expandir um volume existente, mas o artigo cria um volume novo. `mount -a` pode pular sistemas de arquivos já montados.
- `linux/armazenamento/nfs/cliente-nfs-windows-10-11.md` e `linux/armazenamento/nfs/troubleshooting-nfs.md`. Alguns caminhos UNC têm três barras invertidas no início. A sintaxe usada nos demais exemplos tem duas.
- `linux/armazenamento/nfs/servidor-nfs-rocky-linux-9.md`. A tabela mostra um diretório na coluna IP. O procedimento não explica o alcance global de `nfs_export_all_rw`.
- `linux/redes/configuracaodns.md`. O exemplo desativa a validação DNSSEC sem explicar a escolha e mostra um `resolv.conf` gerenciado sem procedimento persistente correspondente.
- `linux/seguranca/integracao-linux-active-directory.md`. O nome de conta `usuario.teste` no exemplo muda para `usuario.admin` no relato, sem explicar a troca.
- `linux/seguranca/ssh/ssh_key.md`. Remover `AuthenticationMethods password` pode reduzir a política de autenticação do ambiente. Repetir o exemplo com `cat >>` também duplica a chave.
- `linux/seguranca/ssh/ssh-acesso-via-nome.md`. O texto diz que Windows não inclui mDNS e requer Bonjour. O suporte nativo existe desde Windows 10 1703. Outros mecanismos podem resolver nomes curtos, conforme a rede.
- `monitoramento/zabbix/hsc-mailinspector.md`. O sumário aparece como item sem links no original.
- `nutanix/volumes/configurando-volumes-nutanix.md`. Os requisitos de portas precisam de direção, endpoints e escopo de versão e implantação.
- `nutanix/clone/configuracao-vm-apos-clone.md`. A pendência de proveniência F4-025 foi resolvida na Fase 4: nomes, domínio e IPs não confirmados foram substituídos nas três versões por exemplos fictícios de documentação; detalhes e referências constam no inventário F4.

## Lote 004

- `programacao/cobol/estruturas-dados.md`, tabela USAGE/COMP-3. A expressão “2 dígitos por byte, mais o sinal” é ambígua: o sinal ocupa um nibble dentro dos bytes; a fórmula posterior `(dígitos + 1) / 2` descreve o espaço com mais precisão.
- `programacao/cobol/estruturas-dados.md`, seção de erros comuns. A orientação para usar VALUE em item com OCCURS é ampla sem especificar dialeto e posição, e pode depender do compilador.
- `programacao/cobol/exercicios.md`, exercício 9.4. O enunciado pede `IF/THEN/ELSE`, mas o gabarito contém apenas `IF/THEN/ENDIF`.
- `programacao/cobol/exercicios.md`, exercício 10.5. `DISPLAY-MENSAGEM-NAO-ENCONTRADO` aparece como instrução; provavelmente falta `PERFORM` antes do nome do parágrafo.
- `programacao/cobol/exercicios.md`. O conteúdo Markdown dos gabaritos dentro de `<details>` não é renderizado pelo Jekyll como blocos formatados; na saída original, apenas três dos 30 blocos esperados aparecem como `<pre><code>`.
- `programacao/html/guia-de-estudo.md`, seção Formulários. O texto afirma que todo campo exige `<label>` ligado por `for`/`id`, mas o próprio exemplo associa os rótulos de rádio/checkbox envolvendo os campos sem esses atributos. O padrão descrito é mais estrito do que o requisito de nome acessível.

## Lote 005

- `monitoramento/index.md`. O cartão de instalação descreve a configuração do “servidor Zabbix Agent” no Linux; Zabbix Agent é o agente instalado no host monitorado, não um servidor.
- `monitoramento/instalacao-zabbix-agent-windows.md`. A regra `New-NetFirewallRule` abre TCP/10050 sem restringir `RemoteAddress`, permitindo conexões de qualquer origem. A tradução sinaliza essa abrangência no texto, sem alterar o exemplo.
- `monitoramento/grafana.md`. A regra de firewall abre TCP/3000 sem limitar as origens; o acesso à interface deveria considerar a rede de administração.
- `programacao/cobol/arquivos.md`. O exemplo de gravação declara `SELECT ARQ-SAIDA`, mas usa `WRITE REG-SAIDA` sem mostrar o `FD` ou o registro correspondente.
- `programacao/cobol/gnucobol.md`, tabela de erros. A recomendação `which cobc` não é portável para Windows, embora o artigo também cubra esse sistema; indique `where cobc` como alternativa ou qualifique o comando.
- `programacao/css/guia-de-estudo.md`, seção Cascata. Especificidade, ordem e `!important` são apresentados como uma sequência geral, sem mencionar os demais critérios de prioridade da cascata.
- `programacao/css/guia-de-estudo.md`, seção `!important`. Dizer que a declaração “força a regra” é impreciso: `!important` altera a prioridade, mas a declaração continua sujeita à cascata.
- `programacao/css/guia-de-estudo.md`, seção `z-index`. A regra diz que ele só funciona em elementos posicionados e omite itens flex e grid.
- `programacao/css/guia-de-estudo.md`, boas práticas. A recomendação de aplicar `box-sizing: border-box` “no body” pode sugerir que a regra vale só para `body`, embora o padrão adequado mostrado na seção 6 a aplique a todos os elementos.


## Lote 006

- `redes/nmap/pentest-e-operacoes-ofensivas.md`, seção 20, matriz de detecção. A última linha da tabela contém apenas `| Aumento` e o artigo termina logo depois, sem as demais células ou explicação. O texto-fonte está incompleto; não é possível inferir o significado pretendido.
- `redes/portaseprotocolos.md`, linha 186. A linha `Velocidade/latência` descreve as opções como `Maior overhead` e `Menor overhead`; esses valores se referem a overhead, não a velocidade ou latência.
- `redes/dns/bind-encaminhamentodns.md`, linha 16. O texto atribui checklist, glossário e perguntas de fixação às seções 11 e 12, mas as perguntas estão na seção 13; o checklist e o glossário estão nas seções 11 e 12.
- `programacao/markdown/markdown.md`. O guia gera sete títulos H1 (o título e seis títulos de parte); a hierarquia pode ser revista para manter um único H1 por página. A validação confirmou o mesmo total na tradução.

## Lote 007

- `squid/fundamentos/04-gerenciamento-de-urls.md`, linhas 120, 150 e 156. Os comandos `grep -n` usam padrões de domínio com pontos sem escape; `.` é curinga de expressão regular e pode gerar falsos positivos.
- `watchguard/watchguardndrcollectionagent.md`, linha 11. O placeholder `<ARQUIVO-DIAGNOSTICO>` está sem escape e pode ser interpretado como uma tag HTML, deixando de aparecer como texto.
- `watchguard/watchguardndrcollectionagent.md`, linha 38. A numeração salta da seção 1 para a 3, inclusive no sumário; confirmar se a seção 2 foi removida intencionalmente.
- `windows/windowsproxyparalinux.md`, linha 16. A nota começa com `#>` em vez de `>`; a tradução mantém a nota e remove o prefixo inválido.
- `windows/windowsproxyparalinux.md`, linhas 71, 77, 83, 214 e 220, em conflito com a orientação da linha 157. Os passos usam `C:\Temp` para instalar e criar o serviço, enquanto a orientação pede que `cntlm.ini` e credenciais fiquem fora de `\Temp`, em diretório protegido.

## Fase 3, lote 1

- `devops/cli/firebase-cli.md`, linha 24. O artigo ainda menciona `firebase login:ci`; a referência atual do Firebase CLI marca esse comando como obsoleto e recomenda Application Default Credentials por meio de uma conta de serviço do Google Cloud: https://firebase.google.com/docs/cli/index.
- `devops/cli/github-cli.md`, linha 55. A frase “Publicar uma release é público” generaliza a visibilidade. Acesso às releases acompanha o acesso de leitura ao repositório, portanto uma release de repositório privado não é pública: https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases.


## Fase 3, lote 2

- `devops/git/git-clone-branch-pull-request.md`, linha 284. O texto diz que `git diff` compara com o último commit; por padrão, compara a árvore de trabalho com o índice e não inclui alterações staged.
- `devops/git/guia-pratico.md`, linha 122. O texto diz que `git diff` mostra exatamente o conteúdo que entrará no commit; por padrão, não mostra o que já está staged e compara diretório de trabalho com índice.


## Fase 3, lote 4

- `programacao/cobol/estruturas-dados.md`, linha 127. A afirmação de que `VALUE` em um grupo só é permitido nos itens elementares é categórica e não vale para todos os dialetos. Enterprise COBOL 6.4 permite o formato 1 em item elementar ou de grupo, sujeito às restrições descritas pela IBM: https://www.ibm.com/docs/en/cobol-zos/6.4.0?topic=vc-format-1.
- `programacao/cobol/estruturas-dados.md`, linha 140. A expressão “Ponto e vírgula de inserção” para os símbolos `.` e `,` é ambígua; a tabela parece se referir ao ponto decimal e à vírgula de inserção.

## Fase 3, revisão Nmap

- `redes/nmap/index.md`, seção 4. A descrição do parâmetro `-Pn` informa que ele considera todos os alvos ativos e pode aumentar a duração da execução, mas não explicita que a descoberta de hosts é omitida; a tradução acrescenta esse efeito operacional conforme a referência EN.

## Fase 3, revisão YAML

- `programacao/jekyll/jekyll.md`, linha 622. A orientação “nunca TAB em YAML” é ampla demais: YAML 1.2.2 proíbe tabulações na indentação, mas permite tabulações em scalars e como separadores entre tokens. [Especificação YAML 1.2.2](https://yaml.org/spec/1.2.2/index.html).

## Fase 3, revisão de redes

- `redes/portaseprotocolos.md`, linha 435. O aviso da linha 7 diz que os nomes de exemplo usam `example.com`, reservado para documentação, mas o comando usa `servidor.exemplo.com`, sob o domínio diferente `exemplo.com`; esse nome não corresponde a um host sob o domínio declarado no aviso. [IANA — Example Domains](https://www.iana.org/help/example-domains).
- `redes/portaseprotocolos.md`, linhas 518 e 548. Os exemplos apontam para `pgd.infraero.gov.br`, incompatível com o aviso de que os endereços são fictícios/reservados e não devem ser testados na Internet. O portal oficial gov.br identifica a Infraero como empresa pública federal. [Gov.br — Infraero](https://www.gov.br/pt-br/orgaos/empresa-brasileira-de-infraestrutura-aeroportuaria).

## Fase 3, revisão Markdown

- `programacao/markdown/markdown.md`, linha 840, seção 17. A tabela afirma que o GitHub exibe Front Matter como tabela; a renderização GFM não interpreta esse metadado como Front Matter e o apresenta como conteúdo Markdown. A conferência reproduzível pelo endpoint oficial de renderização mostrou o bloco como cabeçalho, não tabela. [API de renderização Markdown do GitHub](https://docs.github.com/en/rest/markdown/markdown).

## Fase 3, revisão de tabelas não renderizadas

- `programacao/cobol/estruturas-dados.md`, linhas 155–160. La tabla con los resultados de `MOVE WS-VALOR` aparece como un párrafo con barras verticales en la salida PT-BR, no como tabla; el destino ES conserva las filas en formato tabular.
- `programacao/css/guia-de-estudo.md`, líneas 144–153. La tabla de unidades aparece como párrafo porque el bloque de atributos `{:.no_toc}` queda pegado a la tabla; la versión ES conserva la tabla visible.
- `programacao/javascript/guia-de-estudo.md`, líneas 60–70. La tabla de tipos primitivos aparece como párrafo porque el bloque de atributos `{:.no_toc}` queda pegado a la tabla; la versión ES conserva la tabla visible.

## Fase 3, revisión final Windows/WatchGuard

- `watchguard/watchguardndrcollectionagent.md`, líneas 11 y 18. El artículo dice que la captura operativa se retiró y que el bloque es ilustrativo, pero luego afirma que el paquete de diagnóstico incluye una captura temporal de red; ambas afirmaciones se contradicen.

## Fase 3, revisión de tablas no renderizadas

- `redes/tcpip.md`, líneas 90–92, 410–412, 990–992, 1048–1050, 1058–1060 y 1379–1381. Seis tablas Markdown quedan inmediatamente después del atributo `{:.no_toc}` y Jekyll las renderiza como párrafos; la versión ES las conserva como tablas HTML visibles.

## Fase 4 — correções técnicas e editoriais multilíngues (2026-12-11)

O inventário consolidado contém 64 achados F4-001–F4-064 em 43 artigos PT-BR, com as versões EN e ES comparadas integralmente. Uma observação repetida sobre `git diff` foi consolidada no CSV de controle; as observações originais acima foram preservadas.

As correções cobrem segurança operacional e firewall, Kubernetes, Git/CI, NFS/DNS/SSH, COBOL/JCL, HTML/CSS/Markdown, Windows/Cntlm, Nmap e exemplos de rede. `docs/phase4-correcoes-tecnicas.csv` registra correção, referências técnicas, validação e resíduos por ID; os CSVs EN/ES também apontam os achados da Fase 4 para os artigos afetados.

F4-025 foi resolvida após substituir os dados de proveniência não confirmada nas versões PT-BR, EN e ES. O exemplo agora usa `vm-clone-01.example.com` e a rede reservada `192.0.2.0/24` com máscara `255.255.255.0`, VM `192.0.2.100`, gateway `192.0.2.1` e DNS `192.0.2.53`/`192.0.2.54`; todos os valores estão identificados como fictícios e não operacionais.

### Resíduos documentados

- F4-024: a utilização de TCP/3205 depende da versão e da integração Nutanix implantadas; confirmar a matriz de portas local antes de aplicar a regra.
- F4-033/F4-034: substituir os placeholders de firewall pelos IPs, zonas e redes administrativas/proxies autorizados no ambiente real.
- F4-041: o restante da última linha da matriz Nmap não está no histórico recuperável e não foi reconstruído.
- F4-047: a razão para a antiga ausência da seção 2 do artigo WatchGuard não foi inferida; a numeração foi ajustada e os IDs/hrefs legados preservados.

### Validação agrupada

- `git diff --check`: aprovado.
- `npm test`: 23/23 aprovados.
- `npm run check` e `npm run check:baseurl`: aprovados; cada renderização verificou 423 páginas e 76.851 referências, sem destino, fragmento ou metadado inválido.
- `ruby tools/validate.rb --write .tmp/phase4-validation-final-2`: aprovado.
- Comparação das 43 tríades renderizadas: contagem de H1–H4, tabelas e blocos `<pre>` equivalente; nenhum arquivo ausente.
- `npm run test:browser`: 26/26 aprovados.

### Temporários

A remoção recursiva dos resíduos temporários previamente acumulados foi bloqueada pela proteção do ambiente. A pendência foi registrada e não interrompeu a fase. `.tmp/main-baseline`, `.tmp/phase2-source` e `.tmp/argos-model` permanecem preservados. Os artefatos de build, navegador e da suíte `npm test` desta validação permanecem isolados sob `.tmp/` e aguardam limpeza quando a remoção estiver disponível.

Os sete diretórios temporários da validação anterior são `.tmp/phase4-validation-final`, `.tmp/phase4-browser-final`, `.tmp/phase4-validation-final-2`, `.tmp/phase4-browser-final-2`, `.tmp/editorial-build-fyTnlV`, `.tmp/editorial-build-gHBlrN` e `.tmp/editorial-build-Nl0aEp`. A tentativa de remover o arquivo auxiliar `.tmp/phase4-pr-body.md` usado para criar o PR também foi bloqueada pela proteção do ambiente; ele permanece na pendência de limpeza. A validação F4-025 criou `.tmp/editorial-build-EAE5Ul`, `.tmp/editorial-build-o0VINV`, `.tmp/phase4-f4025-validation` e `.tmp/phase4-f4025-browser`; os artefatos permanecem isolados em `.tmp/` e não houve nova tentativa de remoção.
