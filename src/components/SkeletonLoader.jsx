export function SkeletonCard({ height = '120px', className = '' }) {
  return (
    <div
      className={`skeleton-card-loader ${className}`}
      style={{
        height,
        background: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-md)',
        padding: 'var(--sp-4)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--sp-2)',
      }}
      aria-hidden="true"
    >
      <div className="skeleton-bone" style={{ width: '40%', height: '14px', borderRadius: 'var(--radius-xs)' }} />
      <div className="skeleton-bone" style={{ width: '80%', height: '20px', borderRadius: 'var(--radius-xs)' }} />
      <div style={{ marginTop: 'auto', display: 'flex', gap: '8px' }}>
        <div className="skeleton-bone" style={{ width: '30%', height: '12px', borderRadius: 'var(--radius-xs)' }} />
        <div className="skeleton-bone" style={{ width: '25%', height: '12px', borderRadius: 'var(--radius-xs)' }} />
      </div>
    </div>
  );
}

export function SkeletonRow({ rows = 4 }) {
  return (
    <div className="skeleton-table-loader" aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 16px',
            borderBottom: '1px solid var(--border-color)',
          }}
        >
          <div className="skeleton-bone" style={{ width: '28px', height: '28px', borderRadius: 'var(--radius-xs)', flexShrink: 0 }} />
          <div className="skeleton-bone" style={{ width: '180px', height: '14px', borderRadius: 'var(--radius-xs)' }} />
          <div className="skeleton-bone" style={{ width: '120px', height: '14px', borderRadius: 'var(--radius-xs)', marginLeft: 'auto' }} />
          <div className="skeleton-bone" style={{ width: '70px', height: '22px', borderRadius: 'var(--radius-xs)' }} />
        </div>
      ))}
    </div>
  );
}

export default function SkeletonLoader({ type = 'card', count = 3, height = '140px' }) {
  if (type === 'row') {
    return <SkeletonRow rows={count} />;
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: 'var(--sp-4)',
      }}
      aria-hidden="true"
    >
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} height={height} />
      ))}
    </div>
  );
}
