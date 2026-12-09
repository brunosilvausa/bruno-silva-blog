# O que o blog entrega

O Bruno Silva USA publica conteúdo em português sobre tecnologia, empreendedorismo, inovação e impacto global. O site atende leitores dos artigos e espectadores que chegam pelos vídeos à Central de Conteúdo. Esta descrição vem do README, das rotas e dos textos existentes, verificados em 2026-11-17; não é uma pesquisa de audiência.

## Fluxos existentes

- Conhecer o Bruno e chegar a cada oferta (curso, consultoria, IA do Zero, Central) pela página inicial `/`, aberta por uma hero de vídeo no scroll.
- Descobrir posts pela lista em `/blog` (antes em `/`; `/pagina/n` redireciona para `/blog/pagina/n`), paginação e pilares; ler artigo, compartilhar e continuar por relacionados/séries.
- Consultar termos no glossário e suas ligações nos artigos.
- Abrir material da Central por link do vídeo, copiar prompts e usar checklists locais.
- Inscrever-se na newsletter quando um provedor estiver configurado; no modo `none`, exibir confirmação de demonstração sem guardar/enviar e-mail.
- Editar conteúdo no Sanity Studio; publicação e slugs antigos determinam visibilidade e redirecionamentos.

## Contratos

Conteúdo com data futura não aparece antes da publicação. Sem ID Sanity, o site usa amostras identificadas. Tipos e campos Portable Text precisam manter renderização no site e no RSS. SEO, RSS, sitemap e links antigos fazem parte do produto. Mudanças precisam preservar foco, teclado, rótulos e preferência por reduzir movimento.

O setup de ferramentas não acrescenta funcionalidades editoriais nem autoriza publicação. Preservar JavaScript, Next 15, Sanity e design system. Não adotar banco, autenticação, kit de UI ou monitoramento sem uma necessidade própria.

## Aceite e fontes

Reaproveitar os testes em `tests/`, os checks em [qualidade](docs/quality.md) e os fluxos locais em [setup](docs/setup.md). Revalidar este documento quando rotas, público pretendido, regras editoriais, serviços ou contratos mudarem. O README continua sendo a referência para escrever e publicar conteúdo.
