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
- `nutanix/clone/configuracao-vm-apos-clone.md`. A sanitização da máquina clonada ainda exige revisão humana, conforme o aviso existente.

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
