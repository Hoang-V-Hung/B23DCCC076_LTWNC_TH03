import Link from 'next/link';
import Navigation from './Navigation';

export default function Header() {
  return <header className="site-header"><div className="header-inner">
    <Link href="/" className="brand" aria-label="PTIT Found - Trang chủ">
      <span className="brand-mark" aria-hidden="true">PF</span>
      <span className="brand-name">PTIT <strong>Found</strong><span>Tìm đồ thất lạc</span></span>
    </Link>
    <Navigation />
    <span className="header-caption">Dành cho cộng đồng PTIT</span>
  </div></header>;
}

