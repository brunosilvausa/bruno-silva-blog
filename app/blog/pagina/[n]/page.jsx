import { FEED_TYPES } from '@/lib/feed';
import { permanentRedirect } from 'next/navigation';
import { site } from '@/content/site';
import PostList, { parsePage } from '@/components/PostList';

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { n } = await params;
  return { title: `Página ${n} | ${site.meta.title}`, alternates: { canonical: `/blog/pagina/${n}`, types: FEED_TYPES } };
}

export default async function BlogListPage({ params }) {
  const { n } = await params;
  const page = parsePage(n);
  if (page === 1) permanentRedirect('/blog');
  return <PostList page={page} header={site.home} current="/blog" base="/blog" />;
}
