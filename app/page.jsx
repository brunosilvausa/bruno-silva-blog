import { site, landingOffers } from '@/content/site';
import { getContentCounts, getHomePicks } from '@/lib/sanity';
import { homeGraph, jsonLd } from '@/lib/jsonld';
import Shell from '@/components/Shell';
import ScrollVideoHero from '@/components/ScrollVideoHero';
import NewsletterSignup from '@/components/NewsletterSignup';
import { Offers, Free, StartHere, Story, Band } from '@/components/Landing';

export const revalidate = 60;

const { meta } = site.landing;

export const metadata = {
  title: meta.title,
  description: meta.description,
  alternates: { canonical: '/' },
  openGraph: { type: 'website', locale: 'pt_BR', siteName: 'Bruno Silva USA', title: meta.title, description: meta.description, images: [{ url: '/og', width: 1200, height: 630, alt: meta.title }] },
  twitter: { card: 'summary_large_image', title: meta.title, description: meta.description, images: ['/og'] },
};

/** The home page: who Bruno is (video hero), then every way in — offers, free materials, posts, story, newsletter. */
export default async function Home() {
  const l = site.landing;
  const [{ posts, materials, latest }, counts] = await Promise.all([
    getHomePicks().catch(() => ({ posts: [], materials: [], latest: null })),
    getContentCounts().catch(() => ({ materials: 0 })),
  ]);
  return (
    <Shell current="/" cta={l.cta}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(homeGraph({ name: 'Bruno Silva USA', description: meta.description })) }} />
      <ScrollVideoHero scenes={l.scenes} cta={l.cta} secondary={l.secondary} />
      <Offers data={l.offers} offers={landingOffers(counts)} />
      <Free data={l.free} materials={materials} />
      <StartHere data={l.start} posts={posts} />
      <Story data={l.story} />
      <NewsletterSignup data={site.newsletter} latestHref={latest ? `/posts/${latest}` : null} formId="email-home" />
      <Band data={l.band} cta={l.cta} />
    </Shell>
  );
}
