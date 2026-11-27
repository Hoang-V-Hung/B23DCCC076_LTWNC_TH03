import type { MetadataRoute } from 'next';
import { getPublicPosts } from '@/lib/posts';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPublicPosts();
  return ['/', '/posts', ...posts.map((post) => `/posts/${post.id}`)].map((path) => ({ url: `http://localhost:3000${path}` }));
}
