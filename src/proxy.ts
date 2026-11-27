import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { can } from '@/lib/permissions';

export default auth((request) => {
  const { pathname, search } = request.nextUrl;

  if (!request.auth) {
    const loginUrl = new URL('/login', request.nextUrl);
    loginUrl.searchParams.set('callbackUrl', pathname + search);
    return NextResponse.redirect(loginUrl);
  }

  if ((pathname === '/admin' || pathname.startsWith('/admin/')) &&
      !can(request.auth.user.role, 'post:moderate')) {
    return NextResponse.redirect(new URL('/forbidden', request.nextUrl));
  }

  return NextResponse.next();
});

export const config = { matcher: ['/my-posts/:path*', '/admin/:path*'] };
