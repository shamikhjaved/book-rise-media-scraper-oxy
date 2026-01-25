'use client';

import { ScrapeParams, AMAZON_DOMAINS, BOOK_CATEGORIES, BOOK_CONDITIONS, BOOK_FORMATS, BOOK_LANGUAGES, SORT_OPTIONS, MONTHS, PUB_DATE_OPTIONS } from '@/lib/types';

interface SearchFormProps {
  onSubmit: (params: ScrapeParams) => void;
  isLoading: boolean;
}

export default function SearchForm({ onSubmit, isLoading }: SearchFormProps) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const params: ScrapeParams = {
      keywords: formData.get('keywords') as string || '',
      author: formData.get('author') as string || '',
      title: formData.get('title') as string || '',
      isbn: formData.get('isbn') as string || '',
      publisher: formData.get('publisher') as string || '',
      category: formData.get('category') as string || '',
      condition: formData.get('condition') as string || '',
      format: formData.get('format') as string || '',
      language: formData.get('language') as string || '',
      pubDateChoice: formData.get('pubDateChoice') as string || '',
      pubDateMonth: formData.get('pubDateMonth') as string || '',
      pubDateYear: formData.get('pubDateYear') as string || '',
      sortBy: formData.get('sortBy') as string || 'relevancerank',
      pages: parseInt(formData.get('pages') as string) || 1,
      domain: formData.get('domain') as string || 'com',
    };

    onSubmit(params);
  };

  // Shared input styles
  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '16px 20px',
    background: 'rgba(30,41,59,0.6)',
    border: '1px solid rgba(71,85,105,0.8)',
    borderRadius: '12px',
    color: 'white',
    fontSize: '16px',
    outline: 'none',
    boxSizing: 'border-box',
  };

  // Select styles with extra right padding for dropdown arrow
  const selectStyle: React.CSSProperties = {
    ...inputStyle,
    paddingRight: '48px',
    cursor: 'pointer',
    appearance: 'none',
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'right 16px center',
    backgroundSize: '20px',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '14px',
    fontWeight: '500',
    color: '#cbd5e1',
    marginBottom: '12px',
  };

  const sectionTitleStyle: React.CSSProperties = {
    fontSize: '12px',
    fontWeight: '600',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    marginBottom: '20px',
  };

  return (
    <div style={{
      background: 'rgba(255,255,255,0.05)',
      borderRadius: '24px',
      padding: 'clamp(24px, 5vw, 48px)',
      border: '1px solid rgba(255,255,255,0.1)',
      backdropFilter: 'blur(20px)'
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
          <span style={{ fontSize: 'clamp(28px, 5vw, 36px)' }}>🔍</span>
          Search Parameters
        </h2>
        <p style={{ color: '#94a3b8', marginTop: '8px', marginLeft: '0', fontSize: '14px' }}>
          Enter at least one search term to find books
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Search Terms Section */}
        <div style={{ marginBottom: '32px' }}>
          <h3 style={sectionTitleStyle}>Search Terms</h3>
          <div className="search-grid" style={{
            display: 'grid',
            gap: '20px'
          }}>
            <div>
              <label style={labelStyle}>Keywords</label>
              <input
                type="text"
                name="keywords"
                placeholder="romance novels, thriller..."
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Author</label>
              <input
                type="text"
                name="author"
                placeholder="Stephen King, J.K. Rowling..."
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Title</label>
              <input
                type="text"
                name="title"
                placeholder="The Shining, Harry Potter..."
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>ISBN</label>
              <input
                type="text"
                name="isbn"
                placeholder="978-0307743657"
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Publisher</label>
              <input
                type="text"
                name="publisher"
                placeholder="Penguin Books, HarperCollins..."
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Subject / Category</label>
              <select name="category" style={selectStyle}>
                {Object.entries(BOOK_CATEGORIES).map(([value, label]) => (
                  <option key={value} value={value} style={{ background: '#1e293b' }}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div style={{ borderTop: '1px solid rgba(71,85,105,0.5)', marginBottom: '32px' }}></div>

        {/* Filters Section */}
        <div style={{ marginBottom: '32px' }}>
          <h3 style={sectionTitleStyle}>Filters</h3>
          <div className="filters-grid" style={{
            display: 'grid',
            gap: '20px'
          }}>
            <div>
              <label style={labelStyle}>Condition</label>
              <select name="condition" style={selectStyle}>
                {Object.entries(BOOK_CONDITIONS).map(([value, label]) => (
                  <option key={value} value={value} style={{ background: '#1e293b' }}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={labelStyle}>Format</label>
              <select name="format" style={selectStyle}>
                {Object.entries(BOOK_FORMATS).map(([value, label]) => (
                  <option key={value} value={value} style={{ background: '#1e293b' }}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={labelStyle}>Language</label>
              <select name="language" style={selectStyle}>
                {Object.entries(BOOK_LANGUAGES).map(([value, label]) => (
                  <option key={value} value={value} style={{ background: '#1e293b' }}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={labelStyle}>Sort By</label>
              <select name="sortBy" style={selectStyle}>
                {Object.entries(SORT_OPTIONS).map(([value, label]) => (
                  <option key={value} value={value} style={{ background: '#1e293b' }}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Publication Date Section */}
        <div style={{ marginBottom: '32px' }}>
          <h3 style={sectionTitleStyle}>Publication Date (Optional)</h3>
          <div className="pubdate-grid" style={{
            display: 'grid',
            gap: '20px'
          }}>
            <div>
              <label style={labelStyle}>Date Type</label>
              <select name="pubDateChoice" style={selectStyle}>
                {Object.entries(PUB_DATE_OPTIONS).map(([value, label]) => (
                  <option key={value} value={value} style={{ background: '#1e293b' }}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Month</label>
              <select name="pubDateMonth" style={selectStyle}>
                {Object.entries(MONTHS).map(([value, label]) => (
                  <option key={value} value={value} style={{ background: '#1e293b' }}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Year</label>
              <input
                type="number"
                name="pubDateYear"
                placeholder="2024"
                min="1900"
                max="2030"
                style={inputStyle}
              />
            </div>
          </div>
        </div>

        {/* Divider */}
        <div style={{ borderTop: '1px solid rgba(71,85,105,0.5)', marginBottom: '32px' }}></div>

        {/* Scraping Options Section */}
        <div style={{ marginBottom: '32px' }}>
          <h3 style={sectionTitleStyle}>Scraping Options</h3>
          <div className="scrape-grid" style={{
            display: 'grid',
            gap: '20px'
          }}>
            <div>
              <label style={labelStyle}>Pages to Scrape</label>
              <input
                type="number"
                name="pages"
                min="1"
                max="200"
                defaultValue="1"
                style={inputStyle}
              />
              <p style={{ fontSize: '13px', color: '#64748b', marginTop: '10px' }}>
                Each page has ~16-20 books. Maximum: 200 pages.
              </p>
            </div>
            <div>
              <label style={labelStyle}>Amazon Marketplace</label>
              <select name="domain" style={selectStyle}>
                {Object.entries(AMAZON_DOMAINS).map(([value, label]) => (
                  <option key={value} value={value} style={{ background: '#1e293b' }}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          style={{
            width: '100%',
            padding: 'clamp(16px, 3vw, 20px) 24px',
            background: 'linear-gradient(to right, #9333ea, #6366f1, #3b82f6)',
            color: 'white',
            fontWeight: '600',
            fontSize: 'clamp(16px, 2.5vw, 18px)',
            borderRadius: '16px',
            border: 'none',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            opacity: isLoading ? 0.5 : 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            boxShadow: '0 20px 40px rgba(147, 51, 234, 0.3)',
            transition: 'all 0.2s'
          }}
        >
          {isLoading ? (
            <>
              <svg style={{ width: '24px', height: '24px', animation: 'spin 1s linear infinite' }} viewBox="0 0 24 24" fill="none">
                <circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Scraping in progress...</span>
            </>
          ) : (
            <>
              <span style={{ fontSize: '24px' }}>🚀</span>
              <span>Start Scraping</span>
            </>
          )}
        </button>
      </form>

      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        input::placeholder {
          color: #64748b;
        }
        input:focus, select:focus {
          border-color: rgba(139, 92, 246, 0.5);
          box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.2);
        }
        button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 24px 48px rgba(147, 51, 234, 0.4);
        }

        /* Responsive grid layouts */
        .search-grid {
          grid-template-columns: repeat(3, 1fr);
        }
        .filters-grid {
          grid-template-columns: repeat(4, 1fr);
        }
        .pubdate-grid {
          grid-template-columns: repeat(3, 1fr);
          max-width: 700px;
        }
        .scrape-grid {
          grid-template-columns: repeat(2, 1fr);
          max-width: 700px;
        }

        /* Tablet */
        @media (max-width: 1024px) {
          .search-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .filters-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .pubdate-grid {
            grid-template-columns: repeat(3, 1fr);
          }
          .scrape-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        /* Mobile */
        @media (max-width: 640px) {
          .search-grid {
            grid-template-columns: 1fr;
          }
          .filters-grid {
            grid-template-columns: 1fr;
          }
          .pubdate-grid {
            grid-template-columns: 1fr;
          }
          .scrape-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
