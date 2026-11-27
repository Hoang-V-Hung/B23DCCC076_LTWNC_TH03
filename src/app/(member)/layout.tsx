import type { ReactNode } from 'react';
export default function MemberLayout({ children }: { children: ReactNode }) {
  return <><p className="member-label">Khu vực thành viên</p>{children}</>;
}
