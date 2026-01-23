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
      'url',
      'price',
      'currency',
      'price_strikethrough',
      'rating',
      'reviews_count',
      'url_image',
      'best_seller',
      'is_prime',
      'is_sponsored',
      'is_amazons_choice',
      'manufacturer',
      'sales_volume',
    ];
    const csvContent = [
      headers.join(','),
      ...books.map((book) =>
        [
          escapeCSV(book.asin),
          escapeCSV(book.title),
          escapeCSV(book.url),
          book.price,
          book.currency,
          book.price_strikethrough || '',
          book.rating,
          book.reviews_count,
          escapeCSV(book.url_image || ''),
          book.best_seller ? 'Yes' : 'No',
          book.is_prime ? 'Yes' : 'No',
          book.is_sponsored ? 'Yes' : 'No',
          book.is_amazons_choice ? 'Yes' : 'No',
          escapeCSV(book.manufacturer || ''),
          escapeCSV(book.sales_volume || ''),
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
    <div style={{
      background: 'rgba(255,255,255,0.05)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: '24px',
      padding: '48px'
    }}>
      {/* Section Header */}
      <div style={{ marginBottom: '40px' }}>
        <h2 style={{
          fontSize: '28px',
          fontWeight: '600',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          <span style={{ fontSize: '36px' }}>📊</span>
          Scraping Results
        </h2>
        <p style={{ color: '#94a3b8', marginTop: '8px', marginLeft: '52px' }}>
          Your scraped book data is ready
        </p>
      </div>

      {/* Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '32px',
        marginBottom: '40px'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, rgba(34,197,94,0.1), rgba(16,185,129,0.05))',
          borderRadius: '16px',
          padding: '32px',
          textAlign: 'center',
          border: '1px solid rgba(34,197,94,0.2)'
        }}>
          <div style={{ fontSize: '48px', fontWeight: 'bold', color: '#4ade80', marginBottom: '12px' }}>
            {books.length.toLocaleString()}
          </div>
          <div style={{ fontSize: '16px', color: '#94a3b8' }}>Books Found</div>
        </div>
        <div style={{
          background: 'linear-gradient(135deg, rgba(168,85,247,0.1), rgba(99,102,241,0.05))',
          borderRadius: '16px',
          padding: '32px',
          textAlign: 'center',
          border: '1px solid rgba(168,85,247,0.2)'
        }}>
          <div style={{ fontSize: '48px', fontWeight: 'bold', color: '#c084fc', marginBottom: '12px' }}>
            {pagesScraped}
          </div>
          <div style={{ fontSize: '16px', color: '#94a3b8' }}>Pages Scraped</div>
        </div>
      </div>

      {/* Search URL Display */}
      {searchUrl && (
        <div style={{ marginBottom: '40px' }}>
          <p style={{ fontSize: '14px', fontWeight: '500', color: '#94a3b8', marginBottom: '12px' }}>
            Source URL
          </p>
          <div style={{
            background: 'rgba(30,41,59,0.4)',
            borderRadius: '12px',
            padding: '20px',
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
        </div>
      )}

      {/* Download Button */}
      <button
        onClick={downloadCSV}
        style={{
          width: '100%',
          padding: '20px 32px',
          marginBottom: '40px',
          background: 'linear-gradient(to right, #16a34a, #059669)',
          color: 'white',
          fontWeight: '600',
          fontSize: '18px',
          borderRadius: '16px',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          boxShadow: '0 20px 40px rgba(22, 163, 74, 0.3)'
        }}
      >
        <span style={{ fontSize: '24px' }}>📥</span>
        <span>Download CSV ({books.length.toLocaleString()} books)</span>
      </button>

      {/* Results Table */}
      <div style={{
        border: '1px solid rgba(51,65,85,0.5)',
        borderRadius: '16px',
        overflow: 'hidden'
      }}>
        {/* Table Header */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '130px 1fr 110px 140px 90px',
          background: 'rgba(30,41,59,0.6)',
          fontSize: '14px',
          fontWeight: '600',
          color: '#cbd5e1',
          borderBottom: '1px solid rgba(51,65,85,0.5)'
        }}>
          <div style={{ padding: '20px' }}>ASIN</div>
          <div style={{ padding: '20px' }}>Title</div>
          <div style={{ padding: '20px' }}>Price</div>
          <div style={{ padding: '20px' }}>Rating</div>
          <div style={{ padding: '20px' }}>Link</div>
        </div>

        {/* Virtualized Rows */}
        <div
          ref={parentRef}
          style={{ height: '650px', overflow: 'auto', contain: 'strict' }}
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
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '130px 1fr 110px 140px 90px',
                    fontSize: '14px',
                    borderBottom: '1px solid rgba(51,65,85,0.3)',
                    background: isEven ? 'rgba(30,41,59,0.2)' : 'rgba(30,41,59,0.05)',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: `${virtualRow.size}px`,
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  <div style={{ padding: '20px', display: 'flex', alignItems: 'center' }}>
                    <code style={{
                      background: 'rgba(168,85,247,0.2)',
                      padding: '6px 12px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#d8b4fe',
                      fontFamily: 'monospace',
                      maxWidth: '110px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {book.asin || 'N/A'}
                    </code>
                  </div>
                  <div style={{ padding: '20px', display: 'flex', alignItems: 'center' }}>
                    <span
                      style={{
                        color: 'white',
                        fontWeight: '500',
                        overflow: 'hidden',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        lineHeight: '1.4'
                      }}
                      title={book.title}
                    >
                      {book.title}
                    </span>
                  </div>
                  <div style={{
                    padding: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    color: '#4ade80',
                    fontWeight: 'bold',
                    fontSize: '16px'
                  }}>
                    {formatPrice(book.price, book.currency)}
                  </div>
                  <div style={{ padding: '20px', display: 'flex', alignItems: 'center' }}>
                    <div>
                      <span style={{ color: '#fbbf24', fontWeight: '600' }}>
                        {book.rating > 0 ? `⭐ ${book.rating.toFixed(1)}` : '-'}
                      </span>
                      <div style={{ fontSize: '12px', color: '#64748b', marginTop: '6px' }}>
                        {book.reviews_count.toLocaleString()} reviews
                      </div>
                    </div>
                  </div>
                  <div style={{ padding: '20px', display: 'flex', alignItems: 'center' }}>
                    {book.url ? (
                      <a
                        href={book.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          padding: '10px 16px',
                          background: 'linear-gradient(to right, #9333ea, #6366f1)',
                          color: 'white',
                          fontSize: '12px',
                          fontWeight: '600',
                          borderRadius: '8px',
                          textDecoration: 'none'
                        }}
                      >
                        View ↗
                      </a>
                    ) : (
                      <span style={{ color: '#64748b', fontSize: '12px' }}>-</span>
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
