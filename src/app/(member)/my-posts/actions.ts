'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';
import { resolvePost, submitPost } from '@/lib/my-posts';
import { can } from '@/lib/permissions';
import { toPostInput, validatePost } from '@/lib/post-validate';
import type { PostFormState } from '@/lib/post-validate';

export async function createPostAction(_prev: PostFormState, formData: FormData): Promise<PostFormState> {
  const values = toPostInput(formData);
  const user = (await auth())?.user;
  if (!user?.email || !can(user.role, 'post:create')) {
    return { errors: {}, values, message: 'Không có quyền' };
  }

  const errors = validatePost(values);
  if (Object.keys(errors).length > 0) return { errors, values };

  submitPost(user.email, values);
  revalidatePath('/my-posts');
  return { errors: {}, values: {}, ok: true, message: 'Đã gửi tin, chờ kiểm duyệt' };
}

type ResolveResult = { ok: boolean; message: string };

export async function resolvePostAction(id: number): Promise<ResolveResult> {
  const user = (await auth())?.user;
  if (!user?.email || !can(user.role, 'post:resolve')) throw new Error('Không có quyền');

  const result = resolvePost(user.email, id);
  if (result !== 'ok') {
    return { ok: false, message: 'Tin này không thể đánh dấu đã nhận lại.' };
  }

  revalidatePath('/my-posts');
  revalidatePath('/posts');
  revalidatePath('/');
  revalidatePath(`/posts/${id}`);
  return { ok: true, message: 'Đã đánh dấu nhận lại thành công' };
}

export async function submitPostResolution(
  _previous: ResolveResult | null,
  formData: FormData,
): Promise<ResolveResult> {
  const value = formData.get('postId');
  const id = typeof value === 'string' && /^[1-9]\d*$/.test(value) ? Number(value) : NaN;
  if (!Number.isSafeInteger(id)) return { ok: false, message: 'Tin đăng không hợp lệ.' };

  return resolvePostAction(id);
}
