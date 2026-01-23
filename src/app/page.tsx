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
  const [progress, setProgress] = useState(0);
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

  const pollStatus = useCallback(async (runId: string, pagesRequested: number) => {
    try {
      const response = await fetch(`/api/status?runId=${runId}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get status');
      }

      if (data.status === 'RUNNING') {
        setProgress(data.progress || 0);
        return false; // Continue polling
      }

      if (data.status === 'FAILED' || data.status === 'ABORTED') {
        throw new Error(data.error || `Scraping ${data.status.toLowerCase()}`);
      }

      if (data.status === 'SUCCEEDED') {
        setBooks(data.books || []);
        setPagesScraped(pagesRequested);
        setState('success');
        return true; // Stop polling
      }

      return false;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setState('error');
      return true; // Stop polling on error
    }
  }, []);

  const startPolling = useCallback((runId: string, pagesRequested: number) => {
    // Poll every 5 seconds
    pollingIntervalRef.current = setInterval(async () => {
      const shouldStop = await pollStatus(runId, pagesRequested);
      if (shouldStop && pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    }, 5000);
  }, [pollStatus]);

  const handleScrape = async (params: ScrapeParams) => {
    // Clear any existing polling
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }

    setState('loading');
    setProgress(0);
    setError('');
    setBooks([]);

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
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <header className="text-center mb-8">
          <div className="flex items-center justify-center gap-4 mb-2">
            <span className="text-5xl animate-bounce">📚</span>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-400 via-indigo-400 to-blue-400 bg-clip-text text-transparent">
              Amazon Book Scraper
            </h1>
          </div>
          <div className="flex items-center justify-center gap-4 mt-4">
            <button
              onClick={handleLogout}
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              Sign Out
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="space-y-6">
          {/* Search Form - Always Visible */}
          <SearchForm onSubmit={handleScrape} isLoading={state === 'loading'} />

          {/* Loading State */}
          {state === 'loading' && (
            <LoadingState
              progress={progress}
              message={`Scraping pages... ${progress}% complete`}
            />
          )}

          {/* Error State */}
          {state === 'error' && (
            <ErrorState message={error} onRetry={handleRetry} />
          )}

          {/* Results */}
          {state === 'success' && books.length > 0 && (
            <ResultsView books={books} pagesScraped={pagesScraped} />
          )}
        </main>

        {/* Footer */}
        <footer className="mt-12 text-center border-t border-white/10 pt-6">
          <p className="text-slate-400 text-sm">
            © 2026 Amazon Book Scraper
          </p>
          <p className="mt-2 text-slate-500 text-xs">
            Developed by{' '}
            <a
              href="https://github.com/shamikhjaved"
              target="_blank"
              rel="noopener noreferrer"
              className="text-purple-400 hover:text-purple-300 transition-colors inline-flex items-center gap-1"
            >
              <svg
                className="w-4 h-4"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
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
