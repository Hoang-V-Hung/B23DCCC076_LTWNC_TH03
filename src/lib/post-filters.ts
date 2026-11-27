import { KINDS } from '@/data/posts';
import type { Kind } from '@/types';

export const QUERY_MAX_LENGTH = 80;
export const QUERY_PLACEHOLDER = 'Ví dụ: thẻ sinh viên';
export const SORT_OPTIONS = [
  { value: 'date-desc', label: 'Mới nhất' },
  { value: 'date-asc', label: 'Cũ nhất' },
] as const;

type PostSort = (typeof SORT_OPTIONS)[number]['value'];

export interface PostFilters {
  q?: string;
  kind?: Kind;
  sort?: PostSort;
}

type RawFilters = Record<string, string | string[] | undefined>;

export function parsePostFilters(params: RawFilters) {
  const query = typeof params.q === 'string' ? params.q.trim() : '';
  const kind = KINDS.find((value) => value === params.kind);
  const sort = SORT_OPTIONS.find(({ value }) => value === params.sort)?.value;

  let queryError: string | undefined;
  if (Array.isArray(params.q)) {
    queryError = 'Chỉ nhập một từ khóa tìm kiếm';
  } else if (query.length > QUERY_MAX_LENGTH) {
    queryError = `Từ khóa tối đa ${QUERY_MAX_LENGTH} ký tự`;
  }

  const filters: PostFilters = { q: queryError ? undefined : query, kind, sort };
  return {
    filters,
    query,
    hasFilters: Boolean(params.q || params.kind || params.sort),
    errors: {
      q: queryError,
      kind: params.kind && !kind ? 'Hãy chọn loại tin trong danh sách' : undefined,
      sort: params.sort && !sort ? 'Hãy chọn cách sắp xếp trong danh sách' : undefined,
    },
  };
}
