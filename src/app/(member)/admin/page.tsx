import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import PageHeading from '@/components/ui/PageHeading';
import { STATUS_LABELS } from '@/components/ui/Badge';
import { db } from '@/lib/db';
import { can } from '@/lib/permissions';
import { isPublic } from '@/lib/posts';
import ModerationQueue from './ModerationQueue';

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
        <ModerationQueue posts={pending.map(({ id, title, date, authorEmail }) => ({ id, title, date, authorEmail }))} />
      </section>
    </>
  );
}
