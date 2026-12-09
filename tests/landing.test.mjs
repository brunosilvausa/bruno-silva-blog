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
const { getMaterials, getMaterial, getMaterialRedirect, getContentCounts, getPosts, getFeedPosts, getRedirect } = await import('../lib/sanity.js');
const { getHomePicks } = await import('../lib/sanity.js');
const { landingOffers, site } = await import('../content/site.js');
const { parse, evaluate } = await import('../studio/node_modules/groq-js/dist/index.js');

async function withDataset(dataset, fn) {
  const env = { project: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID, dataset: process.env.NEXT_PUBLIC_SANITY_DATASET };
  const originalFetch = globalThis.fetch;
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = 'test-project';
  process.env.NEXT_PUBLIC_SANITY_DATASET = 'production';
  globalThis.fetch = async (url) => {
    const params = Object.fromEntries([...url.searchParams].filter(([key]) => key.startsWith('$')).map(([key, value]) => [key.slice(1), JSON.parse(value)]));
    const value = await evaluate(parse(url.searchParams.get('query')), { dataset, params });
    return { ok: true, json: async () => ({ result: await value.get() }) };
  };
  try {
    return await fn();
  } finally {
    globalThis.fetch = originalFetch;
    for (const [key, value] of [['NEXT_PUBLIC_SANITY_PROJECT_ID', env.project], ['NEXT_PUBLIC_SANITY_DATASET', env.dataset]]) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
}

const post = (id, publishedAt, extra = {}) => ({ _id: id, _type: 'post', title: id, slug: { current: id }, pillar: 'tecnologia', publishedAt, body: [], ...extra });
const material = (id, publishedAt, extra = {}) => ({ _id: id, _type: 'material', title: id, slug: { current: id }, kind: 'prompt', publishedAt, ...extra });

test('home picks without Sanity: the newest sample posts and materials, three each at most', async () => {
  const { posts, materials, latest } = await getHomePicks();
  assert.equal(posts.length, 3);
  assert.equal(latest, posts[0].slug);
  assert.ok(materials.length > 0 && materials.length <= 3);
  const dates = posts.map((p) => p.publishedAt);
  assert.deepEqual(dates, [...dates].sort().reverse());
});

test('home picks: chosen posts first, then the newest, no repeats, no scheduled posts', async () => {
  const dataset = [
    post('old-pick', '2020-01-01T00:00:00Z', { homePick: true }),
    post('new1', '2024-01-03T00:00:00Z'),
    post('new2', '2024-01-02T00:00:00Z'),
    post('new3', '2024-01-01T00:00:00Z'),
    post('future', '2999-01-01T00:00:00Z', { homePick: true }),
    material('m1', '2024-01-01T00:00:00Z'),
  ];
  const { posts, materials } = await withDataset(dataset, () => getHomePicks());
  assert.deepEqual(posts.map((p) => p.slug), ['old-pick', 'new1', 'new2']);
  assert.equal((await withDataset(dataset, () => getHomePicks())).latest, 'new1');
  assert.deepEqual(materials.map((m) => m.slug), ['m1']);
});

test('home picks: no materials published gives an empty list', async () => {
  const { materials } = await withDataset([post('p', '2024-01-01T00:00:00Z')], () => getHomePicks());
  assert.deepEqual(materials, []);
});

test('landing offers: Central only when there are materials, always last', () => {
  const without = landingOffers({ materials: 0 });
  assert.equal(without.length, 3);
  assert.ok(!without.some((o) => o.href === '/central'));
  const withCentral = landingOffers({ materials: 2 });
  assert.equal(withCentral.length, 4);
  assert.equal(withCentral.at(-1).href, '/central');
  assert.equal(withCentral.at(-1).external, false);
  assert.ok(withCentral.slice(0, 3).every((o) => o.external && o.href.startsWith('https://')));
});

test('landing main call to action', () => {
  assert.deepEqual(site.landing.cta, { label: 'Conheça meu trabalho', href: '/#ofertas' });
  assert.equal(site.landing.scenes.length, 3);
});

test('offers title has no fixed count (the Central can be hidden)', () => {
  const { before, em, after } = site.landing.offers.title;
  assert.doesNotMatch(`${before}${em}${after}`, /\d/);
});
