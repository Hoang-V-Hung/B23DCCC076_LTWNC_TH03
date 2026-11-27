import { expect, it } from 'vitest';
import { formatDate } from './format';

it('hiển thị ngày của tin theo định dạng ngày/tháng/năm', () => {
  expect(formatDate('2026-11-05')).toBe('05/11/2026');
});
