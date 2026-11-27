import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import PageHeading from '@/components/ui/PageHeading';
import { STATUS_LABELS } from '@/components/ui/Badge';
import { db } from '@/lib/db';
import { formatDate } from '@/lib/format';
import { can } from '@/lib/permissions';
import { isPublic } from '@/lib/posts';
import { moderatePost } from './actions';

export const metadata: Metadata = {
  title: 'Kiểm duyệt tin đăng',
  robots: { index: false },
};

export default async function AdminPage() {
  const session = await auth();
  if (!can(session?.user.role, 'post:moderate')) redirect('/forbidden');

  const pending = db.posts.filter((post) => post.status === 'pending');
  const publicCount = db.posts.filter(isPublic).length;
  const hiddenCount = db.posts.filter((post) => post.status === 'hidden').length;

  return (
    <>
      <PageHeading title="Kiểm duyệt tin đăng" />
      <section className="listing-panel" aria-label="Tin chờ duyệt">
        <p className="moderation-summary">
          <span>{STATUS_LABELS.pending.label}: <strong>{pending.length}</strong></span>
          <span aria-hidden="true"> | </span>
          <span>{STATUS_LABELS.approved.label}: <strong>{publicCount}</strong></span>
          <span aria-hidden="true"> | </span>
          <span>{STATUS_LABELS.hidden.label}: <strong>{hiddenCount}</strong></span>
        </p>
        {pending.length > 0 ? (
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Danh sách tin đang chờ duyệt">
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
                {pending.map((post) => (
                  <tr key={post.id}>
                    <td><strong>{post.title}</strong></td>
                    <td className="nowrap numeric">{formatDate(post.date)}</td>
                    <td>{post.authorEmail}</td>
                    <td>
                      <div className="moderation-actions">
                        <form action={moderatePost.bind(null, post.id, 'approved')}>
                          <Button type="submit" variant="primary">Duyệt</Button>
                        </form>
                        <form action={moderatePost.bind(null, post.id, 'hidden')}>
                          <Button type="submit">Ẩn</Button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <EmptyState title="Không còn tin chờ duyệt" />}
      </section>
    </>
  );
}
