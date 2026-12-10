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
