# Fase 6 — SEO, desempenho, indexação e acessibilidade

## Escopo e situação de publicação

- Repositório: `Portal-Pangolim/portal-pangolim.github.io`.
- Branch: `feat/seo-performance`; commit de partida: `8967e1f51b42c533572a004578bd6f59e48f4cfa`.
- A implementação e a validação são locais. Não houve merge, deploy ou pedido de indexação.
- O build final contém 423 páginas HTML e mantém 76.851 referências internas verificadas.

## Auditoria inicial

- A produção respondia HTTP 200 para `sitemap.xml` e listava 423 URLs. `robots.txt` também respondia HTTP 200 e permitia rastreamento, mas não informava a localização do sitemap.
- O layout já produzia canonical individual, mas o conjunto de `hreflang` não incluía de modo recíproco todas as traduções. Metadados Open Graph eram parciais e não havia Twitter Card nem JSON-LD.
- O CSS e os módulos JavaScript eram pequenos e o Mermaid já era importado sob demanda apenas nas 60 páginas que contêm diagramas. A auditoria não encontrou motivo medido para introduzir framework, preload geral, fontes ou mudanças de layout.
- A amostra inicial identificou três falhas objetivas de acessibilidade: nome acessível do seletor de idioma incompatível com o texto visível, 20 checkboxes sem nome no artigo de Markdown e contraste insuficiente dos rótulos de aresta de Mermaid no tema escuro.
- A API PageSpeed Insights devolveu HTTP 429 por quota. Não foi possível obter dados de campo/INP; as medições repetidas abaixo são Lighthouse de laboratório, e TBT não é uma medição de INP.

## Alterações

- Canonical e metadados específicos por página e idioma; `hreflang` recíproco para PT-BR, EN, ES e `x-default` em PT-BR.
- Open Graph localizado, Twitter Card e JSON-LD `WebSite`, `WebPage` e `TechArticle`. Não foram acrescentados autores, datas ou `BreadcrumbList` sem correspondência visível.
- Sitemap explícito com 423 URLs canônicas e alternativos multilíngues, sem `lastmod` inventado; `robots.txt` agora aponta para o sitemap.
- Validador de build para canonical, `lang`, metadados sociais, JSON-LD, cobertura e alternativos do sitemap, reciprocidade `hreflang` e `robots.txt`. A regressão também é verificada por teste Node.
- Rótulos acessíveis para o seletor de idioma e para checkboxes de listas de tarefas. Os rótulos de aresta SVG de Mermaid recebem contraste adequado no tema escuro.
- `tools/check-deploy-run.ps1` reconhece tanto `workflowName` quanto `displayTitle` retornados pelo GitHub CLI, continua validando o SHA completo e dá diagnóstico quando o SHA existe mas o nome não corresponde.

## Lighthouse antes e depois

Foram usadas duas execuções por combinação de seis rotas e dois fatores de forma (24 execuções por período), em Chrome 158 e Lighthouse 13.8.0. A comparação é local, entre a renderização do commit de partida e o candidato final. Os valores das categorias são mediana e intervalo entre as 12 execuções de cada fator de forma; os tempos são medianas. Valores de laboratório podem variar entre execuções.

| Fator de forma | Período | Performance | Acessibilidade | Best Practices | SEO | FCP / LCP | CLS | TBT | Speed Index |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobile | Antes | 100 (96–100) | 100 (95–100) | 100 (100–100) | 100 (100–100) | 1.386 ms | 0,00 (máx. 0,00) | 0 ms (máx. 210) | 1.386 ms |
| Mobile | Depois | 100 (94–100) | 100 (100–100) | 100 (100–100) | 100 (100–100) | 1.386 ms | 0,00 (máx. 0,00) | 0 ms (máx. 215) | 1.386 ms |
| Desktop | Antes | 100 (100–100) | 100 (95–100) | 100 (100–100) | 100 (100–100) | 393 ms | 0,01 (máx. 0,04) | 0 ms (máx. 0) | 396 ms |
| Desktop | Depois | 100 (100–100) | 100 (100–100) | 100 (100–100) | 100 (100–100) | 390 ms | 0,01 (máx. 0,04) | 0 ms (máx. 0) | 396 ms |

