export default function Loading() {
  return (
    <div className="skeleton-page container" aria-busy="true" aria-label="Loading">
      <div className="skeleton-line skeleton-sm" />
      <div className="skeleton-line skeleton-lg" />
      <div className="skeleton-grid">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton-card">
            <div className="skeleton-box skeleton-media" />
            <div className="skeleton-line skeleton-xs" />
            <div className="skeleton-line skeleton-md" />
          </div>
        ))}
      </div>
    </div>
  );
}
