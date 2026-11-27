'use client';

import { useActionState } from 'react';
import ActionNotice from '@/components/ui/ActionNotice';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import { formatDate } from '@/lib/format';
import type { Post } from '@/types';
import { submitModeration } from './actions';

type QueuePost = Pick<Post, 'id' | 'title' | 'date' | 'authorEmail'>;

export default function ModerationQueue({ posts }: { posts: QueuePost[] }) {
  const [notice, decide, pending] = useActionState(submitModeration, null);

  return (
    <>
      {posts.length > 0 ? (
        <div className="table-scroll" tabIndex={0} role="region"
          aria-label="Danh sách tin đang chờ duyệt" aria-busy={pending}>
          <table className="posts-table moderation-table">
            <caption className="sr-only">Danh sách tin đang chờ duyệt</caption>
            <thead>
              <tr>
                <th scope="col">Tiêu đề</th>
                <th scope="col">Ngày</th>
                <th scope="col">Người đăng</th>
                <th scope="col">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id}>
                  <td><strong>{post.title}</strong></td>
                  <td className="nowrap numeric">{formatDate(post.date)}</td>
                  <td>{post.authorEmail}</td>
                  <td>
                    <div className="moderation-actions">
                      <form action={decide}>
                        <input type="hidden" name="postId" value={post.id} />
                        <input type="hidden" name="status" value="approved" />
                        <Button type="submit" variant="primary" disabled={pending}>Duyệt</Button>
                      </form>
                      <form action={decide}>
                        <input type="hidden" name="postId" value={post.id} />
                        <input type="hidden" name="status" value="hidden" />
                        <Button type="submit" disabled={pending}>Ẩn</Button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <EmptyState title="Không còn tin chờ duyệt" />}
      <ActionNotice result={pending ? null : notice} />
    </>
  );
}
