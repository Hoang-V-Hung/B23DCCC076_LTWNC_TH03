import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import PageHeading from '@/components/ui/PageHeading';

export const metadata: Metadata = {
  title: 'Tin đăng của tôi',
  robots: { index: false },
};

export default async function MyPostsPage() {
  const session = await auth();
  if (!session) redirect('/login?callbackUrl=%2Fmy-posts');

  return <PageHeading title="Tin đăng của tôi" description={session.user.email ?? undefined} />;
}
