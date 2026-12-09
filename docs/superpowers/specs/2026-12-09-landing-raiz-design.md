# Landing na raiz (`/`) + blog em `/blog` — Design

Data: 2026-12-09 · Site: blog Bruno Silva USA (Next.js 15 App Router, JS · Sanity · Vercel `bruno-silva-blog`)

Cópia do design aprovado. O que mudou na implementação está anotado no fim.

## Intenção e porquê
Quem chega em `/` deve **conhecer o Bruno** e **ter acesso a tudo o que ele oferece**. Hoje `/` é a lista de posts; o blog é só uma das ofertas, então a lista vai para `/blog` sem mudanças e a raiz vira uma landing da marca, aberta pela hero de vídeo controlada pelo scroll.

## Objetivos
- Em um scroll, o visitante sabe quem é o Bruno e o que ganha aqui.
- Todas as ofertas (Cursos, Consultoria, IA do Zero, Central, Blog, Newsletter) a no máximo um clique.
- Nada se perde em SEO na mudança da lista para `/blog`.

## Não-objetivos
- Redesenhar a página do blog (só muda de endereço).
- Mudar rotas de posts, pilares, Central, séries, glossário.
- Página de vendas de um produto específico.

## Antiobjetivos (falha mesmo se "funcionar")
- Home que fala só do Bruno e não do que o visitante ganha.
- Números inventados de alunos, faturamento ou seguidores.
- Vídeo pesado travando o primeiro carregamento no celular.
- Fugir do design system (cores, fontes, uma ação principal por página).

## Abordagens consideradas
1. **Landing central em `/`, blog em `/blog`** — escolhida. Apresenta o Bruno e abre todas as ofertas.
2. Blog continua sendo a home, com a hero em cima — descartada: esconde cursos e consultoria.
3. Página de links ("link in bio") — descartada: rasa para quem quer conhecer o Bruno.

Ordem das seções baseada em pesquisa de landings de criadores (chamada no topo, algo grátis antes de pedir, "formas de eu te ajudar", falar do visitante antes da bio, repetir a ação mais fácil no fim).

## A página `/`
Botão principal único (menu, hero e faixa final): **"Conheça meu trabalho"** → âncora `#ofertas`.

1. **NavBar** do DS com o CTA da página.
2. **Hero de vídeo no scroll** — 400vh com palco fixo; o vídeo avança/volta com o scroll com inércia; 3 cenas de texto (posicionamento → promessa para o visitante → 4 pilares + CTA); traços de circuito desenham com o scroll; primário + secundário ghost "Ver o blog".
3. **Ofertas** (`#ofertas`) — ServiceCards: Curso, Consultoria, IA do Zero, Central de Conteúdo; uma linha "para quem é" + link. URLs das variáveis `NEXT_PUBLIC_URL_*`; Central é interna e só aparece com materiais publicados.
4. **Comece de graça** — até 3 materiais da Central.
5. **Comece por aqui** — 3 posts + "Ver o blog" → `/blog`.
6. **Do Brasil para os EUA** — história curta em primeira pessoa + avatar.
7. **Newsletter**.
8. **CTABand** repetindo "Conheça meu trabalho".
9. **Footer**.

## Mudança de rotas (blog)
- A lista vai para `/blog` e `/blog/pagina/[n]`; redirect 308 de `/pagina/:n` → `/blog/pagina/:n`.
- Link "Blog" no menu; trilhas, canônicos, sitemap, RSS e "não encontrado" apontam para `/blog`.
- JSON-LD: o `Blog` mantém o `@id` estável `/#blog` (os posts apontam para ele) e passa a ter `url` `/blog`; `/` declara `WebSite` + `Person`.

## Restrições
- Design system Bruno Silva USA; `lang="pt-BR"`; alvos de toque 44px; sem rolagem lateral em 360px; foco volt; movimento reduzido respeitado, inclusive quando ativado com a página aberta.
- Vídeo: MP4 H.264 todo em quadros-chave (para o scrub), sem áudio, `faststart`; versão menor para celular; poster estático; com movimento reduzido mostra só o poster.
- Ofertas sem URL configurada não aparecem.

## Diferenças na implementação (aprovadas)
- Textos da landing em `content/site.js` (`site.landing`), padrão do repo para textos fixos, e não num singleton do Sanity.
- Destaques escolhidos no Studio pelo campo "Destacar na página inicial" (`homePick`) em posts e materiais, com fallback para os mais recentes. "Ler o último post" usa sempre o post mais recente.
- Vídeo da hero (9/12): close do olho cibernético que se afasta até o corpo inteiro; em cores, sem filtro preto e branco, porque o verde dos circuitos já é o volt da marca.
- Título das ofertas sem número fixo ("Por onde começar"), porque a Central pode não aparecer.
