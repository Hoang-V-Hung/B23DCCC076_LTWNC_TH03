import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublicPosts } from '@/lib/posts';
import Button from '@/components/ui/Button';
import Field from '@/components/ui/Field';
import PageHeading from '@/components/ui/PageHeading';
import EmptyState from '@/components/ui/EmptyState';
import PostTable from '@/components/PostTable';

export const metadata: Metadata = { title: 'Tin đăng' };
type Search = Promise<Record<string, string | string[] | undefined>>;
const scalar = (value: string | string[] | undefined) => typeof value === 'string' ? value : '';

export default async function PostsPage({ searchParams }: { searchParams: Search }) {
  const params = await searchParams;
  const q = scalar(params.q);
  const kind = ['Thất lạc', 'Nhặt được'].includes(scalar(params.kind)) ? scalar(params.kind) : '';
  const sort = ['date-desc', 'date-asc'].includes(scalar(params.sort)) ? scalar(params.sort) : '';
  const posts = await getPublicPosts({ q, kind, sort });
  return <>
    <PageHeading eyebrow="BẢNG TIN CỘNG ĐỒNG" title="Tin đang hiển thị" description="Một chút thông tin có thể giúp bạn tìm lại món đồ của mình." />
    <section className="listing-panel" aria-label="Tìm và xem tin đăng">
      <form method="GET" className="filter-bar">
        <Field id="q" label="Tìm kiếm" className="search-field"><input id="q" name="q" defaultValue={q} placeholder="Nhập tên đồ vật cần tìm..." /></Field>
        <Field id="kind" label="Loại tin"><select id="kind" name="kind" defaultValue={kind}><option value="">Tất cả</option><option>Thất lạc</option><option>Nhặt được</option></select></Field>
        <Field id="sort" label="Sắp xếp"><select id="sort" name="sort" defaultValue={sort}><option value="">Mặc định</option><option value="date-desc">Mới nhất</option><option value="date-asc">Cũ nhất</option></select></Field>
        <Button type="submit" variant="primary">Lọc</Button>
      </form>
      <div className="list-meta"><h2>Có {posts.length} tin đang hiển thị</h2>
        {Boolean(q || kind || sort) && <Link className="text-link" href="/posts">Xóa bộ lọc</Link>}
        <p className="render-time">Render lúc: {new Date().toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour12: false })}</p>
      </div>
      {posts.length ? <PostTable posts={posts} /> : <EmptyState title="Không có tin nào phù hợp" description="Thử từ khóa khác hoặc bỏ bớt bộ lọc." />}
      {posts.length > 0 && <p className="table-note">Chọn tiêu đề để xem mô tả và thông tin người đăng.</p>}
    </section>
  </>;
}

