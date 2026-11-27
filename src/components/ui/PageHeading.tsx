import type { ReactNode } from 'react';

export default function PageHeading({ eyebrow, title, description, aside }: {
  eyebrow?: string; title: string; description?: string; aside?: ReactNode;
}) {
  return <div className="page-heading">
    <div>{eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1>{title}</h1>{description && <p className="page-description">{description}</p>}
    </div>
    {aside}
  </div>;
}

