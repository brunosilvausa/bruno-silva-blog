import { site } from '@/content/site';
import PostList from '@/components/PostList';
import { blogGraph, jsonLd } from '@/lib/jsonld';
import { FEED_TYPES } from '@/lib/feed';

export const revalidate = 60;

export const metadata = { alternates: { canonical: '/blog', types: FEED_TYPES } };

export default function BlogPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(blogGraph({ name: site.meta.title, description: site.meta.description })) }} />
      <PostList page={1} header={site.home} current="/blog" base="/blog" />
    </>
  );
}
