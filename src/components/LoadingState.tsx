'use client';

interface LoadingStateProps {
  progress?: number;
  itemCount?: number;
  searchUrl?: string;
}

export default function LoadingState({
  progress = 0,
  itemCount = 0,
  searchUrl,
}: LoadingStateProps) {
  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-xl">
      <div className="flex flex-col items-center justify-center space-y-6">
        {/* Spinner */}
        <div className="relative">
          <div className="w-20 h-20 border-4 border-slate-600 border-t-purple-500 rounded-full animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-lg font-bold text-purple-400">
              {progress}%
            </span>
          </div>
        </div>

        {/* Status Message */}
        <div className="text-center space-y-2">
          <p className="text-xl text-white font-semibold">Scraping in Progress</p>
          <p className="text-slate-400">
            Please wait while we fetch your book data from Amazon...
          </p>
        </div>

        {/* Real-time Stats */}
        <div className="flex gap-8 mt-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-green-400">
              {itemCount.toLocaleString()}
            </div>
            <div className="text-sm text-slate-400">Books Found</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-400">
              {progress}%
            </div>
            <div className="text-sm text-slate-400">Progress</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full max-w-lg">
          <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 transition-all duration-500 ease-out"
              style={{ width: `${Math.max(progress, 5)}%` }}
            />
          </div>
        </div>

        {/* Search URL Display */}
        {searchUrl && (
          <div className="w-full max-w-2xl mt-4">
            <p className="text-xs text-slate-500 mb-2 text-center">Amazon Search URL:</p>
            <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700">
              <a
                href={searchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-400 hover:text-blue-300 break-all transition-colors"
              >
                {searchUrl}
              </a>
            </div>
          </div>
        )}

        {/* Tip */}
        <p className="text-xs text-slate-500 mt-4">
          Tip: You can open the URL above to verify the search results match your criteria.
        </p>
      </div>
    </div>
  );
}
