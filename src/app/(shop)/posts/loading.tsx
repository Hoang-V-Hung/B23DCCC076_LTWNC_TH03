export default function Loading() {
  return <section className="loading-state" aria-busy="true">
    <p role="status">Đang tải tin đăng...</p>
    <div className="skeleton skeleton-heading" aria-hidden="true" />
    <div className="skeleton skeleton-filter" aria-hidden="true" />
    {[1, 2, 3, 4, 5].map((row) => <div key={row} className="skeleton skeleton-row" aria-hidden="true" />)}
  </section>;
}

