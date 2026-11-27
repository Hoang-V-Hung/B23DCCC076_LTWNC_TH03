export const EMAIL_MAX_LENGTH = 254;
export const PASSWORD_MAX_LENGTH = 256;

type CredentialErrors = Partial<Record<'email' | 'password', string>>;
type CredentialValidation =
  | { ok: true; email: string; password: string }
  | { ok: false; errors: CredentialErrors };

export function validateCredentials(input: {
  email: unknown;
  password: unknown;
}): CredentialValidation {
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const password = typeof input.password === 'string' ? input.password : '';
  const errors: CredentialErrors = {};

  if (!email) {
    errors.email = 'Hãy nhập email';
  } else if (email.length > EMAIL_MAX_LENGTH || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Email không hợp lệ';
  }

  if (!password.trim()) {
    errors.password = 'Hãy nhập mật khẩu';
  } else if (password.length > PASSWORD_MAX_LENGTH) {
    errors.password = `Mật khẩu tối đa ${PASSWORD_MAX_LENGTH} ký tự`;
  }

  if (errors.email || errors.password) return { ok: false, errors };
  return { ok: true, email, password };
}

export type { CredentialErrors };
