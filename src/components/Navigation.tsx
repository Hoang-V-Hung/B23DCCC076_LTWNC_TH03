'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { can } from '@/lib/permissions';
import type { Role } from '@/types';

export default function Navigation({ role }: { role?: Role }) {
  const pathname = usePathname();
  return <nav className="main-nav" aria-label="Điều hướng chính">
    <Link href="/" aria-current={pathname === '/' ? 'page' : undefined}>Trang chủ</Link>
    <Link href="/posts" aria-current={pathname.startsWith('/posts') ? 'page' : undefined}>Tin đăng</Link>
    {role === 'member' && <Link href="/my-posts" aria-current={pathname === '/my-posts' ? 'page' : undefined}>Tin của tôi</Link>}
    {can(role, 'post:moderate') && <Link href="/admin" aria-current={pathname === '/admin' ? 'page' : undefined}>Quản trị</Link>}
  </nav>;
}

