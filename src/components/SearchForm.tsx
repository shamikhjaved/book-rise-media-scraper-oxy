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

  return (
    <div style={{
      background: 'rgba(255,255,255,0.05)',
      borderRadius: '24px',
      padding: '48px',
      border: '1px solid rgba(255,255,255,0.1)',
      backdropFilter: 'blur(20px)'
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
          <span style={{ fontSize: '36px' }}>🔍</span>
          Search Parameters
        </h2>
        <p style={{ color: '#94a3b8', marginTop: '8px', marginLeft: '52px' }}>
          Enter at least one search term to find books
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Search Terms Section */}
        <div style={{ marginBottom: '40px' }}>
          <h3 style={{
            fontSize: '12px',
            fontWeight: '600',
            color: '#94a3b8',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            marginBottom: '20px'
          }}>
            Search Terms
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '24px'
          }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#cbd5e1', marginBottom: '12px' }}>
                Keywords
              </label>
              <input
                type="text"
                name="keywords"
                placeholder="romance novels, thriller..."
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  background: 'rgba(30,41,59,0.6)',
                  border: '1px solid rgba(71,85,105,0.8)',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '16px',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#cbd5e1', marginBottom: '12px' }}>
                Author
              </label>
              <input
                type="text"
                name="author"
                placeholder="Stephen King, J.K. Rowling..."
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  background: 'rgba(30,41,59,0.6)',
                  border: '1px solid rgba(71,85,105,0.8)',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '16px',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#cbd5e1', marginBottom: '12px' }}>
                Title
              </label>
              <input
                type="text"
                name="title"
                placeholder="The Shining, Harry Potter..."
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  background: 'rgba(30,41,59,0.6)',
                  border: '1px solid rgba(71,85,105,0.8)',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '16px',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#cbd5e1', marginBottom: '12px' }}>
                ISBN
              </label>
              <input
                type="text"
                name="isbn"
                placeholder="978-0307743657"
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  background: 'rgba(30,41,59,0.6)',
                  border: '1px solid rgba(71,85,105,0.8)',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '16px',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#cbd5e1', marginBottom: '12px' }}>
                Publisher
              </label>
              <input
                type="text"
                name="publisher"
                placeholder="Penguin Books, HarperCollins..."
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  background: 'rgba(30,41,59,0.6)',
                  border: '1px solid rgba(71,85,105,0.8)',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '16px',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#cbd5e1', marginBottom: '12px' }}>
                Subject / Category
              </label>
              <select
                name="category"
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  background: 'rgba(30,41,59,0.6)',
                  border: '1px solid rgba(71,85,105,0.8)',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '16px',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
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
        <div style={{ borderTop: '1px solid rgba(71,85,105,0.5)', marginBottom: '40px' }}></div>

        {/* Filters Section */}
        <div style={{ marginBottom: '40px' }}>
          <h3 style={{
            fontSize: '12px',
            fontWeight: '600',
            color: '#94a3b8',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            marginBottom: '20px'
          }}>
            Filters
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '24px'
          }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#cbd5e1', marginBottom: '12px' }}>
                Condition
              </label>
              <select
                name="condition"
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  background: 'rgba(30,41,59,0.6)',
                  border: '1px solid rgba(71,85,105,0.8)',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '16px',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                {Object.entries(BOOK_CONDITIONS).map(([value, label]) => (
                  <option key={value} value={value} style={{ background: '#1e293b' }}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#cbd5e1', marginBottom: '12px' }}>
                Format
              </label>
              <select
                name="format"
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  background: 'rgba(30,41,59,0.6)',
                  border: '1px solid rgba(71,85,105,0.8)',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '16px',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                {Object.entries(BOOK_FORMATS).map(([value, label]) => (
                  <option key={value} value={value} style={{ background: '#1e293b' }}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#cbd5e1', marginBottom: '12px' }}>
                Language
              </label>
              <select
                name="language"
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  background: 'rgba(30,41,59,0.6)',
                  border: '1px solid rgba(71,85,105,0.8)',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '16px',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                {Object.entries(BOOK_LANGUAGES).map(([value, label]) => (
                  <option key={value} value={value} style={{ background: '#1e293b' }}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#cbd5e1', marginBottom: '12px' }}>
                Sort By
              </label>
              <select
                name="sortBy"
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  background: 'rgba(30,41,59,0.6)',
                  border: '1px solid rgba(71,85,105,0.8)',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '16px',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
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
        <div style={{ marginBottom: '40px' }}>
          <h3 style={{
            fontSize: '12px',
            fontWeight: '600',
            color: '#94a3b8',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            marginBottom: '20px'
          }}>
            Publication Date (Optional)
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '24px',
            maxWidth: '600px'
          }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#cbd5e1', marginBottom: '12px' }}>
                Date Type
              </label>
              <select
                name="pubDateChoice"
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  background: 'rgba(30,41,59,0.6)',
                  border: '1px solid rgba(71,85,105,0.8)',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '16px',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                {Object.entries(PUB_DATE_OPTIONS).map(([value, label]) => (
                  <option key={value} value={value} style={{ background: '#1e293b' }}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#cbd5e1', marginBottom: '12px' }}>
                Month
              </label>
              <select
                name="pubDateMonth"
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  background: 'rgba(30,41,59,0.6)',
                  border: '1px solid rgba(71,85,105,0.8)',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '16px',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                {Object.entries(MONTHS).map(([value, label]) => (
                  <option key={value} value={value} style={{ background: '#1e293b' }}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#cbd5e1', marginBottom: '12px' }}>
                Year
              </label>
              <input
                type="number"
                name="pubDateYear"
                placeholder="2024"
                min="1900"
                max="2030"
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  background: 'rgba(30,41,59,0.6)',
                  border: '1px solid rgba(71,85,105,0.8)',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '16px',
                  outline: 'none'
                }}
              />
            </div>
          </div>
        </div>

        {/* Divider */}
        <div style={{ borderTop: '1px solid rgba(71,85,105,0.5)', marginBottom: '40px' }}></div>

        {/* Scraping Options Section */}
        <div style={{ marginBottom: '40px' }}>
          <h3 style={{
            fontSize: '12px',
            fontWeight: '600',
            color: '#94a3b8',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            marginBottom: '20px'
          }}>
            Scraping Options
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '24px',
            maxWidth: '600px'
          }}>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#cbd5e1', marginBottom: '12px' }}>
                Pages to Scrape
              </label>
              <input
                type="number"
                name="pages"
                min="1"
                max="200"
                defaultValue="1"
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  background: 'rgba(30,41,59,0.6)',
                  border: '1px solid rgba(71,85,105,0.8)',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '16px',
                  outline: 'none'
                }}
              />
              <p style={{ fontSize: '14px', color: '#64748b', marginTop: '12px' }}>
                Each page has ~16-20 books. Maximum: 200 pages.
              </p>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#cbd5e1', marginBottom: '12px' }}>
                Amazon Marketplace
              </label>
              <select
                name="domain"
                style={{
                  width: '100%',
                  padding: '16px 20px',
                  background: 'rgba(30,41,59,0.6)',
                  border: '1px solid rgba(71,85,105,0.8)',
                  borderRadius: '12px',
                  color: 'white',
                  fontSize: '16px',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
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
            padding: '20px 32px',
            background: 'linear-gradient(to right, #9333ea, #6366f1, #3b82f6)',
            color: 'white',
            fontWeight: '600',
            fontSize: '18px',
            borderRadius: '16px',
            border: 'none',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            opacity: isLoading ? 0.5 : 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '16px',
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
        input::placeholder, select::placeholder {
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
      `}</style>
    </div>
  );
}
