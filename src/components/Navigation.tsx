'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navigation() {
  const pathname = usePathname();
  return <nav className="main-nav" aria-label="Điều hướng chính">
    <Link href="/" aria-current={pathname === '/' ? 'page' : undefined}>Trang chủ</Link>
    <Link href="/posts" aria-current={pathname.startsWith('/posts') ? 'page' : undefined}>Tin đăng</Link>
  </nav>;
}

