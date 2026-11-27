'use client';

import type { ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { SessionProvider, useSession } from 'next-auth/react';

function RefreshSessionAfterLogin() {
  const pathname = usePathname();
  const previousPath = useRef(pathname);
  const { status, update } = useSession();

  useEffect(() => {
    if (status === 'loading') return;

    const leftLogin = previousPath.current === '/login' && pathname !== '/login';
    previousPath.current = pathname;
    // Server Actions set the cookie without remounting the shared layout.
    if (leftLogin && status === 'unauthenticated') void update();
  }, [pathname, status, update]);

  return null;
}

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <RefreshSessionAfterLogin />
      {children}
    </SessionProvider>
  );
}
