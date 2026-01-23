'use client';

import { useRef, useCallback } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Book } from '@/lib/types';

interface ResultsViewProps {
  books: Book[];
  pagesScraped: number;
  searchUrl?: string;
}

function formatPrice(price: number, currency: string): string {
  if (!price || price === 0) return '-';
  const symbols: Record<string, string> = {
    USD: '$',
    GBP: '£',
    EUR: '€',
    INR: '₹',
    JPY: '¥',
  };
  return (symbols[currency] || currency + ' ') + price.toFixed(2);
}

function escapeCSV(val: string | number | boolean): string {
  if (val === null || val === undefined) return '';
  const str = String(val).replace(/"/g, '""');
  return str.includes(',') || str.includes('"') || str.includes('\n')
    ? `"${str}"`
    : str;
}

export default function ResultsView({ books, pagesScraped, searchUrl }: ResultsViewProps) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: books.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 80,
    overscan: 10,
  });

  const downloadCSV = useCallback(() => {
    if (books.length === 0) return;

    const headers = [
      'asin',
      'title',
      'price',
      'currency',
      'rating',
      'reviews_count',
      'url',
    ];
    const csvContent = [
      headers.join(','),
      ...books.map((book) =>
        [
          escapeCSV(book.asin),
          escapeCSV(book.title),
          book.price,
          book.currency,
          book.rating,
          book.reviews_count,
          escapeCSV(book.url),
        ].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    const url = window.URL.createObjectURL(blob);

    const timestamp = new Date()
      .toISOString()
      .replace(/[:.]/g, '-')
      .slice(0, 19);
    const filename = `amazon_books_${timestamp}.csv`;

    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();

    setTimeout(() => {
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    }, 100);
  }, [books]);

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-xl">
      <h2 className="text-xl font-semibold text-white flex items-center gap-3 mb-8">
        <span className="text-2xl">📊</span>
        Scraping Results
      </h2>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-6 mb-8">
        <div className="bg-slate-800/50 rounded-xl p-6 text-center border border-slate-700">
          <div className="text-4xl font-bold text-green-400">
            {books.length.toLocaleString()}
          </div>
          <div className="text-sm text-slate-400 mt-2">Books Found</div>
        </div>
        <div className="bg-slate-800/50 rounded-xl p-6 text-center border border-slate-700">
          <div className="text-4xl font-bold text-purple-400">
            {pagesScraped}
          </div>
          <div className="text-sm text-slate-400 mt-2">Pages Scraped</div>
        </div>
      </div>

      {/* Search URL Display */}
      {searchUrl && (
        <div className="mb-8">
          <p className="text-sm text-slate-400 mb-2">Amazon Search URL:</p>
          <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
            <a
              href={searchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-400 hover:text-blue-300 break-all transition-colors"
            >
              {searchUrl}
            </a>
          </div>
        </div>
      )}

      {/* Download Button - At Top */}
      <button
        onClick={downloadCSV}
        className="w-full mb-8 py-4 px-6 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-xl hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 focus:ring-offset-slate-900 transition-all transform hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-3 text-lg shadow-lg shadow-green-500/25"
      >
        <span className="text-xl">📥</span>
        <span>Download CSV ({books.length.toLocaleString()} books)</span>
      </button>

      {/* Results Table */}
      <div className="border border-slate-700 rounded-xl overflow-hidden">
        {/* Table Header */}
        <div className="bg-slate-800/80 grid grid-cols-[120px_1fr_100px_120px_80px] text-sm font-semibold text-slate-300 border-b border-slate-700">
          <div className="px-4 py-4">ASIN</div>
          <div className="px-4 py-4">Title</div>
          <div className="px-4 py-4">Price</div>
          <div className="px-4 py-4">Rating</div>
          <div className="px-4 py-4">Link</div>
        </div>

        {/* Virtualized Rows */}
        <div
          ref={parentRef}
          className="h-[600px] overflow-auto"
          style={{ contain: 'strict' }}
        >
          <div
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {virtualizer.getVirtualItems().map((virtualRow) => {
              const book = books[virtualRow.index];
              const isEven = virtualRow.index % 2 === 0;
              return (
                <div
                  key={virtualRow.key}
                  className={`grid grid-cols-[120px_1fr_100px_120px_80px] text-sm border-b border-slate-700/50 hover:bg-purple-500/10 transition-colors absolute top-0 left-0 w-full ${
                    isEven ? 'bg-slate-800/20' : ''
                  }`}
                  style={{
                    height: `${virtualRow.size}px`,
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  <div className="px-4 py-4 flex items-center">
                    <code className="bg-purple-500/20 px-2 py-1 rounded text-xs text-purple-300 truncate max-w-[100px]">
                      {book.asin || 'N/A'}
                    </code>
                  </div>
                  <div className="px-4 py-4 flex items-center">
                    <span
                      className="text-white font-medium line-clamp-2"
                      title={book.title}
                    >
                      {book.title}
                    </span>
                  </div>
                  <div className="px-4 py-4 flex items-center text-green-400 font-bold">
                    {formatPrice(book.price, book.currency)}
                  </div>
                  <div className="px-4 py-4 flex items-center">
                    <div className="text-center">
                      <span className="text-amber-400 font-medium">
                        {book.rating > 0 ? `⭐ ${book.rating.toFixed(1)}` : '-'}
                      </span>
                      <div className="text-xs text-slate-500 mt-1">
                        ({book.reviews_count.toLocaleString()} reviews)
                      </div>
                    </div>
                  </div>
                  <div className="px-4 py-4 flex items-center">
                    {book.url ? (
                      <a
                        href={book.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-2 bg-gradient-to-r from-purple-500 to-indigo-500 text-white text-xs font-semibold rounded-lg hover:opacity-80 transition-opacity"
                      >
                        View ↗
                      </a>
                    ) : (
                      <span className="text-slate-500 text-xs">-</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
