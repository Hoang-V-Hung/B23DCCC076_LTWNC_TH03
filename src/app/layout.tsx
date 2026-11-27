import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Header from '@/components/Header';
import Providers from './providers';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('http://localhost:3000'),
  title: { default: 'PTIT Found', template: '%s | PTIT Found' },
  description: 'Tìm đồ thất lạc trong trường PTIT',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="vi"><body>
    <a className="skip-link" href="#main-content">Đến nội dung chính</a>
    <Providers>
      <Header />
      <main id="main-content" className="container">{children}</main>
    </Providers>
    <footer className="site-footer"><div className="container footer-inner"><span><strong>PTIT Found</strong> · Tìm đồ thất lạc</span><span>Kết nối để tìm lại.</span></div></footer>
  </body></html>;
}
