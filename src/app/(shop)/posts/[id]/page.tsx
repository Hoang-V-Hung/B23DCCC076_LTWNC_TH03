import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPublicPost, getPublicPosts } from '@/lib/posts';
import { formatDate } from '@/lib/format';
import { KindBadge } from '@/components/ui/Badge';

export const revalidate = 30;
type Props = { params: Promise<{ id: string }> };
const readPost = (id: string) => getPublicPost(/^\d+$/.test(id) ? Number(id) : NaN);

export async function generateStaticParams() {
  return (await getPublicPosts()).slice(0, 10).map((post) => ({ id: String(post.id) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await readPost((await params).id);
  if (!post) return { title: 'Không tìm thấy tin đăng', robots: { index: false } };
  const title = `${post.title} – ${post.place}`;
  return { title, description: post.description, openGraph: { title, description: post.description } };
}

export default async function PostPage({ params }: Props) {
  const post = await readPost((await params).id);
  if (!post) notFound();
  const breadcrumb = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: 'http://localhost:3000' },
      { '@type': 'ListItem', position: 2, name: 'Tin đăng', item: 'http://localhost:3000/posts' },
      { '@type': 'ListItem', position: 3, name: post.title, item: `http://localhost:3000/posts/${post.id}` },
    ],
  };
  return <article className="post-detail">
    <nav className="breadcrumbs" aria-label="Đường dẫn"><Link href="/">Trang chủ</Link><span>/</span><Link href="/posts">Tin đăng</Link><span>/</span><span>Tin #{post.id}</span></nav>
    <div className="detail-heading"><KindBadge kind={post.kind} /><h1>{post.title}</h1><p className="muted">Tin #{post.id} · {post.place} · {formatDate(post.date)}</p></div>
    <div className="detail-grid">
      <section className="description"><h2>Mô tả</h2><p>{post.description}</p><div className="detail-contact"><h2>Người đăng</h2><a className="text-link email-link" href={`mailto:${post.authorEmail}`}>{post.authorEmail}</a><p className="muted">Liên hệ người đăng để đối chiếu thông tin món đồ.</p></div></section>
      <aside className="facts-panel"><h2>Thông tin món đồ</h2><dl className="post-facts"><div><dt>Loại tin:</dt><dd>{post.kind}</dd></div><div><dt>Danh mục:</dt><dd>{post.category}</dd></div><div><dt>Địa điểm:</dt><dd>{post.place}</dd></div><div><dt>Ngày:</dt><dd>{formatDate(post.date)}</dd></div><div><dt>Người đăng:</dt><dd className="email-value">{post.authorEmail}</dd></div></dl></aside>
    </div>
    <div className="detail-footer"><Link className="text-link" href="/posts">Về danh sách tin</Link><p className="render-time">Cập nhật lúc: {new Date().toLocaleTimeString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', hour12: false })}</p></div>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb).replace(/</g, '\\u003c') }} />
  </article>;
}
