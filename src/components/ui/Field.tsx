import type { ReactNode } from 'react';

export default function Field({ id, label, error, children, className = '' }: {
  id: string; label: string; error?: string; children: ReactNode; className?: string;
}) {
  return <div className={`field ${className}`}>
    <label htmlFor={id}>{label}</label>
    {children}
    {error && <p id={`${id}-error`} className="field-error" role="alert">{error}</p>}
  </div>;
}

