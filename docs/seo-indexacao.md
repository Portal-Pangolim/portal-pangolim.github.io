# SEO e indexação do Portal Pangolim

## Escopo

Esta página descreve a configuração técnica do portal em português, inglês e espanhol e os passos para acompanhar a descoberta e a indexação nos buscadores. O código da Fase 6 prepara o site para rastreamento; ele não envia alterações para produção nem comprova a inclusão de cada URL nos índices.

## Estado técnico

- O site gera **423 URLs públicas candidatas à indexação**: uma página canônica por HTML renderizado. A validação local compara a cobertura do sitemap com as páginas renderizadas.
- Cada HTML tem `lang`, título, descrição e canonical próprios. As URLs canônicas usam HTTPS e o domínio de produção.
- As páginas com tradução ligam a si mesmas e às versões correspondentes com `hreflang` recíproco. `x-default` aponta para a versão PT-BR. Páginas sem tradução não recebem alternativas inventadas.
- `sitemap.xml` contém as 423 URLs canônicas, referências `xhtml:link` para as traduções e nenhuma data `lastmod` criada artificialmente. Relatórios, testes, diretórios temporários e documentação interna não entram no sitemap.
- `robots.txt` permite o rastreamento público e aponta para `https://portal-pangolim.github.io/sitemap.xml`.
- Open Graph e Twitter Cards usam a imagem existente `images/pangolim.png` e textos localizados.
- O JSON-LD relaciona `WebSite` e `WebPage`; páginas de artigo também recebem `TechArticle`. Autores, organização editorial e datas só devem ser acrescentados quando estiverem publicados como fatos visíveis. O portal não apresenta breadcrumbs visíveis hoje, então não publica `BreadcrumbList`.

A sintaxe e a relação entre as entidades JSON-LD são verificadas no build. Isso não garante um resultado enriquecido: a documentação do Google lista os tipos e requisitos aceitos por cada recurso de busca, e a marcação ainda precisa corresponder ao conteúdo visível. `TechArticle` descreve artigos técnicos em Schema.org; a presença desse tipo não deve ser tratada como garantia de elegibilidade para um recurso de artigo do Google.

## Indexável não significa indexado

Uma página pode ser rastreável e tecnicamente elegível sem aparecer nos resultados. O Google exige, entre outros pontos, acesso sem bloqueio, resposta HTTP bem-sucedida e conteúdo indexável; mesmo assim, a indexação não é garantida. O sitemap ajuda a descobrir URLs, mas não força a indexação nem define canonical por si só.

Na auditoria inicial, o sitemap público respondeu HTTP 200 e listou 423 URLs. O `robots.txt` público também respondeu HTTP 200, permitia rastreamento e ainda não citava o sitemap. A Fase 6 corrige isso na branch. **A quantidade de URLs comprovadamente indexadas não foi consultada**: isso requer uma propriedade verificada no Google Search Console ou no Bing Webmaster Tools. Não foram usadas contas pessoais, códigos de verificação ou pedidos de indexação.

Depois da publicação autorizada, confirme no navegador:

1. `https://portal-pangolim.github.io/robots.txt` — deve conter a diretiva `Sitemap`.
2. `https://portal-pangolim.github.io/sitemap.xml` — deve responder HTTP 200 e listar as URLs canônicas.
3. Uma página PT-BR, uma EN e uma ES — devem manter canonical próprio e alternativos recíprocos.

## Google Search Console

1. Entre em [Google Search Console](https://search.google.com/search-console/) e adicione a propriedade do portal. Uma propriedade de domínio cobre as variantes do domínio; uma propriedade de prefixo cobre apenas o prefixo informado.
2. Conclua a verificação de propriedade usando um método que o responsável pelo domínio ou repositório possa aplicar. O Search Console fornece os valores necessários; este repositório não contém nem inventa códigos de verificação.
3. Abra **Sitemaps**, informe `sitemap.xml` e confira o estado de leitura e a quantidade de URLs descobertas.
4. Use **Inspeção de URL** para amostrar uma página de cada idioma e páginas que falhem nos relatórios. Compare a canonical declarada com a canonical escolhida pelo Google.
5. Consulte **Indexação de páginas** para distinguir URLs indexadas, excluídas, duplicadas e com erro. Trate as contagens como dados do Google, não como equivalentes ao total do sitemap.

Envie o sitemap uma vez após a publicação ou atualização relevante e use os relatórios para acompanhar o processamento. Para páginas específicas, faça uma solicitação de rastreamento somente quando houver uma mudança relevante e necessária; não repita solicitações em lote.

## Bing Webmaster Tools

1. Entre em [Bing Webmaster Tools](https://www.bing.com/webmasters/) e adicione `https://portal-pangolim.github.io/`.
2. Verifique a propriedade por um dos métodos exibidos para essa conta e domínio. O Bing pode oferecer importação de uma propriedade já verificada no Search Console; isso exige conceder essa associação na própria conta.
3. Abra **Sitemaps**, envie `https://portal-pangolim.github.io/sitemap.xml` e confira o processamento e a quantidade descoberta.
4. Use **Site Explorer** ou a inspeção de URL para verificar páginas PT-BR, EN e ES, bloqueios, canonical e erros de rastreamento.

## Limitações e verificações manuais

- GitHub Pages entrega arquivos estáticos. O repositório não configura cabeçalhos HTTP de cache por rota nem controla o cache mantido pela plataforma. Não foi introduzido CDN ou regra de cache externa.
- O build em `/portal` verifica se os caminhos, canonical e sitemap incorporam o prefixo de base; esse cenário é de homologação, não o endereço público atual.
- A publicação da branch não foi feita. Até a promoção autorizada, o `robots.txt` e o sitemap vistos em produção continuam sendo os do deploy atual.
- A confirmação de indexação e canonical selecionada por Google/Bing, erros dos relatórios de cobertura e tráfego de busca permanecem pendentes de acesso a propriedades verificadas.

## Referências oficiais

- [Google: versões localizadas e hreflang](https://developers.google.com/search/docs/specialty/international/localized-versions)
- [Google: canonicalização de URLs](https://developers.google.com/search/docs/crawling-indexing/canonicalization)
- [Google: criar e enviar sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Google: introdução a robots.txt](https://developers.google.com/search/docs/crawling-indexing/robots/intro)
- [Google: requisitos técnicos da Pesquisa](https://developers.google.com/search/docs/essentials/technical)
- [Google: diretrizes gerais para dados estruturados](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)
- [Google: dados estruturados de Article](https://developers.google.com/search/docs/appearance/structured-data/article)
- [Search Console: adicionar uma propriedade](https://support.google.com/webmasters/answer/34592)
- [Search Console: relatório de sitemaps](https://support.google.com/webmasters/answer/7451001)
- [Bing: adicionar e verificar um site](https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b)
- [Bing: sitemaps](https://www2.bing.com/webmasters/help/sitemaps-3b5cf6ed)
- [Google: limites de Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals)
- [W3C: WCAG 2.2](https://www.w3.org/TR/WCAG22/)
