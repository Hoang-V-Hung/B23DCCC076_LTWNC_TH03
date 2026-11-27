import { db } from './db';
import type { PostInput } from './post-validate';
import type { Category, Kind, Place, Post, PostStatus } from '@/types';

export const POST_PAGE_SIZE = 8;
export const POST_STATUSES = ['pending', 'approved', 'hidden'] as const;

export function parseStatus(value: unknown): PostStatus | undefined {
  return POST_STATUSES.find((status) => status === value);
}

export function listMine(email: string, status?: PostStatus | '', cursor = 0, size = POST_PAGE_SIZE) {
  const posts = db.posts.filter((post) =>
    post.authorEmail === email && (!status || post.status === status),
  );
  const items = posts.slice(cursor, cursor + size);
  const end = cursor + items.length;

  return { items, nextCursor: end < posts.length ? end : null, total: posts.length };
}

// Dữ liệu đầu vào đã được kiểm tra bằng validatePost trước khi lưu.
export function submitPost(email: string, input: PostInput): Post {
  const post: Post = {
    id: db.nextPostId++,
    title: input.title.trim(),
    kind: input.kind as Kind,
    category: input.category as Category,
    place: input.place as Place,
    date: input.date,
    description: `${input.description.trim()}\nLiên hệ: ${input.contactType} ${input.contact.trim()}`,
    authorEmail: email,
    status: 'pending',
    resolved: false,
  };
  db.posts.unshift(post);
  return post;
}

export function resolvePost(email: string, id: number): 'not-found' | 'forbidden' | 'not-approved' | 'ok' {
  const post = db.posts.find((item) => item.id === id);
  if (!post) return 'not-found';
  if (post.authorEmail !== email) return 'forbidden';
  if (post.status !== 'approved') return 'not-approved';

  post.resolved = true;
  return 'ok';
}