O pior LCP mobile observado foi 1,989 s antes e 1,983 s depois, abaixo da meta laboratorial de 2,5 s. O pior CLS foi 0,04, abaixo de 0,1. A menor pontuação de Performance depois foi 94 em uma execução mobile isolada do artigo extenso; a segunda execução dessa rota marcou 98. A mediana foi 100. O TBT máximo é registrado como laboratório e não deve ser lido como INP.

Rotas amostradas: home PT-BR, EN e ES; artigo longo de Markdown; artigo HSC MailInspector com tabelas e Mermaid; guia de Git com exemplos de código. Os relatórios JSON repetidos ficam no diretório temporário gerenciado do teste, fora do commit.

## Testes e inspeção

- `git diff --check`: passou.
- `npm test`: 46 passaram, 0 falharam; o teste de SEO ficou ignorado nessa primeira execução por não receber `PORTAL_VALIDATION_SITE`. Executado em seguida contra o build final: 1/1 passou.
- `npm run check`: passou — 423 HTML, 12 arquivos estáticos, 76.851 referências, 0 destinos/fragmentos ausentes, 423 URLs no sitemap.
- `npm run check:baseurl`: passou com `/portal` e os mesmos totais.
- Teste de navegador: 27/27 no build normal e 27/27 com `/portal`.
- Teste com Mermaid real: 28/28; os 75 blocos em 60 páginas foram renderizados nos dois temas. O teste confirmou também a cor computada dos rótulos no tema escuro.
- O contraste calculado dos tokens de texto secundário foi de pelo menos 4,72:1 no tema claro e 5,49:1 no tema escuro, em todos os fundos avaliados.
- Capturas do artigo HSC em desktop e mobile antes/depois foram comparadas: a composição e o reflow permanecem iguais. A correção adiciona nomes acessíveis e melhora a cor SVG sem alterar o layout aprovado.

## Indexação e limites

O build valida **423 URLs candidatas tecnicamente indexáveis**, não URLs comprovadamente indexadas. Os dados de Search Console e Bing Webmaster Tools não foram consultados; verificação de propriedade, envio do sitemap após publicação e acompanhamento dos relatórios continuam manuais. A configuração preparada e os passos estão em [seo-indexacao.md](seo-indexacao.md).

O projeto entrega arquivos estáticos e não define cabeçalhos `Cache-Control` por rota. Não foram adicionados analytics, cookies, publicidade ou outro rastreamento. Auditorias automatizadas não certificam conformidade integral com WCAG; falta uma sessão manual com leitor de tela e revisão de foco com tecnologia assistiva.

## Consulta de deploy

O run 48826279011, workflow 394146522, commit `8967e1f51b42c533572a004578bd6f59e48f4cfa`, foi confirmado como sucesso por consulta somente de leitura. O nome do workflow era `pages-build-deployment` e o título `pages build and deployment`; o teste de regressão cobre essa distinção. Nenhum deploy foi executado para esta fase.

## Referências oficiais

- [Google Search: versões localizadas](https://developers.google.com/search/docs/specialty/international/localized-versions), [canonicalização](https://developers.google.com/search/docs/crawling-indexing/canonicalization), [sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) e [robots.txt](https://developers.google.com/search/docs/crawling-indexing/robots/intro).
- [Google Search: políticas de dados estruturados](https://developers.google.com/search/docs/appearance/structured-data/sd-policies) e [Article](https://developers.google.com/search/docs/appearance/structured-data/article).
- [Google Search: requisitos técnicos](https://developers.google.com/search/docs/essentials/technical) e [Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals).
- [W3C: WCAG 2.2](https://www.w3.org/TR/WCAG22/).
