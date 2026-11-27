'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';
import { db } from '@/lib/db';
import { can } from '@/lib/permissions';
import type { PostStatus } from '@/types';

export async function moderatePost(id: number, status: Exclude<PostStatus, 'pending'>) {
  const session = await auth();
  if (!can(session?.user.role, 'post:moderate')) throw new Error('Không có quyền');
  if (status !== 'approved' && status !== 'hidden') throw new Error('Trạng thái không hợp lệ');

  const post = db.posts.find((item) => item.id === id && item.status === 'pending');
  if (!post) return;

  post.status = status;
  revalidatePath('/admin');
  revalidatePath('/posts');
  revalidatePath('/');
  revalidatePath(`/posts/${id}`);
}
