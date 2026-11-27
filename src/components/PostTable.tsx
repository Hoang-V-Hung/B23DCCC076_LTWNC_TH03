import Link from 'next/link';
import type { Post } from '@/types';
import { formatDate } from '@/lib/format';
import { KindBadge } from './ui/Badge';

export default function PostTable({ posts }: { posts: Post[] }) {
  return <div className="table-scroll" tabIndex={0} role="region" aria-label="Danh sách tin công khai, có thể cuộn ngang trên màn hình nhỏ">
    <table className="posts-table">
      <caption className="sr-only">Danh sách tin công khai</caption>
      <thead><tr><th scope="col">Tiêu đề</th><th scope="col">Loại tin</th><th scope="col">Địa điểm</th><th scope="col">Ngày</th></tr></thead>
      <tbody>{posts.map((post) => <tr key={post.id}>
        <td><Link className="post-title" href={`/posts/${post.id}`}>{post.title}</Link><span className="post-category">{post.category}</span></td>
        <td><KindBadge kind={post.kind} /></td>
        <td className="nowrap">{post.place}</td>
        <td className="nowrap numeric">{formatDate(post.date)}</td>
      </tr>)}</tbody>
    </table>
  </div>;
}

