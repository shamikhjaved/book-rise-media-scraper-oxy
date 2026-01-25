'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import SearchForm from '@/components/SearchForm';
import ResultsView from '@/components/ResultsView';
import LoadingState from '@/components/LoadingState';
import ErrorState from '@/components/ErrorState';
import { Book, ScrapeParams } from '@/lib/types';

type ScrapeState = 'idle' | 'loading' | 'success' | 'error';

export default function Dashboard() {
  const router = useRouter();
  const [state, setState] = useState<ScrapeState>('idle');
  const [books, setBooks] = useState<Book[]>([]);
  const [pagesScraped, setPagesScraped] = useState(0);
  const [itemCount, setItemCount] = useState(0);
  const [searchUrl, setSearchUrl] = useState('');
  const [runId, setRunId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const stopPolling = () => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
  };

  const handleAbort = async () => {
    if (!runId) return;

    try {
      await fetch('/api/abort', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ runId }),
      });
      stopPolling();
      setState('idle');
      setRunId(null);
    } catch (err) {
      console.error('Failed to abort:', err);
    }
  };

  const pollStatus = useCallback(async (currentRunId: string, pagesRequested: number) => {
    try {
      const response = await fetch(`/api/status?runId=${currentRunId}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get status');
      }

      // Update real-time item count
      if (data.itemCount !== undefined) {
        setItemCount(data.itemCount);
      }

      if (data.status === 'RUNNING') {
        return false; // Continue polling
      }

      if (data.status === 'FAILED' || data.status === 'ABORTED') {
        throw new Error(data.error || `Scraping ${data.status.toLowerCase()}`);
      }

      if (data.status === 'SUCCEEDED') {
        setBooks(data.books || []);
        setPagesScraped(pagesRequested);
        setState('success');
        setRunId(null);
        return true; // Stop polling
      }

      return false;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setState('error');
      setRunId(null);
      return true; // Stop polling on error
    }
  }, []);

  const startPolling = useCallback((currentRunId: string, pagesRequested: number) => {
    // Poll immediately first
    pollStatus(currentRunId, pagesRequested);

    // Then poll every 3 seconds for faster updates
    pollingIntervalRef.current = setInterval(async () => {
      const shouldStop = await pollStatus(currentRunId, pagesRequested);
      if (shouldStop) {
        stopPolling();
      }
    }, 3000);
  }, [pollStatus]);

  const handleScrape = async (params: ScrapeParams) => {
    // Clear any existing polling
    stopPolling();

    setState('loading');
    setItemCount(0);
    setSearchUrl('');
    setError('');
    setBooks([]);
    setRunId(null);

    try {
      const response = await fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to start scraping');
      }

      // Store run ID for abort functionality
      setRunId(data.runId);

      // Store the search URL to display
      if (data.searchUrl) {
        setSearchUrl(data.searchUrl);
      }

      // Start polling for results
      startPolling(data.runId, params.pages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setState('error');
    }
  };

  const handleRetry = () => {
    setState('idle');
    setError('');
    setBooks([]);
    setSearchUrl('');
    setItemCount(0);
    setRunId(null);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)'
    }}>
      {/* Container with responsive padding */}
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: 'clamp(24px, 5vw, 48px) clamp(16px, 4vw, 64px)'
      }}>
        {/* Header */}
        <header style={{ textAlign: 'center', marginBottom: 'clamp(32px, 6vw, 64px)' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 'clamp(12px, 2vw, 20px)',
            marginBottom: '12px',
            flexWrap: 'wrap'
          }}>
            <span style={{ fontSize: 'clamp(40px, 8vw, 60px)' }}>📚</span>
            <h1 style={{
              fontSize: 'clamp(28px, 6vw, 48px)',
              fontWeight: 'bold',
              background: 'linear-gradient(to right, #a78bfa, #818cf8, #60a5fa)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}>
              Amazon Book Scraper
            </h1>
          </div>
          <p style={{ color: '#94a3b8', fontSize: 'clamp(14px, 2vw, 18px)', marginTop: '8px' }}>
            Search and scrape book data from Amazon
          </p>
          <button
            onClick={handleLogout}
            style={{
              marginTop: '20px',
              fontSize: '14px',
              color: '#64748b',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              textDecoration: 'underline',
              textUnderlineOffset: '4px'
            }}
          >
            Sign Out
          </button>
        </header>

        {/* Main Content */}
        <main style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(32px, 5vw, 48px)' }}>
          {/* Search Form - Always Visible */}
          <SearchForm onSubmit={handleScrape} isLoading={state === 'loading'} />

          {/* Loading State */}
          {state === 'loading' && (
            <LoadingState
              itemCount={itemCount}
              searchUrl={searchUrl}
              onAbort={handleAbort}
            />
          )}

          {/* Error State */}
          {state === 'error' && (
            <ErrorState message={error} onRetry={handleRetry} />
          )}

          {/* Results */}
          {state === 'success' && books.length > 0 && (
            <ResultsView
              books={books}
              pagesScraped={pagesScraped}
              searchUrl={searchUrl}
            />
          )}

          {/* No Results Message */}
          {state === 'success' && books.length === 0 && (
            <div style={{
              background: 'rgba(234, 179, 8, 0.1)',
              border: '1px solid rgba(234, 179, 8, 0.3)',
              borderRadius: '16px',
              padding: 'clamp(32px, 5vw, 48px)',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: 'clamp(40px, 8vw, 60px)', marginBottom: '20px' }}>🔍</div>
              <h3 style={{ fontSize: 'clamp(20px, 3vw, 24px)', fontWeight: '600', color: '#facc15', marginBottom: '12px' }}>
                No Books Found
              </h3>
              <p style={{ color: '#cbd5e1', fontSize: 'clamp(14px, 2vw, 18px)' }}>
                The scraper completed but found no books matching your search criteria.
              </p>
              <p style={{ color: '#94a3b8', marginTop: '12px', fontSize: '14px' }}>
                Try adjusting your search parameters or using different keywords.
              </p>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer style={{
          marginTop: 'clamp(48px, 8vw, 80px)',
          textAlign: 'center',
          borderTop: '1px solid rgba(255,255,255,0.1)',
          paddingTop: 'clamp(24px, 4vw, 40px)'
        }}>
          <p style={{ color: '#64748b', fontSize: '14px' }}>
            Developed by{' '}
            <a
              href="https://github.com/shamikhjaved"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: '#a78bfa',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <svg style={{ width: '18px', height: '18px' }} fill="currentColor" viewBox="0 0 24 24">
                <path
                  fillRule="evenodd"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                  clipRule="evenodd"
                />
              </svg>
              Shamikh
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
