import { describe, expect, it, vi } from 'vitest';
import { today, toPostInput, validatePost } from './post-validate';
import type { PostInput } from './post-validate';

const validPost: PostInput = {
  title: 'Mất tai nghe không dây',
  kind: 'Thất lạc',
  category: 'Khác',
  place: 'Thư viện',
  date: '2020-01-01',
  description: 'Tai nghe màu đen, hộp sạc có hình dán màu xanh.',
  contactType: 'Zalo',
  contact: '0912345678',
};

describe('Đọc dữ liệu của form đăng tin', () => {
  it('điền chuỗi rỗng cho trường thiếu và mặc định liên hệ Zalo', () => {
    expect(toPostInput({})).toEqual({
      title: '', kind: '', category: '', place: '',
      date: '', description: '', contactType: 'Zalo', contact: '',
    });
  });

  it('đọc các giá trị từ FormData và bỏ qua tệp ở trường văn bản', () => {
    const data = new FormData();
    data.set('title', new File(['ảnh'], 'tai-nghe.txt'));
    data.set('contactType', 'Email');
    data.set('contact', 'sv01@ptit.edu.vn');

    expect(toPostInput(data)).toMatchObject({
      title: '',
      contactType: 'Email',
      contact: 'sv01@ptit.edu.vn',
    });
  });
});

describe('Kiểm tra dữ liệu đăng tin', () => {
  it('chấp nhận tin hợp lệ', () => {
    expect(validatePost(validPost)).toEqual({});
  });

  it('báo đủ lỗi khi gửi form trống', () => {
    expect(validatePost(toPostInput({}))).toEqual({
      title: 'Tiêu đề tối thiểu 5 ký tự',
      kind: 'Hãy chọn loại tin',
      category: 'Hãy chọn danh mục',
      place: 'Hãy chọn địa điểm',
      date: 'Hãy chọn ngày',
      description: 'Mô tả tối thiểu 20 ký tự',
      contact: 'Số Zalo gồm 10 chữ số, bắt đầu bằng 0',
    });
  });

  it('báo lỗi nếu tiêu đề sau khi bỏ khoảng trắng ngắn hơn 5 ký tự', () => {
    expect(validatePost({ ...validPost, title: '  ví  ' })).toEqual({
      title: 'Tiêu đề tối thiểu 5 ký tự',
    });
  });

  it('báo lỗi nếu tiêu đề dài hơn 80 ký tự', () => {
    expect(validatePost({ ...validPost, title: 'a'.repeat(81) })).toEqual({
      title: 'Tiêu đề tối đa 80 ký tự',
    });
  });

  it.each([5, 80])('chấp nhận tiêu đề dài đúng %i ký tự', (length) => {
    expect(validatePost({ ...validPost, title: 'a'.repeat(length) })).toEqual({});
  });

  it('báo lỗi cho loại tin, danh mục và địa điểm ngoài danh sách', () => {
    expect(validatePost({ ...validPost, kind: 'Trao đổi', category: 'Sách', place: 'Sân bay' })).toEqual({
      kind: 'Hãy chọn loại tin',
      category: 'Hãy chọn danh mục',
      place: 'Hãy chọn địa điểm',
    });
  });

  it.each(['2020-02-30', '2020-13-01', '01/01/2020'])('báo lỗi khi ngày %s không hợp lệ', (date) => {
    expect(validatePost({ ...validPost, date })).toEqual({ date: 'Hãy chọn ngày' });
  });

  it('so sánh ngày với hôm nay theo múi giờ Việt Nam', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    try {
      vi.setSystemTime(new Date('2026-11-27T18:00:00Z'));

      expect(today()).toBe('2026-11-28');
      expect(validatePost({ ...validPost, date: '2026-11-28' })).toEqual({});
      expect(validatePost({ ...validPost, date: '2026-11-29' })).toEqual({
        date: 'Ngày không được ở tương lai',
      });
    } finally {
      vi.useRealTimers();
    }
  });

  it('báo lỗi nếu email sai định dạng', () => {
    expect(validatePost({ ...validPost, contactType: 'Email', contact: 'abc' })).toEqual({
      contact: 'Email không hợp lệ',
    });
  });

  it('chấp nhận email đúng định dạng', () => {
    expect(validatePost({ ...validPost, contactType: 'Email', contact: 'sv01@ptit.edu.vn' })).toEqual({});
  });

  it('báo lỗi nếu số điện thoại thiếu chữ số', () => {
    expect(validatePost({ ...validPost, contactType: 'SĐT', contact: '091234567' })).toEqual({
      contact: 'Số điện thoại gồm 10 chữ số, bắt đầu bằng 0',
    });
  });

  it('chấp nhận số điện thoại có 10 chữ số bắt đầu bằng 0', () => {
    expect(validatePost({ ...validPost, contactType: 'SĐT', contact: '0912345678' })).toEqual({});
  });

  it('báo lỗi nếu số Zalo không bắt đầu bằng 0', () => {
    expect(validatePost({ ...validPost, contact: '1912345678' })).toEqual({
      contact: 'Số Zalo gồm 10 chữ số, bắt đầu bằng 0',
    });
  });

  it('báo lỗi nếu loại liên hệ ngoài danh sách', () => {
    expect(validatePost({ ...validPost, contactType: 'Khác' })).toEqual({
      contact: 'Hãy chọn loại liên hệ',
    });
  });
});
