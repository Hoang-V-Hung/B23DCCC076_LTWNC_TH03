'use client';

import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';
import Button from './ui/Button';
import Navigation from './Navigation';

export default function Header() {
  const { data: session, status } = useSession();

  return <header className="site-header"><div className="header-inner">
    <Link href="/" className="brand" aria-label="PTIT Found - Trang chủ">
      <span className="brand-mark" aria-hidden="true">PF</span>
      <span className="brand-name">PTIT <strong>Found</strong><span>Tìm đồ thất lạc</span></span>
    </Link>
    <Navigation role={session?.user.role} />
    <div className={`account-bar${session ? ' account-bar--signed-in' : ''}`} aria-busy={status === 'loading'}>
      {session ? (
        <>
          <span className="account-name">Xin chào, {session.user.name} ({session.user.role})</span>
          <Button onClick={() => void signOut({ redirectTo: '/' })}>Đăng xuất</Button>
        </>
      ) : status === 'unauthenticated' ? (
        <Link className="button" href="/login">Đăng nhập</Link>
      ) : null}
    </div>
  </div></header>;
}

