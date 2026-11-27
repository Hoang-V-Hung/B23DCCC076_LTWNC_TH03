'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';
import { db } from '@/lib/db';
import { can } from '@/lib/permissions';
import type { PostStatus } from '@/types';

type ModerationStatus = Exclude<PostStatus, 'pending'>;
export type ModerationResult = { ok: boolean; message: string };

export async function moderatePost(id: number, status: ModerationStatus): Promise<ModerationResult> {
  const session = await auth();
  if (!can(session?.user.role, 'post:moderate')) throw new Error('Không có quyền');
  if (status !== 'approved' && status !== 'hidden') throw new Error('Trạng thái không hợp lệ');

  const post = db.posts.find((item) => item.id === id && item.status === 'pending');
  if (!post) return { ok: false, message: 'Tin này không còn chờ duyệt.' };

  post.status = status;
  revalidatePath('/admin');
  revalidatePath('/posts');
  revalidatePath('/');
  revalidatePath(`/posts/${id}`);
  return { ok: true, message: status === 'approved' ? 'Đã duyệt tin thành công' : 'Đã ẩn tin thành công' };
}

export async function submitModeration(
  _previous: ModerationResult | null,
  formData: FormData,
): Promise<ModerationResult> {
  const rawId = formData.get('postId');
  const status = formData.get('status');
  const id = typeof rawId === 'string' && /^[1-9]\d*$/.test(rawId) ? Number(rawId) : NaN;

  if (!Number.isSafeInteger(id) || (status !== 'approved' && status !== 'hidden')) {
    return { ok: false, message: 'Thao tác kiểm duyệt không hợp lệ.' };
  }
  return moderatePost(id, status);
}
