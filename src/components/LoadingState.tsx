'use client';

interface LoadingStateProps {
  itemCount?: number;
  searchUrl?: string;
  onAbort?: () => void;
}

export default function LoadingState({
  itemCount = 0,
  searchUrl,
  onAbort,
}: LoadingStateProps) {
  return (
    <div style={{
      background: 'rgba(255,255,255,0.05)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: '16px',
      padding: '48px'
    }}>
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '32px'
      }}>
        {/* Spinner */}
        <div style={{
          width: '96px',
          height: '96px',
          border: '4px solid #334155',
          borderTopColor: '#a855f7',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />

        {/* Status Message */}
        <div style={{ textAlign: 'center' }}>
          <h3 style={{ fontSize: '24px', fontWeight: '600', color: 'white', marginBottom: '8px' }}>
            Scraping in Progress
          </h3>
          <p style={{ color: '#94a3b8', fontSize: '18px' }}>
            Fetching book data from Amazon...
          </p>
        </div>

        {/* Real-time Book Count */}
        <div style={{
          background: 'rgba(30,41,59,0.5)',
          borderRadius: '16px',
          padding: '32px 48px',
          border: '1px solid #334155'
        }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '48px', fontWeight: 'bold', color: '#4ade80', marginBottom: '8px' }}>
              {itemCount.toLocaleString()}
            </div>
            <div style={{ color: '#94a3b8', fontSize: '18px' }}>Books Found</div>
          </div>
        </div>

        {/* Search URL Display */}
        {searchUrl && (
          <div style={{ width: '100%', maxWidth: '768px' }}>
            <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '12px' }}>Source URL:</p>
            <div style={{
              background: 'rgba(30,41,59,0.3)',
              borderRadius: '12px',
              padding: '16px',
              border: '1px solid rgba(51,65,85,0.5)'
            }}>
              <a
                href={searchUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  fontSize: '14px',
                  color: '#60a5fa',
                  wordBreak: 'break-all',
                  lineHeight: '1.6',
                  textDecoration: 'none'
                }}
              >
                {searchUrl}
              </a>
            </div>
            <p style={{ fontSize: '12px', color: '#475569', marginTop: '12px', textAlign: 'center' }}>
              Click the URL to verify it matches your search criteria
            </p>
          </div>
        )}

        {/* Abort Button */}
        {onAbort && (
          <button
            onClick={onAbort}
            style={{
              padding: '16px 32px',
              background: 'rgba(239, 68, 68, 0.2)',
              border: '1px solid rgba(239, 68, 68, 0.5)',
              color: '#f87171',
              fontWeight: '600',
              borderRadius: '12px',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
          >
            Stop Scraping
          </button>
        )}
      </div>

      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
