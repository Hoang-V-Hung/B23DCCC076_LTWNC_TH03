'use server';

import { AuthError } from 'next-auth';
import { signIn } from '@/auth';
import { USERS } from '@/data/users';
import { validateCredentials } from '@/lib/credentials';
import type { CredentialErrors } from '@/lib/credentials';
import type { Role } from '@/types';

export interface LoginState {
  error?: string;
  fieldErrors?: CredentialErrors;
}

function loginDestination(value: FormDataEntryValue | null, role: Role | undefined): string {
  const fallback = role === 'admin' ? '/admin' : '/my-posts';
  if (typeof value !== 'string' || !value.startsWith('/')) return fallback;

  // Chỉ nhận đường dẫn nội bộ, kể cả sau khi URL được chuẩn hoá.
  const base = 'http://localhost';
  const url = URL.parse(value, base);
  if (url?.origin !== base || url.pathname.startsWith('//')) return fallback;

  if (role === 'admin' && (url.pathname === '/my-posts' || url.pathname.startsWith('/my-posts/'))) {
    return fallback;
  }

  return url.pathname + url.search + url.hash;
}

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const input = validateCredentials({
    email: formData.get('email'),
    password: formData.get('password'),
  });
  if (!input.ok) return { fieldErrors: input.errors };

  const role = USERS.find((user) => user.email === input.email)?.role;
  try {
    await signIn('credentials', {
      email: input.email,
      password: input.password,
      redirectTo: loginDestination(formData.get('callbackUrl'), role),
    });
    return {};
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        error: error.type === 'CredentialsSignin'
          ? 'Email hoặc mật khẩu không đúng'
          : 'Không thể đăng nhập. Vui lòng thử lại.',
      };
    }
    throw error;
  }
}
