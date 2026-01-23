'use client';

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export default function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="bg-red-500/5 border border-red-500/20 rounded-2xl p-8 shadow-xl text-center">
      <div className="flex flex-col items-center justify-center space-y-4">
        <div className="text-5xl">❌</div>
        <h3 className="text-xl font-semibold text-red-400">Scraping Failed</h3>
        <p className="text-slate-300 max-w-md">{message}</p>
        <button
          onClick={onRetry}
          className="px-6 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-medium rounded-lg transition-all"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
