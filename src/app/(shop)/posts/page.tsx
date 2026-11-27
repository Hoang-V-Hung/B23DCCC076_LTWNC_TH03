import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublicPosts } from '@/lib/posts';
import Button from '@/components/ui/Button';
import Field from '@/components/ui/Field';
import PageHeading from '@/components/ui/PageHeading';
import EmptyState from '@/components/ui/EmptyState';
import PostTable from '@/components/PostTable';
import { KINDS } from '@/data/posts';
import { parsePostFilters, QUERY_MAX_LENGTH, QUERY_PLACEHOLDER, SORT_OPTIONS } from '@/lib/post-filters';

export const metadata: Metadata = { title: 'Tin đăng' };
type Search = Promise<Record<string, string | string[] | undefined>>;

export default async function PostsPage({ searchParams }: { searchParams: Search }) {
  const { filters, query, hasFilters, errors } = parsePostFilters(await searchParams);
  const posts = await getPublicPosts(filters);
  return <>
    <PageHeading eyebrow="BẢNG TIN CỘNG ĐỒNG" title="Tin đang hiển thị" description="Một chút thông tin có thể giúp bạn tìm lại món đồ của mình." />
    <section className="listing-panel" aria-label="Tìm và xem tin đăng">
      <form method="GET" className="filter-bar">
        <Field id="q" label="Tìm kiếm" className="search-field" error={errors.q}>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={query}
            placeholder={QUERY_PLACEHOLDER}
            maxLength={QUERY_MAX_LENGTH}
            aria-invalid={errors.q ? true : undefined}
            aria-describedby={errors.q ? 'q-error' : undefined}
          />
        </Field>
        <Field id="kind" label="Loại tin" error={errors.kind}>
          <select id="kind" name="kind" defaultValue={filters.kind ?? ''}
            aria-invalid={errors.kind ? true : undefined}
            aria-describedby={errors.kind ? 'kind-error' : undefined}>
            <option value="">Tất cả</option>
            {KINDS.map((kind) => <option key={kind}>{kind}</option>)}
          </select>
        </Field>
        <Field id="sort" label="Sắp xếp" error={errors.sort}>
          <select id="sort" name="sort" defaultValue={filters.sort ?? ''}
            aria-invalid={errors.sort ? true : undefined}
            aria-describedby={errors.sort ? 'sort-error' : undefined}>
            <option value="">Mặc định</option>
            {SORT_OPTIONS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
        </Field>
        <Button type="submit" variant="primary">Lọc</Button>
      </form>
      <div className="list-meta"><h2>Có {posts.length} tin đang hiển thị</h2>
        {hasFilters && <Link className="text-link" href="/posts">Xóa bộ lọc</Link>}
        <p className="render-time">Render lúc: {new Date().toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour12: false })}</p>
      </div>
      {posts.length ? <PostTable posts={posts} /> : <EmptyState title="Không có tin nào phù hợp" description="Thử từ khóa khác hoặc bỏ bớt bộ lọc." />}
      {posts.length > 0 && <p className="table-note">Chọn tiêu đề để xem mô tả và thông tin người đăng.</p>}
    </section>
  </>;
}

