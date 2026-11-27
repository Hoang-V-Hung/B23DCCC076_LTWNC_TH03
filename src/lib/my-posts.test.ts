import { beforeEach, describe, expect, it } from 'vitest';
import { generatePosts } from '@/data/posts';
import { db } from './db';
import { listMine, parseStatus, resolvePost, submitPost } from './my-posts';

const an = 'sv01@ptit.edu.vn';
const binh = 'sv02@ptit.edu.vn';

beforeEach(() => {
  db.posts.splice(0, db.posts.length, ...generatePosts(36));
  db.nextPostId = 37;
});

describe('Danh sách tin của thành viên', () => {
  it('lấy 8 tin đầu trong 27 tin của An và trả con trỏ 8', () => {
    const result = listMine(an);

    expect(result.total).toBe(27);
    expect(result.items).toHaveLength(8);
    expect(result.nextCursor).toBe(8);
    expect(result.items.every((post) => post.authorEmail === an)).toBe(true);
  });

  it('lấy 3 tin cuối từ vị trí 24 và kết thúc phân trang', () => {
    const result = listMine(an, undefined, 24);

    expect(result.total).toBe(27);
    expect(result.items).toHaveLength(3);
    expect(result.nextCursor).toBeNull();
  });

  it('chỉ lấy 3 tin chờ duyệt thuộc về An', () => {
    const result = listMine(an, 'pending');

    expect(result.total).toBe(3);
    expect(result.items).toHaveLength(3);
    expect(result.items.every((post) => post.authorEmail === an && post.status === 'pending')).toBe(true);
  });

  it('giữ riêng 9 tin của Bình', () => {
    const result = listMine(binh, '', 0, 16);

    expect(result.total).toBe(9);
    expect(result.items).toHaveLength(9);
    expect(result.items.every((post) => post.authorEmail === binh)).toBe(true);
  });

  it('bỏ qua trạng thái lọc lạ hoặc bị lặp trong URL', () => {
    expect(parseStatus('pending')).toBe('pending');
    expect(parseStatus('approved')).toBe('approved');
    expect(parseStatus('hidden')).toBe('hidden');
    expect(parseStatus('resolved')).toBeUndefined();
    expect(parseStatus(['pending', 'approved'])).toBeUndefined();
    expect(listMine(an, parseStatus('resolved')).total).toBe(27);
  });
});

describe('Tạo tin và đánh dấu nhận lại', () => {
  it('đưa tin mới lên đầu ở trạng thái chờ duyệt và ghi liên hệ vào mô tả', () => {
    const post = submitPost(an, {
      title: '  Mất tai nghe  ',
      kind: 'Thất lạc',
      category: 'Khác',
      place: 'Thư viện',
      date: '2020-01-01',
      description: '  Tai nghe màu đen, hộp có dán hình ngôi sao.  ',
      contactType: 'Zalo',
      contact: '  0912345678  ',
    });

    expect(post).toMatchObject({
      id: 37,
      title: 'Mất tai nghe',
      authorEmail: an,
      status: 'pending',
      resolved: false,
      description: 'Tai nghe màu đen, hộp có dán hình ngôi sao.\nLiên hệ: Zalo 0912345678',
    });
    expect(listMine(an, 'pending').items[0]).toEqual(post);
    expect(db.nextPostId).toBe(38);
  });

  it('trả về không tìm thấy khi mã tin không tồn tại', () => {
    expect(resolvePost(an, 999)).toBe('not-found');
  });

  it('từ chối đánh dấu tin của thành viên khác', () => {
    expect(resolvePost(binh, 2)).toBe('forbidden');
    expect(listMine(an).items.find((post) => post.id === 2)?.resolved).toBe(false);
  });

  it.each([11, 6])('từ chối đánh dấu tin %i đang chờ duyệt hoặc đã ẩn', (id) => {
    expect(resolvePost(an, id)).toBe('not-approved');
    expect(db.posts.find((post) => post.id === id)?.resolved).toBe(false);
  });

  it('đánh dấu đã nhận lại cho tin đã duyệt của chủ tin', () => {
    expect(resolvePost(an, 2)).toBe('ok');
    expect(listMine(an, 'approved').items.find((post) => post.id === 2)).toMatchObject({
      status: 'approved',
      resolved: true,
    });
  });
});
