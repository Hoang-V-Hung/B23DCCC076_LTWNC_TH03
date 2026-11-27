import Link from 'next/link';
import { getPublicPosts } from '@/lib/posts';
import { formatDate } from '@/lib/format';
import { KindBadge } from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { QUERY_MAX_LENGTH, QUERY_PLACEHOLDER } from '@/lib/post-filters';

export default async function HomePage() {
  const posts = await getPublicPosts();
  return <>
    <section className="home-hero">
      <div className="hero-copy">
        <p className="eyebrow">KẾT NỐI CỘNG ĐỒNG PTIT</p>
        <h1><span className="hero-product">PTIT Found – </span><span className="hero-accent">Tìm đồ thất lạc</span></h1>
        <p className="hero-description">Mất một món đồ, đừng vội lo. Tìm tin từ cộng đồng và giúp những món đồ trở về đúng người.</p>
        <form action="/posts" method="GET" className="hero-search">
          <label htmlFor="home-search">Bạn đang tìm món đồ nào?</label>
          <div className="search-combo">
            <input id="home-search" name="q" type="search" placeholder={QUERY_PLACEHOLDER} maxLength={QUERY_MAX_LENGTH} />
            <Button variant="primary" type="submit">Tìm kiếm</Button>
          </div>
        </form>
        <div className="quick-links"><span>Xem theo loại:</span><Link href="/posts?kind=Thất%20lạc">Thất lạc</Link><Link href="/posts?kind=Nhặt%20được">Nhặt được</Link></div>
      </div>
      <aside className="community-board" aria-label="Một số tin đang hiển thị">
        <div className="board-heading"><div><p className="eyebrow">BẢNG TIN PTIT</p><h2>Những món đồ đang chờ</h2></div><span className="board-count">{posts.length}<small>tin công khai</small></span></div>
        <ul className="preview-list">{posts.slice(0, 3).map((post) => <li key={post.id}>
          <KindBadge kind={post.kind} /><Link href={`/posts/${post.id}`}>{post.title}</Link>
          <p>{post.place}<span aria-hidden="true"> · </span>{formatDate(post.date)}</p>
        </li>)}</ul>
        <div className="board-footer"><span>{posts.length} tin đang hiển thị</span><Link className="text-link" href="/posts">Xem tất cả tin</Link></div>
      </aside>
    </section>
    <section className="home-guidance">
      <div><p className="eyebrow">MỖI TIN ĐĂNG, MỘT CƠ HỘI TÌM LẠI</p><h2>Bạn mất đồ hay nhặt được đồ?</h2></div>
      <p>Tìm theo tên đồ vật, đối chiếu địa điểm và ngày. Khi thấy tin phù hợp, mở chi tiết để xem thông tin người đăng.</p>
      <p className="guidance-note">Tin đăng được kiểm duyệt trước khi hiển thị, giúp mọi người tìm kiếm thuận tiện hơn.</p>
    </section>
  </>;
}

