import EmptyState from '@/components/ui/EmptyState';
export default function PostNotFound() {
  return <EmptyState page title="Không tìm thấy tin đăng" description="Tin không tồn tại hoặc hiện không còn công khai." href="/posts" linkLabel="Xem tin đang hiển thị" />;
}

