import type { Role } from '@/types';

export type Action = 'post:view' | 'post:create' | 'post:resolve' | 'post:moderate';

const permissions: Record<Role | 'guest', readonly Action[]> = {
  guest: ['post:view'],
  member: ['post:view', 'post:create', 'post:resolve'],
  admin: ['post:view', 'post:moderate'],
};

export function can(role: Role | undefined, action: Action): boolean {
  return permissions[role ?? 'guest'].includes(action);
}
