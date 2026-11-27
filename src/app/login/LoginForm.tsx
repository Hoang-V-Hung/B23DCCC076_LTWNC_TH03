'use client';

import { useActionState, useState } from 'react';
import Button from '@/components/ui/Button';
import Field from '@/components/ui/Field';
import { EMAIL_MAX_LENGTH, PASSWORD_MAX_LENGTH } from '@/lib/credentials';
import { loginAction } from './actions';

export default function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const [state, action, pending] = useActionState(loginAction, {});
  const [email, setEmail] = useState('');
  const emailError = state.fieldErrors?.email;
  const passwordError = state.fieldErrors?.password;

  return (
    <form action={action} className="login-form" noValidate>
      <input type="hidden" name="callbackUrl" value={callbackUrl ?? ''} />
      <Field id="email" label="Email" error={emailError}>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          autoCapitalize="none"
          placeholder="Ví dụ: sv01@ptit.edu.vn"
          maxLength={EMAIL_MAX_LENGTH}
          aria-invalid={emailError ? true : undefined}
          aria-describedby={emailError ? 'email-error' : undefined}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </Field>
      <Field id="password" label="Mật khẩu" error={passwordError}>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Nhập mật khẩu"
          maxLength={PASSWORD_MAX_LENGTH}
          aria-invalid={passwordError ? true : undefined}
          aria-describedby={passwordError ? 'password-error' : undefined}
          required
        />
      </Field>
      {state.error && <p className="field-error" role="alert">{state.error}</p>}
      <Button variant="primary" type="submit" disabled={pending}>
        {pending ? 'Đang đăng nhập…' : 'Đăng nhập'}
      </Button>
    </form>
  );
}
