# Landing na raiz + blog em /blog — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `/` vira a landing da marca (hero de vídeo no scroll → ofertas → grátis da Central → posts escolhidos → história → newsletter → CTA) e a lista de posts muda, sem mudar o visual, para `/blog`.

**Architecture:** A lista atual (`app/page.jsx`, `app/pagina/[n]`) passa para `app/blog/` com `base="/blog"`; todo link que hoje aponta para a lista em `/` passa a `/blog`. A landing é um server component em `app/page.jsx` com textos em `content/site.js` (`site.landing`), destaques vindos de `lib/sanity.js` (`getHomePicks`) e um único client component, `components/ScrollVideoHero.jsx`, cuja matemática vive em `lib/scrub.js` (testável). Seções reaproveitam BlogCard, NewsletterSignup e as classes do DS.

**Tech Stack:** Next 15 App Router (JS), React 19, DS bundle (`styles/ds.css`, `public/ds.js` — não editar), `styles/page.css`, Sanity (GROQ via HTTP), `node --test` offline, ffmpeg (só para gerar o vídeo).

**Spec:** `docs/superpowers/specs/2026-12-09-landing-raiz-design.md` (cópia do doc aprovado no projeto). Protótipo da hero: https://claude.ai/artifact/BjTXEAcKcn1tM1zbwmCFW9

**Desvio do spec (aprovar na revisão):** textos da landing ficam em `content/site.js` (padrão do repo para "textos fixos"), não num singleton do Sanity. Escolha à mão dos destaques fica no Studio via um campo booleano `homePick` em `post` e `material`, com fallback para os 3 mais recentes.

## Global Constraints
- Botão principal único da landing: **"Conheça meu trabalho"** → `/#ofertas` (NavBar da landing, hero, CTABand). Secundário da hero: "Ver o blog" → `/blog`.
- Ofertas, nesta ordem: Cursos (`URL_CURSO`), Consultoria (`URL_CONSULTORIA`), IA do Zero (`URL_IA_DO_ZERO`), Central de Conteúdo (`/central`). Oferta com href `null` não renderiza; Central só aparece se `counts.materials > 0`.
- Rotas preservadas: `/posts/*`, `/pilar/*`, `/central/*`, `/series/*`, `/glossario/*`, institucionais, `/rss.xml`, `/og/*`.
- Rotas novas: `/blog`, `/blog/pagina/[n]` (`/blog/pagina/1` → 308 `/blog`). Redirect 308 `/pagina/:n` → `/blog/pagina/:n` em `next.config.mjs`.
- Vídeo: `public/video/hero.mp4` (1920 px, todo quadro-chave `-g 1`, sem áudio, `+faststart`, ≤ 5 MB), `public/video/hero-sm.mp4` (960 px, mesmos flags, ≤ 2 MB), `public/video/hero-poster.webp` (1º quadro, ≤ 150 KB). Tratamento: `grayscale(1) contrast(1.12) brightness(.62)` + fades para `void`.
- Movimento reduzido: sem vídeo, só o poster; cenas visíveis empilhadas, sem scrub.
- Não editar `styles/tokens.css`, `styles/ds.css`, `public/ds.js`; CSS novo só em `styles/page.css`, prefixo `land-`.
- pt-BR; títulos MAIÚSCULOS; alvos ≥ 44 px; sem rolagem lateral em 360 px; foco volt; nenhum número inventado.
- Commits com `-c user.name="Bruno Silva" -c user.email="$(git log -1 --format=%ae)"`.

## Review Focus
- **Link antigo `/pagina/3`** (Google, favoritos) → 308 para `/blog/pagina/3` (Task 1 testa a regra de redirect).
- **Sem Sanity / sem `homePick`** → landing mostra os 3 mais recentes de posts e materiais de amostra, nunca seção vazia (Task 3).
- **Menos de 3 itens** (0 materiais publicados) → seção "Comece de graça" some inteira, sem título órfão (Task 3 testa `getHomePicks` com 0; Task 4 renderiza condicional).
- **Scroll rápido / voltar ao topo** → tempo do vídeo e opacidade das cenas presos a [0, duração] e [0, 1] (Task 2 testa limites de `lib/scrub.js`).
- **Celular estreito (360 px)** → vídeo pequeno carregado, texto não sobrepõe o rosto, CTA no primeiro scroll (Task 5 verificação no navegador).

