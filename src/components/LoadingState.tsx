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
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-12 shadow-xl">
      <div className="flex flex-col items-center justify-center space-y-8">
        {/* Single Spinner */}
        <div className="relative">
          <div className="w-24 h-24 border-4 border-slate-700 border-t-purple-500 rounded-full animate-spin" />
        </div>

        {/* Status Message */}
        <div className="text-center">
          <h3 className="text-2xl font-semibold text-white mb-2">Scraping in Progress</h3>
          <p className="text-slate-400 text-lg">
            Fetching book data from Amazon...
          </p>
        </div>

        {/* Real-time Book Count */}
        <div className="bg-slate-800/50 rounded-2xl px-12 py-8 border border-slate-700">
          <div className="text-center">
            <div className="text-5xl font-bold text-green-400 mb-2">
              {itemCount.toLocaleString()}
            </div>
            <div className="text-slate-400 text-lg">Books Found</div>
          </div>
        </div>

        {/* Search URL Display */}
        {searchUrl && (
          <div className="w-full max-w-3xl">
            <p className="text-sm text-slate-500 mb-3">Amazon Search URL:</p>
            <div className="bg-slate-800/30 rounded-xl p-4 border border-slate-700/50">
              <a
                href={searchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-400 hover:text-blue-300 break-all transition-colors leading-relaxed"
              >
                {searchUrl}
              </a>
            </div>
            <p className="text-xs text-slate-600 mt-3 text-center">
              Click the URL to verify it matches your search criteria
            </p>
          </div>
        )}

        {/* Abort Button */}
        {onAbort && (
          <button
            onClick={onAbort}
            className="px-8 py-4 bg-red-500/20 hover:bg-red-500/30 border border-red-500/50 text-red-400 font-semibold rounded-xl transition-all hover:scale-105"
          >
            Stop Scraping
          </button>
        )}
      </div>
    </div>
  );
}
