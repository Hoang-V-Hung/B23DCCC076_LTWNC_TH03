'use client';

import { useActionState } from 'react';
import Link from 'next/link';
import { submitPostResolution } from '@/app/(member)/my-posts/actions';
import { formatDate } from '@/lib/format';
import type { Post } from '@/types';
import ActionNotice from './ui/ActionNotice';
import { StatusBadge } from './ui/Badge';
import Button from './ui/Button';

type ListedPost = Pick<Post, 'id' | 'title' | 'date' | 'status' | 'resolved'> & {
  isPublic: boolean;
};

export default function MyPostsTable({ posts, mayResolve }: {
  posts: ListedPost[];
  mayResolve: boolean;
}) {
  const [result, submit, pending] = useActionState(submitPostResolution, null);

  return (
    <>
      <div className="table-scroll" tabIndex={0} role="region" aria-label="Các tin đã đăng" aria-busy={pending}>
        <table className="posts-table my-posts-table">
          <caption className="sr-only">Các tin đã đăng</caption>
          <thead>
            <tr>
              <th scope="col">Tiêu đề</th>
              <th scope="col">Ngày</th>
              <th scope="col">Trạng thái</th>
              {mayResolve && <th scope="col">Thao tác</th>}
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td>
                  {post.isPublic
                    ? <Link className="post-title" href={`/posts/${post.id}`}>{post.title}</Link>
                    : <strong>{post.title}</strong>}
                </td>
                <td className="nowrap numeric">{formatDate(post.date)}</td>
                <td><StatusBadge status={post.resolved ? 'resolved' : post.status} /></td>
                {mayResolve && (
                  <td>
                    {post.isPublic && (
                      <form action={submit}>
                        <input type="hidden" name="postId" value={post.id} />
                        <Button type="submit" disabled={pending}>Đánh dấu đã nhận lại</Button>
                      </form>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ActionNotice result={pending ? null : result} />
    </>
  );
}