---

### Task 1: Mover a lista de posts para /blog

**Files:**
- Create: `app/blog/page.jsx`, `app/blog/pagina/[n]/page.jsx`, `tests/blog-route.test.mjs`
- Delete: `app/pagina/[n]/page.jsx`
- Modify: `next.config.mjs` (redirects), `components/PillarTabs.jsx:12` ("Todos" → `/blog`), `components/PostList.jsx` (PillarTabs `current` usa `base || '/blog'`), `components/Pagination.jsx:1` (`base || '/blog'`), `app/not-found.jsx:12` (`/blog`), `lib/jsonld.js:26` (Blog `url` → `/blog`, `@id` → `/blog#blog`), `app/rss.xml/route.js:35` (`/blog`), `app/sitemap.js` (adicionar `/blog` priority 0.9; `/` fica priority 1), breadcrumbs `{ name: 'Blog', path: '/' }` → `'/blog'` em `app/posts/[slug]`, `app/pilar/[pilar]`, `app/central/page.jsx`, `app/central/[slug]`, `app/series/page.jsx`, `app/series/[slug]`, `app/glossario/page.jsx`, `app/glossario/[slug]`, `content/site.js` (`nav.links` começa com `{ label: 'Blog', href: '/blog' }`; `nav.logoAlt: 'Bruno Silva USA — início'`)

**Interfaces:**
- Produces: `export const redirectRules` em `next.config.mjs` (array usado por `redirects()`), `PostList` chamado com `base="/blog" current="/blog"`.

- [ ] **Step 1: Teste que falha** — `tests/blog-route.test.mjs`:
  - `redirectRules` contém `{ source: '/pagina/:n', destination: '/blog/pagina/:n', permanent: true }`.
  - `navLinks({ materials: 0 })[0]` é `{ label: 'Blog', href: '/blog' }`; com `materials: 1`, Central vem primeiro e Blog em seguida.
  - `blogGraph({ name: 'x', description: 'y' })['@graph']` tem um item `@type: 'Blog'` com `url` terminando em `/blog`.
- [ ] **Step 2:** `npm test` → FAIL (`redirectRules` indefinido).
- [ ] **Step 3:** Implementar: copiar `app/page.jsx` para `app/blog/page.jsx` (metadata `alternates.canonical: '/blog'`), `app/pagina/[n]` para `app/blog/pagina/[n]` (canonical `/blog/pagina/${n}`, página 1 → `permanentRedirect('/blog')`), apagar o antigo, aplicar as modificações da lista acima. Atualizar o teste existente que fixa a ordem de `navLinks` em `tests/central.test.mjs`.
- [ ] **Step 4:** `npm run check` → PASS. `rg "path: '/'" app` → nenhum breadcrumb com `/`.
- [ ] **Step 5:** Regressão: `npm run build && npm start`; HTML de `/blog` vs HTML anterior de `/` difere só em canônico, hrefs "Todos"/paginação/JSON-LD e o novo link "Blog" do menu.
- [ ] **Step 6:** Commit `feat: lista de posts em /blog com redirect de /pagina`.

### Task 2: Matemática da hero (`lib/scrub.js`)

**Files:** Create `lib/scrub.js`, `tests/scrub.test.mjs`

**Interfaces:**
- Produces:
  - `scrollProgress(top: number, trackHeight: number, viewport: number) -> number` em [0,1] (`-top / (trackHeight - viewport)`, 0 se o divisor ≤ 0).
  - `follow(current: number, target: number, k = 0.085) -> number` (inércia; encaixa em `target` quando `|Δ| < 0.0004`).
  - `videoTime(p: number, duration: number) -> number` = `clamp(p,0,1) * max(0, duration - 0.05)`.
  - `sceneOpacity(p: number, start: number, end: number, fade = 0.07) -> number` em [0,1]; cena com `start === 0` fica 1 antes de `fade`; cena com `end > 1` fica 1 no fim.

