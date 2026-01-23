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
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900/50 to-slate-900">
      {/* Container with proper max-width and padding */}
      <div className="max-w-7xl mx-auto px-8 sm:px-12 lg:px-16 py-12">
        {/* Header */}
        <header className="text-center mb-16">
          <div className="flex items-center justify-center gap-5 mb-4">
            <span className="text-6xl">📚</span>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-400 via-indigo-400 to-blue-400 bg-clip-text text-transparent">
              Amazon Book Scraper
            </h1>
          </div>
          <p className="text-slate-400 text-lg mt-3">
            Search and scrape book data from Amazon
          </p>
          <button
            onClick={handleLogout}
            className="mt-6 text-sm text-slate-500 hover:text-white transition-colors underline underline-offset-4"
          >
            Sign Out
          </button>
        </header>

        {/* Main Content */}
        <main className="space-y-12">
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
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-12 text-center">
              <div className="text-6xl mb-6">🔍</div>
              <h3 className="text-2xl font-semibold text-yellow-400 mb-3">No Books Found</h3>
              <p className="text-slate-300 text-lg">
                The scraper completed but found no books matching your search criteria.
              </p>
              <p className="text-slate-400 mt-3">
                Try adjusting your search parameters or using different keywords.
              </p>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="mt-20 text-center border-t border-white/10 pt-10">
          <p className="text-slate-500">
            Developed by{' '}
            <a
              href="https://github.com/shamikhjaved"
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-400 hover:text-purple-300 transition-colors inline-flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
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
