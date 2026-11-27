import type { Kind, PostStatus } from '@/types';

export const STATUS_LABELS = {
  pending: { label: 'Chờ duyệt', tone: 'warning' },
  approved: { label: 'Đang hiển thị', tone: 'success' },
  hidden: { label: 'Đã ẩn', tone: 'neutral' },
  resolved: { label: 'Đã nhận lại', tone: 'success' },
} as const;

export function StatusBadge({ status }: { status: PostStatus | 'resolved' }) {
  const item = STATUS_LABELS[status];
  return <span className={`badge badge--${item.tone}`}>{item.label}</span>;
}
export function KindBadge({ kind }: { kind: Kind }) {
  return <span className={`badge badge--${kind === 'Thất lạc' ? 'lost' : 'success'}`}>{kind}</span>;
}

