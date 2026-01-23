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
    estimateSize: () => 88,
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
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-10 lg:p-12 shadow-2xl">
      {/* Section Header */}
      <div className="mb-10">
        <h2 className="text-2xl font-semibold text-white flex items-center gap-4">
          <span className="text-3xl">📊</span>
          Scraping Results
        </h2>
        <p className="text-slate-400 mt-2 ml-12">Your scraped book data is ready</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-8 mb-10">
        <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/5 rounded-2xl p-8 text-center border border-green-500/20">
          <div className="text-5xl font-bold text-green-400 mb-3">
            {books.length.toLocaleString()}
          </div>
          <div className="text-base text-slate-400">Books Found</div>
        </div>
        <div className="bg-gradient-to-br from-purple-500/10 to-indigo-500/5 rounded-2xl p-8 text-center border border-purple-500/20">
          <div className="text-5xl font-bold text-purple-400 mb-3">
            {pagesScraped}
          </div>
          <div className="text-base text-slate-400">Pages Scraped</div>
        </div>
      </div>

      {/* Search URL Display */}
      {searchUrl && (
        <div className="mb-10">
          <p className="text-sm font-medium text-slate-400 mb-3">Source URL</p>
          <div className="bg-slate-800/40 rounded-xl p-5 border border-slate-700/50">
            <a
              href={searchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-400 hover:text-blue-300 break-all transition-colors leading-relaxed"
            >
              {searchUrl}
            </a>
          </div>
        </div>
      )}

      {/* Download Button */}
      <button
        onClick={downloadCSV}
        className="w-full h-16 mb-10 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-semibold rounded-2xl hover:from-green-500 hover:to-emerald-500 focus:outline-none focus:ring-4 focus:ring-green-500/30 transition-all duration-200 flex items-center justify-center gap-4 text-lg shadow-xl shadow-green-900/30"
      >
        <span className="text-2xl">📥</span>
        <span>Download CSV ({books.length.toLocaleString()} books)</span>
      </button>

      {/* Results Table */}
      <div className="border border-slate-700/50 rounded-2xl overflow-hidden">
        {/* Table Header */}
        <div className="bg-slate-800/60 grid grid-cols-[130px_1fr_110px_140px_90px] text-sm font-semibold text-slate-300 border-b border-slate-700/50">
          <div className="px-5 py-5">ASIN</div>
          <div className="px-5 py-5">Title</div>
          <div className="px-5 py-5">Price</div>
          <div className="px-5 py-5">Rating</div>
          <div className="px-5 py-5">Link</div>
        </div>

        {/* Virtualized Rows */}
        <div
          ref={parentRef}
          className="h-[650px] overflow-auto"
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
                  className={`grid grid-cols-[130px_1fr_110px_140px_90px] text-sm border-b border-slate-700/30 hover:bg-purple-500/10 transition-colors absolute top-0 left-0 w-full ${
                    isEven ? 'bg-slate-800/20' : 'bg-slate-800/5'
                  }`}
                  style={{
                    height: `${virtualRow.size}px`,
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  <div className="px-5 py-5 flex items-center">
                    <code className="bg-purple-500/20 px-3 py-1.5 rounded-lg text-xs text-purple-300 truncate max-w-[110px] font-mono">
                      {book.asin || 'N/A'}
                    </code>
                  </div>
                  <div className="px-5 py-5 flex items-center">
                    <span
                      className="text-white font-medium line-clamp-2 leading-snug"
                      title={book.title}
                    >
                      {book.title}
                    </span>
                  </div>
                  <div className="px-5 py-5 flex items-center text-green-400 font-bold text-base">
                    {formatPrice(book.price, book.currency)}
                  </div>
                  <div className="px-5 py-5 flex items-center">
                    <div>
                      <span className="text-amber-400 font-semibold">
                        {book.rating > 0 ? `⭐ ${book.rating.toFixed(1)}` : '-'}
                      </span>
                      <div className="text-xs text-slate-500 mt-1.5">
                        {book.reviews_count.toLocaleString()} reviews
                      </div>
                    </div>
                  </div>
                  <div className="px-5 py-5 flex items-center">
                    {book.url ? (
                      <a
                        href={book.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-xs font-semibold rounded-lg hover:from-purple-500 hover:to-indigo-500 transition-all duration-200"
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
