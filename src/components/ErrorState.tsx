'use client';

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export default function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div style={{
      background: 'rgba(239, 68, 68, 0.05)',
      border: '1px solid rgba(239, 68, 68, 0.2)',
      borderRadius: '16px',
      padding: 'clamp(32px, 5vw, 48px)',
      textAlign: 'center'
    }}>
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px'
      }}>
        <div style={{ fontSize: 'clamp(40px, 8vw, 60px)' }}>❌</div>
        <h3 style={{ fontSize: 'clamp(20px, 3vw, 24px)', fontWeight: '600', color: '#f87171' }}>
          Scraping Failed
        </h3>
        <p style={{ color: '#cbd5e1', maxWidth: '400px', fontSize: 'clamp(14px, 2vw, 16px)', lineHeight: '1.6' }}>
          {message}
        </p>
        <button
          onClick={onRetry}
          style={{
            padding: '12px 24px',
            background: '#1e293b',
            border: '1px solid #475569',
            color: 'white',
            fontWeight: '500',
            fontSize: 'clamp(14px, 2vw, 16px)',
            borderRadius: '8px',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
