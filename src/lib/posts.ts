import { db } from './db';
import type { Post } from '@/types';
import type { PostFilters } from './post-filters';

export function isPublic(post: Post): boolean {
  return post.status === 'approved' && !post.resolved;
}

export async function getPublicPosts(filters: PostFilters = {}): Promise<Post[]> {
  await new Promise((resolve) => setTimeout(resolve, 600));
  const query = filters.q?.toLocaleLowerCase('vi') ?? '';
  const { kind } = filters;
  const posts = db.posts.filter((post) =>
    isPublic(post) && post.title.toLocaleLowerCase('vi').includes(query) &&
    (!kind || post.kind === kind),
  );
  if (filters.sort === 'date-desc') {
    posts.sort((a, b) => b.date.localeCompare(a.date));
  } else if (filters.sort === 'date-asc') {
    posts.sort((a, b) => a.date.localeCompare(b.date));
  }
  return posts;
}

export async function getPublicPost(id: number): Promise<Post | undefined> {
  return db.posts.find((post) => post.id === id && isPublic(post));
}
