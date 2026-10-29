import { Link } from 'react-router-dom';
import { Compass, ArrowLeft, CalendarDays, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div
      style={{
        minHeight: '75vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '32px 16px',
      }}
    >
      <div
        style={{
          width: '56px',
          height: '56px',
          borderRadius: 'var(--radius-md)',
          background: 'var(--color-primary-light)',
          color: 'var(--color-primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '16px',
          border: '1px solid var(--border-color)',
        }}
      >
        <Compass size={28} />
      </div>

      <span
        style={{
          fontSize: '12px',
          fontWeight: '700',
          textTransform: 'uppercase',
          letterSpacing: '1px',
          color: 'var(--color-primary)',
          marginBottom: '8px',
        }}
      >
        404 - Error
      </span>

      <h1
        style={{
          fontSize: '2rem',
          fontWeight: '800',
          color: 'var(--text-primary)',
          margin: '0 0 10px 0',
        }}
      >
        Page Not Found
      </h1>

      <p
        style={{
          maxWidth: '460px',
          color: 'var(--text-secondary)',
          fontSize: '14px',
          lineHeight: '1.6',
          margin: '0 0 28px 0',
        }}
      >
        The page you are looking for might have been removed, had its name changed,
        or is temporarily unavailable in the PrepWise Academic Planner.
      </p>

      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link
          to="/"
          className="btn btn-primary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 18px' }}
        >
          <Home size={16} />
          <span>Back to Dashboard</span>
        </Link>

        <Link
          to="/planner"
          className="btn btn-secondary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 18px' }}
        >
          <CalendarDays size={16} />
          <span>Open Study Planner</span>
        </Link>
      </div>
    </div>
  );
}
