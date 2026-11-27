'use client';

import { useActionState } from 'react';
import { CATEGORIES, KINDS, PLACES } from '@/data/posts';
import { CONTACT_TYPES } from '@/lib/post-validate';
import type { PostFormState, PostInput } from '@/lib/post-validate';
import ActionNotice from './ui/ActionNotice';
import Button from './ui/Button';
import Field from './ui/Field';

type Props = {
  action: (prev: PostFormState, formData: FormData) => Promise<PostFormState>;
};

const initialState: PostFormState = { errors: {}, values: {} };

export default function PostForm({ action }: Props) {
  const [state, formAction, pending] = useActionState(action, initialState);

  function fieldProps(name: keyof PostInput) {
    const id = `post-${name}`;
    const error = state.errors[name];

    return {
      field: { id, error },
      control: {
        id,
        name,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? `${id}-error` : undefined,
        required: true,
      },
    };
  }

  const title = fieldProps('title');
  const kind = fieldProps('kind');
  const category = fieldProps('category');
  const place = fieldProps('place');
  const date = fieldProps('date');
  const description = fieldProps('description');
  const contactType = fieldProps('contactType');
  const contact = fieldProps('contact');

  // React đặt lại control sau khi gửi. Dùng giá trị server trả về làm mặc định mới.
  return (
    <form key={JSON.stringify(state.values)} action={formAction} className="post-form" noValidate aria-busy={pending}>
      <Field {...title.field} label="Tiêu đề" className="post-form-wide">
        <input {...title.control} defaultValue={state.values.title} placeholder="Ví dụ: Mất tai nghe không dây" />
      </Field>
      <Field {...kind.field} label="Loại tin">
        <select {...kind.control} defaultValue={state.values.kind ?? ''}>
          <option value="">-- Chọn --</option>
          {KINDS.map((value) => <option key={value}>{value}</option>)}
        </select>
      </Field>
      <Field {...category.field} label="Danh mục">
        <select {...category.control} defaultValue={state.values.category ?? ''}>
          <option value="">-- Chọn --</option>
          {CATEGORIES.map((value) => <option key={value}>{value}</option>)}
        </select>
      </Field>
      <Field {...place.field} label="Địa điểm">
        <select {...place.control} defaultValue={state.values.place ?? ''}>
          <option value="">-- Chọn --</option>
          {PLACES.map((value) => <option key={value}>{value}</option>)}
        </select>
      </Field>
      <Field {...date.field} label="Ngày">
        <input {...date.control} type="date" defaultValue={state.values.date} />
      </Field>
      <Field {...description.field} label="Mô tả" className="post-form-wide">
        <textarea {...description.control} defaultValue={state.values.description}
          placeholder="Mô tả màu sắc, đặc điểm nhận dạng hoặc nơi bạn thấy món đồ" />
      </Field>
      <Field {...contactType.field} label="Loại liên hệ">
        <select {...contactType.control} defaultValue={state.values.contactType ?? 'Zalo'}>
          {CONTACT_TYPES.map((value) => <option key={value}>{value}</option>)}
        </select>
      </Field>
      <Field {...contact.field} label="Thông tin liên hệ">
        <input {...contact.control} defaultValue={state.values.contact}
          placeholder="Số điện thoại hoặc email" />
      </Field>
      <div className="post-form-wide post-form-actions">
        <Button variant="primary" type="submit" disabled={pending}>
          {pending ? 'Đang đăng…' : 'Đăng tin'}
        </Button>
        {state.message && !state.ok && <p className="field-error" role="alert">{state.message}</p>}
        <ActionNotice result={!pending && state.ok ? state : null} />
      </div>
    </form>
  );
}
