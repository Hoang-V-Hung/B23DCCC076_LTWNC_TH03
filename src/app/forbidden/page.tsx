import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeading from '@/components/ui/PageHeading';

export const metadata: Metadata = {
  title: 'Không có quyền truy cập',
  robots: { index: false },
};

export default function ForbiddenPage() {
  return (
    <section className="empty-state empty-state--page">
      <PageHeading title="Bạn không có quyền truy cập trang này" />
      <Link className="text-link" href="/">Về trang chủ</Link>
    </section>
  );
}
