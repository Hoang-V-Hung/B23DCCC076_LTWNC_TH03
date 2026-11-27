import { expect, it } from 'vitest';
import { can } from './permissions';

it('chỉ cho khách xem tin', () => {
  expect(can(undefined, 'post:view')).toBe(true);
  expect(can(undefined, 'post:create')).toBe(false);
  expect(can(undefined, 'post:resolve')).toBe(false);
  expect(can(undefined, 'post:moderate')).toBe(false);
});

it('cho thành viên xem, đăng và đánh dấu nhận lại tin', () => {
  expect(can('member', 'post:view')).toBe(true);
  expect(can('member', 'post:create')).toBe(true);
  expect(can('member', 'post:resolve')).toBe(true);
  expect(can('member', 'post:moderate')).toBe(false);
});

it('cho quản trị viên xem và kiểm duyệt tin', () => {
  expect(can('admin', 'post:view')).toBe(true);
  expect(can('admin', 'post:moderate')).toBe(true);
  expect(can('admin', 'post:create')).toBe(false);
  expect(can('admin', 'post:resolve')).toBe(false);
});
