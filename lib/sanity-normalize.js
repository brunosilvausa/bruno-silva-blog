import { portableTextToPlain, readingMinutes } from './format';

// Sanity project settings and the normalising of documents: Sanity results and sample content end up in the
// same shapes here, so lib/sanity.js only has to query.

/** { projectId, dataset } from the environment, or null when Sanity is not set up. */
export function sanityConfig() {
  const projectId = (process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || '').trim();
  const dataset = (process.env.NEXT_PUBLIC_SANITY_DATASET || 'production').trim();
  if (!projectId) return null;
  if (!/^[a-z0-9-]+$/.test(projectId) || !/^[a-z0-9_-]+$/.test(dataset)) {
    throw new Error('NEXT_PUBLIC_SANITY_PROJECT_ID or NEXT_PUBLIC_SANITY_DATASET has an unexpected format');
  }
  return { projectId, dataset };
}


export function card(doc) {
  return {
    id: doc._id,
    title: doc.title || 'Sem título',
    slug: doc.slug,
    pillar: doc.pillar,
    excerpt: doc.excerpt || '',
    publishedAt: doc.publishedAt,
    cover: doc.cover?.url ? { url: doc.cover.url, alt: doc.cover.alt || '' } : null,
    minutes: readingMinutes(portableTextToPlain(doc.body)),
  };
}

export function full(doc) {
  return {
    ...card(doc),
    lead: doc.lead || doc.excerpt || '',
    description: doc.seoDescription || doc.excerpt || doc.lead || '',
    seoTitle: (doc.seoTitle || '').trim() || doc.title || 'Sem título',
    ogImage: doc.ogImage?.url ? { url: doc.ogImage.url, alt: doc.ogImage.alt || '' } : null,
    updatedAt: doc._updatedAt || doc.publishedAt,
    cover: doc.cover?.url ? { url: doc.cover.url, alt: doc.cover.alt || '', caption: doc.cover.caption || '' } : null,
    body: doc.body || [],
    author: doc.author || null,
    series: seriesOf(doc),
  };
}

// The series block of a post: index is 1-based among the series' published parts; null when the post is in no series.
function seriesOf(doc) {
  const s = doc.series;
  const parts = (s?.parts || []).filter((p) => p?.slug);
  const at = parts.findIndex((p) => p._id === doc._id || p.slug === doc.slug);
  if (!s?.slug || at < 0) return null;
  return { title: s.title || 'Sem título', slug: s.slug, index: at + 1, total: parts.length, parts: parts.map((p) => ({ title: p.title || 'Sem título', slug: p.slug })) };
}

// Sanity image ref ("image-<id>-<w>x<h>-<ext>") -> CDN url cropped to the 4:5 reel format; null when it is not a valid ref.
function materialCoverUrl(ref, fpX, fpY) {
  const cfg = sanityConfig();
  const m = /^image-([A-Za-z0-9]+)-(\d+x\d+)-([a-z0-9]+)$/.exec(typeof ref === 'string' ? ref : '');
  if (!cfg || !m) return null;
  const ok = (n) => typeof n === 'number' && n >= 0 && n <= 1;
  const focal = ok(fpX) && ok(fpY) ? `&crop=focalpoint&fp-x=${fpX}&fp-y=${fpY}` : '';
  return `https://cdn.sanity.io/images/${cfg.projectId}/${cfg.dataset}/${m[1]}-${m[2]}.${m[3]}?w=900&h=1125&fit=crop&auto=format${focal}`;
}

function materialCover(doc) {
  const c = doc.cover;
  const url = c?.url || materialCoverUrl(c?.ref, c?.fpX, c?.fpY);
  if (!url) return null;
  const ok = (n) => typeof n === 'number' && n >= 0 && n <= 1;
  const hot = ok(c.fpX) && ok(c.fpY);
  return { url, alt: c.alt || '', fpX: hot ? c.fpX : null, fpY: hot ? c.fpY : null };
}

export function materialCard(doc) {
  return {
    id: doc._id,
    title: doc.title || 'Sem título',
    slug: doc.slug,
    kind: doc.kind,
    summary: doc.summary || '',
    minutes: typeof doc.minutes === 'number' ? doc.minutes : null,
    publishedAt: doc.publishedAt,
    videoUrl: doc.videoUrl || null,
    videoDate: doc.videoDate || null,
    cover: materialCover(doc),
  };
}

export function term(doc) {
  return {
    id: doc._id,
    term: doc.term || '',
    slug: doc.slug,
    fullName: doc.fullName || '',
    short: doc.short || '',
    aliases: Array.isArray(doc.aliases) ? doc.aliases.filter(Boolean) : [],
  };
}

export function seriesCard(doc, count) {
  return {
    id: doc._id,
    title: doc.title || 'Sem título',
    slug: doc.slug,
    description: doc.description || '',
    cover: doc.cover?.url ? { url: doc.cover.url, alt: doc.cover.alt || '' } : null,
    count,
  };
}
