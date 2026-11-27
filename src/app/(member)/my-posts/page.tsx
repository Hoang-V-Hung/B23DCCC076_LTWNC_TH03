import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import MyPostsTable from '@/components/MyPostsTable';
import PostForm from '@/components/PostForm';
import { ActionNoticeRegion } from '@/components/ui/ActionNotice';
import { STATUS_LABELS } from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import Field from '@/components/ui/Field';
import PageHeading from '@/components/ui/PageHeading';
import { listMine, parseStatus, POST_PAGE_SIZE, POST_STATUSES } from '@/lib/my-posts';
import { can } from '@/lib/permissions';
import { isPublic } from '@/lib/posts';
import { createPostAction } from './actions';

export const metadata: Metadata = {
  title: 'Tin đăng của tôi',
  robots: { index: false },
};

type Props = {
  searchParams: Promise<{ status?: string | string[]; limit?: string | string[] }>;
};

function readLimit(value: string | string[] | undefined): number {
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) return POST_PAGE_SIZE;
  const limit = Number(value);
  return Number.isSafeInteger(limit) ? limit : POST_PAGE_SIZE;
}

export default async function MyPostsPage({ searchParams }: Props) {
  const user = (await auth())?.user;
  if (!user?.email) redirect('/login?callbackUrl=%2Fmy-posts');
  if (user.role === 'admin') redirect('/admin');

  const params = await searchParams;
  const status = parseStatus(params.status);
  const limit = readLimit(params.limit);
  const { items, nextCursor, total } = listMine(user.email, status, 0, limit);
  const listedPosts = items.map((post) => ({
    id: post.id,
    title: post.title,
    date: post.date,
    status: post.status,
    resolved: post.resolved,
    isPublic: isPublic(post),
  }));
  const mayResolve = can(user.role, 'post:resolve');
  const nextParams = new URLSearchParams();
  if (status) nextParams.set('status', status);
  nextParams.set('limit', String(limit + POST_PAGE_SIZE));

  return (
    <ActionNoticeRegion>
      <PageHeading title="Tin đăng của tôi" />
      <div className="my-posts-sections">
        <section className="listing-panel post-editor" aria-labelledby="post-form-heading">
          <h2 id="post-form-heading">Đăng tin</h2>
          <PostForm action={createPostAction} />
        </section>

        <section className="listing-panel" aria-label="Danh sách tin của tôi">
          <form action="/my-posts" method="GET" className="filter-bar my-posts-filter">
            <Field id="post-status" label="Trạng thái">
              <select id="post-status" name="status" defaultValue={status ?? ''}>
                <option value="">Tất cả</option>
                {POST_STATUSES.map((value) => (
                  <option key={value} value={value}>{STATUS_LABELS[value].label}</option>
                ))}
              </select>
            </Field>
            <Button type="submit" variant="primary">Lọc</Button>
          </form>

          <div className="list-meta"><h2>Hiển thị {items.length} / {total} tin</h2></div>
          {listedPosts.length ? (
            <MyPostsTable posts={listedPosts} mayResolve={mayResolve} />
          ) : <EmptyState title="Không có tin nào phù hợp" />}

          <div className="table-note">
            {nextCursor === null
              ? <p>Đã hiển thị hết tin</p>
              : <Link className="text-link" href={`/my-posts?${nextParams}`}>Xem thêm</Link>}
          </div>
        </section>
      </div>
    </ActionNoticeRegion>
  );
}