- [ ] **Step 1: Testes** — `scrollProgress(0,4000,1000)===0`, `(-3000,4000,1000)===1`, `(-9999,…)===1`, `(100,…)===0`, `(0,800,1000)===0`; `videoTime(1,6.04)≈5.99`, `videoTime(-1,6)===0`, `videoTime(.5,NaN)===0`; `sceneOpacity(0,0,.3)===1`, `(.5,0,.3)===0`, `(.5,.36,.64)===1`, `(1,.7,1.01)===1`, `(.35,.36,.64)===0`; `follow(0,1)≈0.085`, `follow(.9999,1)===1`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar as quatro funções puras.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: funções de scroll da hero de vídeo`.

### Task 3: Destaques e textos da landing

**Files:**
- Modify: `lib/sanity.js` (nova `getHomePicks`), `content/site.js` (novo `site.landing`, exportar `URL_CURSO`), `studio/schemaTypes/post.js`, `studio/schemaTypes/material.js` (campo `homePick`), `content/sample-posts.js`, `content/sample-materials.js` (nada — fallback cobre)
- Test: `tests/landing.test.mjs`

**Interfaces:**
- Produces:
  - `getHomePicks() -> Promise<{ posts: Card[], materials: MaterialCard[] }>`: até 3 de cada; primeiro os com `homePick == true` (mais novos primeiro), completa com os mais recentes sem repetir. Mesmo formato de `getPosts().posts` e `getMaterials()`.
  - `landingOffers(counts) -> { title, text, href, external }[]`: as 4 ofertas filtradas (href nulo sai; Central só com `counts.materials > 0`).
  - `site.landing = { cta: { label: 'Conheça meu trabalho', href: '/#ofertas' }, secondary: { label: 'Ver o blog', href: '/blog' }, scenes: [3 cenas], offers: { kicker, title, items }, free: { kicker, title, more: { label: 'Ver a Central', href: '/central' } }, start: { kicker, title, more: { label: 'Ver o blog', href: '/blog' } }, story: { kicker, title, paragraphs: [3-4 frases em 1ª pessoa], badge: '/img/avatar.webp' }, band: { title, text } }`. Cena 1: kicker = posicionamento verbatim, título "BRUNO SILVA" + tag USA, lead. Cena 2: promessa para o visitante. Cena 3: 4 pilares + CTA. Sem números.
  - Campo Studio: `defineField({ name: 'homePick', title: 'Destacar na página inicial', type: 'boolean', initialValue: false })`.

- [ ] **Step 1: Testes** (padrão `withDataset` de `tests/central.test.mjs`):
  - Sem Sanity: `getHomePicks()` devolve 3 posts e 3 materiais (ou todos se houver menos), em ordem de data.
  - Dataset com 4 posts, o mais antigo com `homePick: true` → ele vem primeiro, seguido dos 2 mais novos; nenhum repetido; post agendado (`publishedAt` futuro) nunca aparece.
  - Dataset com 0 materiais → `materials: []`.
  - `landingOffers({ materials: 0 })` tem 3 itens sem Central; com `materials: 2` tem 4, Central por último com `href: '/central'`.
  - `site.landing.cta.label === 'Conheça meu trabalho'`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implementar `getHomePicks` com uma query (`{ "posts": *[${LIVE}] | order(homePick desc, publishedAt desc)[0...3] ${CARD}, "materials": *[${MATERIAL_LIVE}] | order(homePick desc, publishedAt desc)[0...3] ${MATERIAL_CARD} }`) e o mesmo ordenamento nas amostras; `landingOffers` e `site.landing` em `content/site.js`; campo nos dois schemas.
- [ ] **Step 4:** `npm run check` → PASS; `npm --prefix studio run build` → PASS.
- [ ] **Step 5:** Commit `feat: destaques e textos da página inicial`.

### Task 4: Página `/`

**Files:**
- Create: `app/page.jsx` (substitui), `components/ScrollVideoHero.jsx` (`'use client'`), `components/Landing.jsx` (seções server), `public/video/hero.mp4`, `public/video/hero-sm.mp4`, `public/video/hero-poster.webp`
- Modify: `components/Shell.jsx` (prop opcional `cta` que substitui `site.nav.cta`), `styles/page.css` (bloco `/* Landing */`, classes `land-*`)

**Interfaces:**
- Consumes: `scrollProgress`, `follow`, `videoTime`, `sceneOpacity` (Task 2); `getHomePicks`, `landingOffers`, `site.landing` (Task 3); `getContentCounts`, `BlogCard`/`BlogGrid`, `NewsletterSignup`, `SectionHeader`.
- Produces: `<ScrollVideoHero scenes cta secondary />`; `Shell({ current, cta, children })`.

- [ ] **Step 1: Gerar vídeos** a partir do original widescreen (`Single-six-second-silent-widescreen-edit.mp4`):
  ```bash
  ffmpeg -i ORIG.mp4 -an -c:v libx264 -preset slow -crf 23 -g 1 -keyint_min 1 -pix_fmt yuv420p -movflags +faststart public/video/hero.mp4
  ffmpeg -i ORIG.mp4 -an -vf scale=960:-2 -c:v libx264 -preset slow -crf 25 -g 1 -keyint_min 1 -pix_fmt yuv420p -movflags +faststart public/video/hero-sm.mp4
  ffmpeg -i ORIG.mp4 -frames:v 1 -vf scale=1280:-2 -q:v 70 public/video/hero-poster.webp
  ```
  Conferir tamanhos dentro dos limites (Global Constraints); se `hero.mp4` passar de 5 MB, subir `-crf` de 1 em 1.
- [ ] **Step 2: `ScrollVideoHero`** — trilho `section.land-hero` 400vh, palco sticky 100svh; `<video muted playsInline preload="auto" poster>` com `<source media="(max-width: 640px)" src="/video/hero-sm.mp4">` + `hero.mp4` (escolha por `matchMedia` no mount, pois `media` em `<source>` não é universal); um loop `requestAnimationFrame` aplica `follow` → `videoTime` → `currentTime` (só se `|Δ| > 0.008`), `sceneOpacity` por cena, escala `1.06 - p*0.06`, traços SVG `stroke-dashoffset`, pontos de progresso; para o loop com `IntersectionObserver` fora da tela; prime `play().then(pause)` para iOS. `prefers-reduced-motion`: sem vídeo, poster + cenas em fluxo normal. Cena 1 é `h1`; cenas 2–3 são `h2`. Markup e estilos seguem o protótipo publicado.
- [ ] **Step 3: `Landing`** — seções na ordem: `#ofertas` (SectionHeader + `bs-grid` de ServiceCards com `landingOffers`, link externo com `rel="noopener"`), "Comece de graça" (só se `materials.length`; cartões da Central como em `/central`), "Comece por aqui" (`BlogGrid` 3 posts, sem destaque), história (badge + parágrafos), `NewsletterSignup`, CTABand com `site.landing.cta`.
- [ ] **Step 4: `app/page.jsx`** — `revalidate = 60`; metadata `title: 'Bruno Silva USA'`, canonical `/`; JSON-LD `WebSite` + `Person` (via `lib/jsonld.js`, nova `homeGraph()`); `Shell current="/" cta={site.landing.cta}`.
- [ ] **Step 5: Verificar** — `npm run check` → PASS; `npm run build` → PASS; `npm start` e abrir `/`: rolar para baixo e para cima (vídeo acompanha nos dois sentidos), `/#ofertas` pelo menu, 360/390/800/1280 px sem rolagem lateral, Tab percorre CTA e cartões com foco volt, emulação `prefers-reduced-motion` mostra poster.
- [ ] **Step 6:** Commit `feat: página inicial com hero de vídeo no scroll`.

### Task 5: Fechamento

**Files:** Modify `docs/architecture.md` (tabela de rotas), `PRODUCT.md` (rotas), `docs/quality.md` (trava de regressão: comparar `/blog` no lugar do antigo início e adicionar `/`).

- [ ] **Step 1:** Atualizar os três docs.
- [ ] **Step 2:** Harness Playwright externo (como em `docs/quality.md`) em 360/390/800/1280 px para `/`, `/blog`, um post e um pilar: sem rolagem lateral; post e pilar idênticos ao baseline exceto o breadcrumb `/blog` e o link "Blog" no menu.
- [ ] **Step 3:** `npm run check && npm run build` → PASS.
- [ ] **Step 4:** Commit `docs: rotas da landing e do blog`.
