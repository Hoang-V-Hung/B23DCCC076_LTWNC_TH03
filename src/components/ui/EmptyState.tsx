import Link from 'next/link';

export default function EmptyState({ title, description, href, linkLabel, page = false }: {
  title: string; description?: string; href?: string; linkLabel?: string; page?: boolean;
}) {
  return <section className={`empty-state ${page ? 'empty-state--page' : ''}`}>
    {page ? <><p className="eyebrow">404 · KHÔNG TÌM THẤY</p><h1>{title}</h1></> : <p className="empty-state-title">{title}</p>}
    {description && <p className="muted">{description}</p>}
    {href && linkLabel && <Link className="text-link" href={href}>{linkLabel}</Link>}
  </section>;
}

