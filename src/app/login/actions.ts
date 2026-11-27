'use server';

import { AuthError } from 'next-auth';
import { signIn } from '@/auth';
import { validateCredentials } from '@/lib/credentials';
import type { CredentialErrors } from '@/lib/credentials';

export interface LoginState {
  error?: string;
  fieldErrors?: CredentialErrors;
}

function safeCallbackUrl(value: FormDataEntryValue | null): string {
  if (typeof value !== 'string' || !value.startsWith('/')) return '/my-posts';

  // Chỉ nhận đường dẫn nội bộ, kể cả sau khi URL được chuẩn hoá.
  const base = 'http://localhost';
  const url = URL.parse(value, base);
  if (url?.origin !== base || url.pathname.startsWith('//')) return '/my-posts';

  return url.pathname + url.search + url.hash;
}

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const input = validateCredentials({
    email: formData.get('email'),
    password: formData.get('password'),
  });
  if (!input.ok) return { fieldErrors: input.errors };

  try {
    await signIn('credentials', {
      email: input.email,
      password: input.password,
      redirectTo: safeCallbackUrl(formData.get('callbackUrl')),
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
