import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@/')) {
      return nextResolve(new URL(`../${specifier.slice(2)}.js`, import.meta.url).href, context);
    }
    if (specifier.startsWith('./') && !/\.[a-z]+$/i.test(specifier)) {
      return nextResolve(`${specifier}.js`, context);
    }
    return nextResolve(specifier, context);
  },
});
const { redirectRules } = await import('../next.config.mjs');
const { navLinks } = await import('../content/site.js');
const { blogGraph } = await import('../lib/jsonld.js');

test('old list pages redirect permanently to /blog', () => {
  assert.ok(redirectRules.some((r) => r.source === '/pagina/:n' && r.destination === '/blog/pagina/:n' && r.permanent === true));
});

test('menu: Blog is the first link; Central comes before it when there are materials', () => {
  assert.deepEqual(navLinks({ materials: 0 })[0], { label: 'Blog', href: '/blog' });
  const withCentral = navLinks({ materials: 1 });
  assert.deepEqual(withCentral[0], { label: 'Central', href: '/central' });
  assert.deepEqual(withCentral[1], { label: 'Blog', href: '/blog' });
});

test('Blog JSON-LD points at /blog, WebSite stays at /', () => {
  const graph = blogGraph({ name: 'x', description: 'y' })['@graph'];
  const blog = graph.find((g) => g['@type'] === 'Blog');
  const siteNode = graph.find((g) => g['@type'] === 'WebSite');
  assert.match(blog.url, /\/blog$/);
  // Posts point at the Blog by this stable @id (app/posts/[slug]/page.jsx): it must not move with the URL.
  assert.match(blog['@id'], /\/#blog$/);
  assert.match(siteNode.url, /\/$/);
});
