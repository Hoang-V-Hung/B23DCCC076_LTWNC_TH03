import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentProps } from 'react';
import { expect, it, vi } from 'vitest';
import type { PostFormState } from '@/lib/post-validate';
import PostForm from './PostForm';

type PostAction = ComponentProps<typeof PostForm>['action'];

it('mặc định loại liên hệ là Zalo', () => {
  render(<PostForm action={vi.fn<PostAction>()} />);

  expect(screen.getByRole('combobox', { name: 'Loại liên hệ' })).toHaveValue('Zalo');
});

it('hiển thị lỗi từ máy chủ ngay dưới ô tương ứng', async () => {
  const user = userEvent.setup();
  const action = vi.fn<PostAction>().mockResolvedValue({
    errors: { title: 'Tiêu đề tối thiểu 5 ký tự' },
    values: { title: 'Ví' },
  });
  render(<PostForm action={action} />);

  await user.type(screen.getByLabelText('Tiêu đề'), 'Ví');
  await user.click(screen.getByRole('button', { name: 'Đăng tin' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('Tiêu đề tối thiểu 5 ký tự');
  expect(screen.getByLabelText('Tiêu đề')).toHaveAccessibleDescription('Tiêu đề tối thiểu 5 ký tự');
  expect(screen.getByLabelText('Tiêu đề')).toHaveAttribute('aria-invalid', 'true');
  expect(screen.getByLabelText('Tiêu đề')).toHaveValue('Ví');
  expect(screen.getByLabelText('Mô tả')).not.toHaveAttribute('aria-invalid');
});

it('gửi đúng FormData một lần, báo thành công và đặt lại các ô', async () => {
  const user = userEvent.setup();
  const action = vi.fn<PostAction>().mockResolvedValue({
    errors: {}, values: {}, ok: true, message: 'Đã gửi tin, chờ kiểm duyệt',
  });
  render(<PostForm action={action} />);

  await user.type(screen.getByLabelText('Tiêu đề'), 'Mất tai nghe không dây');
  await user.selectOptions(screen.getByLabelText('Loại tin'), 'Thất lạc');
  await user.selectOptions(screen.getByLabelText('Danh mục'), 'Khác');
  await user.selectOptions(screen.getByLabelText('Địa điểm'), 'Thư viện');
  await user.type(screen.getByLabelText('Ngày', { exact: true }), '2020-01-01');
  await user.type(screen.getByLabelText('Mô tả'), 'Tai nghe màu đen, hộp sạc có hình dán màu xanh.');
  await user.selectOptions(screen.getByLabelText('Loại liên hệ'), 'Email');
  await user.type(screen.getByLabelText('Thông tin liên hệ'), 'sv01@ptit.edu.vn');
  await user.click(screen.getByRole('button', { name: 'Đăng tin' }));

  expect(await screen.findByText('Đã gửi tin, chờ kiểm duyệt')).toBeVisible();
  expect(action).toHaveBeenCalledTimes(1);
  const [, formData] = action.mock.calls[0];
  expect(formData).toBeInstanceOf(FormData);
  expect(Object.fromEntries(formData)).toEqual({
    title: 'Mất tai nghe không dây',
    kind: 'Thất lạc',
    category: 'Khác',
    place: 'Thư viện',
    date: '2020-01-01',
    description: 'Tai nghe màu đen, hộp sạc có hình dán màu xanh.',
    contactType: 'Email',
    contact: 'sv01@ptit.edu.vn',
  });
  expect(screen.getByLabelText('Tiêu đề')).toHaveValue('');
  expect(screen.getByLabelText('Loại liên hệ')).toHaveValue('Zalo');
});

it('hiển thị thông báo không có quyền và giữ dữ liệu đã nhập', async () => {
  const user = userEvent.setup();
  const title = 'Nhặt được thẻ sinh viên';
  const action = vi.fn<PostAction>().mockResolvedValue({
    errors: {}, values: { title }, message: 'Không có quyền',
  });
  render(<PostForm action={action} />);

  await user.type(screen.getByLabelText('Tiêu đề'), title);
  await user.click(screen.getByRole('button', { name: 'Đăng tin' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('Không có quyền');
  expect(screen.getByLabelText('Tiêu đề')).toHaveValue(title);
});

it('khóa nút đăng tin khi đang chờ phản hồi', async () => {
  const user = userEvent.setup();
  const response = Promise.withResolvers<PostFormState>();
  const action = vi.fn<PostAction>().mockReturnValue(response.promise);
  render(<PostForm action={action} />);

  await user.click(screen.getByRole('button', { name: 'Đăng tin' }));
  expect(screen.getByRole('button', { name: 'Đang đăng…' })).toBeDisabled();

  await act(async () => response.resolve({ errors: {}, values: {} }));
  expect(screen.getByRole('button', { name: 'Đăng tin' })).toBeEnabled();
});
