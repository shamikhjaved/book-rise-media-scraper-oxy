'use client';

interface LoadingStateProps {
  progress?: number;
  message?: string;
}

export default function LoadingState({
  progress,
  message = 'Scraping in progress...',
}: LoadingStateProps) {
  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-xl text-center">
      <div className="flex flex-col items-center justify-center space-y-6">
        {/* Spinner */}
        <div className="relative">
          <div className="w-16 h-16 border-4 border-slate-600 border-t-purple-500 rounded-full animate-spin" />
          {progress !== undefined && (
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-sm font-bold text-purple-400">
                {progress}%
              </span>
            </div>
          )}
        </div>

        {/* Message */}
        <div className="space-y-2">
          <p className="text-lg text-white font-medium">{message}</p>
          <p className="text-sm text-slate-400">
            This may take a few minutes depending on the number of pages.
          </p>
        </div>

        {/* Progress Bar */}
        {progress !== undefined && (
          <div className="w-full max-w-md">
            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
