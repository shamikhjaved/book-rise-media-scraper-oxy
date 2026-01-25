'use client';

import { useRef, useCallback } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Book } from '@/lib/types';

interface ResultsViewProps {
  books: Book[];
  pagesScraped: number;
  searchUrl?: string;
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
      'rating',
      'reviews_count',
    ];
    const csvContent = [
      headers.join(','),
      ...books.map((book) =>
        [
          escapeCSV(book.asin),
          escapeCSV(book.title),
          escapeCSV(book.url),
          book.rating,
          book.reviews_count,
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
      padding: 'clamp(24px, 5vw, 48px)'
    }}>
      {/* Section Header */}
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{
          fontSize: 'clamp(22px, 4vw, 28px)',
          fontWeight: '600',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap'
        }}>
          <span style={{ fontSize: 'clamp(28px, 5vw, 36px)' }}>📊</span>
          Scraping Results
        </h2>
        <p style={{ color: '#94a3b8', marginTop: '8px', fontSize: '14px' }}>
          Your scraped book data is ready
        </p>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid" style={{
        display: 'grid',
        gap: 'clamp(16px, 3vw, 32px)',
        marginBottom: '32px'
      }}>
        <div style={{
          background: 'linear-gradient(135deg, rgba(34,197,94,0.1), rgba(16,185,129,0.05))',
          borderRadius: '16px',
          padding: 'clamp(20px, 4vw, 32px)',
          textAlign: 'center',
          border: '1px solid rgba(34,197,94,0.2)'
        }}>
          <div style={{ fontSize: 'clamp(32px, 6vw, 48px)', fontWeight: 'bold', color: '#4ade80', marginBottom: '8px' }}>
            {books.length.toLocaleString()}
          </div>
          <div style={{ fontSize: 'clamp(14px, 2vw, 16px)', color: '#94a3b8' }}>Books Found</div>
        </div>
        <div style={{
          background: 'linear-gradient(135deg, rgba(168,85,247,0.1), rgba(99,102,241,0.05))',
          borderRadius: '16px',
          padding: 'clamp(20px, 4vw, 32px)',
          textAlign: 'center',
          border: '1px solid rgba(168,85,247,0.2)'
        }}>
          <div style={{ fontSize: 'clamp(32px, 6vw, 48px)', fontWeight: 'bold', color: '#c084fc', marginBottom: '8px' }}>
            {pagesScraped}
          </div>
          <div style={{ fontSize: 'clamp(14px, 2vw, 16px)', color: '#94a3b8' }}>Pages Scraped</div>
        </div>
      </div>

      {/* Search URL Display */}
      {searchUrl && (
        <div style={{ marginBottom: '32px' }}>
          <p style={{ fontSize: '14px', fontWeight: '500', color: '#94a3b8', marginBottom: '12px' }}>
            Source URL
          </p>
          <div style={{
            background: 'rgba(30,41,59,0.4)',
            borderRadius: '12px',
            padding: '16px',
            border: '1px solid rgba(51,65,85,0.5)',
            overflowX: 'auto'
          }}>
            <a
              href={searchUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontSize: '13px',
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
          padding: 'clamp(16px, 3vw, 20px) 24px',
          marginBottom: '32px',
          background: 'linear-gradient(to right, #16a34a, #059669)',
          color: 'white',
          fontWeight: '600',
          fontSize: 'clamp(16px, 2.5vw, 18px)',
          borderRadius: '16px',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '12px',
          boxShadow: '0 20px 40px rgba(22, 163, 74, 0.3)'
        }}
      >
        <span style={{ fontSize: '24px' }}>📥</span>
        <span>Download CSV ({books.length.toLocaleString()} books)</span>
      </button>

      {/* Results Table - Desktop */}
      <div className="desktop-table" style={{
        border: '1px solid rgba(51,65,85,0.5)',
        borderRadius: '16px',
        overflow: 'hidden'
      }}>
        {/* Table Header */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '130px 1fr 160px 90px',
          background: 'rgba(30,41,59,0.6)',
          fontSize: '14px',
          fontWeight: '600',
          color: '#cbd5e1',
          borderBottom: '1px solid rgba(51,65,85,0.5)'
        }}>
          <div style={{ padding: '16px 20px' }}>ASIN</div>
          <div style={{ padding: '16px 20px' }}>Title</div>
          <div style={{ padding: '16px 20px' }}>Rating</div>
          <div style={{ padding: '16px 20px' }}>Link</div>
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
                    gridTemplateColumns: '130px 1fr 160px 90px',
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
                  <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center' }}>
                    <code style={{
                      background: 'rgba(168,85,247,0.2)',
                      padding: '6px 10px',
                      borderRadius: '8px',
                      fontSize: '11px',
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
                  <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center' }}>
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
                  <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center' }}>
                    <div>
                      <span style={{ color: '#fbbf24', fontWeight: '600' }}>
                        {book.rating > 0 ? `⭐ ${book.rating.toFixed(1)}` : '-'}
                      </span>
                      <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>
                        {book.reviews_count.toLocaleString()} reviews
                      </div>
                    </div>
                  </div>
                  <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center' }}>
                    {book.url ? (
                      <a
                        href={book.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          padding: '8px 14px',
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

      {/* Mobile Cards View */}
      <div className="mobile-cards" style={{ display: 'none' }}>
        <div style={{
          maxHeight: '600px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
          {books.slice(0, 50).map((book, index) => (
            <div
              key={book.asin || index}
              style={{
                background: 'rgba(30,41,59,0.4)',
                borderRadius: '12px',
                padding: '16px',
                border: '1px solid rgba(51,65,85,0.5)'
              }}
            >
              <div style={{
                fontSize: '14px',
                fontWeight: '600',
                color: 'white',
                marginBottom: '12px',
                lineHeight: '1.4'
              }}>
                {book.title}
              </div>
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '12px',
                alignItems: 'center',
                marginBottom: '12px'
              }}>
                <code style={{
                  background: 'rgba(168,85,247,0.2)',
                  padding: '4px 8px',
                  borderRadius: '6px',
                  fontSize: '11px',
                  color: '#d8b4fe',
                  fontFamily: 'monospace'
                }}>
                  {book.asin || 'N/A'}
                </code>
                <span style={{ color: '#fbbf24', fontWeight: '600', fontSize: '14px' }}>
                  {book.rating > 0 ? `⭐ ${book.rating.toFixed(1)}` : '-'}
                </span>
                <span style={{ fontSize: '12px', color: '#64748b' }}>
                  {book.reviews_count.toLocaleString()} reviews
                </span>
              </div>
              {book.url && (
                <a
                  href={book.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-block',
                    padding: '8px 16px',
                    background: 'linear-gradient(to right, #9333ea, #6366f1)',
                    color: 'white',
                    fontSize: '12px',
                    fontWeight: '600',
                    borderRadius: '8px',
                    textDecoration: 'none'
                  }}
                >
                  View on Amazon ↗
                </a>
              )}
            </div>
          ))}
          {books.length > 50 && (
            <div style={{
              textAlign: 'center',
              padding: '16px',
              color: '#94a3b8',
              fontSize: '14px'
            }}>
              Showing 50 of {books.length.toLocaleString()} books. Download CSV for full list.
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .stats-grid {
          grid-template-columns: repeat(2, 1fr);
        }
        .desktop-table {
          display: block;
        }
        .mobile-cards {
          display: none !important;
        }

        @media (max-width: 768px) {
          .stats-grid {
            grid-template-columns: 1fr;
          }
          .desktop-table {
            display: none !important;
          }
          .mobile-cards {
            display: block !important;
          }
        }
      `}</style>
    </div>
  );
}
