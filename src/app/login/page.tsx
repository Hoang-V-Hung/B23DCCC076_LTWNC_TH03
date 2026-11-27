import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { auth } from '@/auth';
import PageHeading from '@/components/ui/PageHeading';
import LoginForm from './LoginForm';

export const metadata: Metadata = {
  title: 'Đăng nhập',
  robots: { index: false },
};

type Props = { searchParams: Promise<{ callbackUrl?: string | string[] }> };

export default async function LoginPage({ searchParams }: Props) {
  if (await auth()) redirect('/');

  const { callbackUrl } = await searchParams;
  return (
    <section className="login-panel listing-panel">
      <PageHeading title="Đăng nhập" />
      <LoginForm callbackUrl={typeof callbackUrl === 'string' ? callbackUrl : undefined} />
    </section>
  );
}
