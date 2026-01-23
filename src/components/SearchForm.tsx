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

  const inputClass = "w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all";
  const selectClass = "w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all appearance-none cursor-pointer";
  const labelClass = "block text-sm font-medium text-slate-300 mb-2";

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-xl">
      <h2 className="text-xl font-semibold text-white flex items-center gap-3 mb-8">
        <span className="text-2xl">🔍</span>
        Search Parameters
      </h2>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Text Search Fields */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <label className={labelClass}>Keywords *</label>
            <input
              type="text"
              name="keywords"
              placeholder="e.g., romance novels"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Author</label>
            <input
              type="text"
              name="author"
              placeholder="e.g., Stephen King"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Title</label>
            <input
              type="text"
              name="title"
              placeholder="e.g., The Shining"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>ISBN(s)</label>
            <input
              type="text"
              name="isbn"
              placeholder="e.g., 978-0307743657"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Publisher</label>
            <input
              type="text"
              name="publisher"
              placeholder="e.g., Penguin Books"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Subject (Category)</label>
            <select name="category" className={selectClass}>
              {Object.entries(BOOK_CATEGORIES).map(([value, label]) => (
                <option key={value} value={value} className="bg-slate-800">
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filter Fields */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <label className={labelClass}>Condition</label>
            <select name="condition" className={selectClass}>
              {Object.entries(BOOK_CONDITIONS).map(([value, label]) => (
                <option key={value} value={value} className="bg-slate-800">
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Format</label>
            <select name="format" className={selectClass}>
              {Object.entries(BOOK_FORMATS).map(([value, label]) => (
                <option key={value} value={value} className="bg-slate-800">
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Language</label>
            <select name="language" className={selectClass}>
              {Object.entries(BOOK_LANGUAGES).map(([value, label]) => (
                <option key={value} value={value} className="bg-slate-800">
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass}>Sort Results By</label>
            <select name="sortBy" className={selectClass}>
              {Object.entries(SORT_OPTIONS).map(([value, label]) => (
                <option key={value} value={value} className="bg-slate-800">
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Publication Date */}
        <div>
          <label className={labelClass}>Publication Date (Optional)</label>
          <div className="grid grid-cols-3 gap-4 max-w-lg">
            <select name="pubDateChoice" className={selectClass}>
              {Object.entries(PUB_DATE_OPTIONS).map(([value, label]) => (
                <option key={value} value={value} className="bg-slate-800">
                  {label}
                </option>
              ))}
            </select>
            <select name="pubDateMonth" className={selectClass}>
              {Object.entries(MONTHS).map(([value, label]) => (
                <option key={value} value={value} className="bg-slate-800">
                  {label}
                </option>
              ))}
            </select>
            <input
              type="number"
              name="pubDateYear"
              placeholder="Year"
              min="1900"
              max="2030"
              className={inputClass}
            />
          </div>
        </div>

        {/* Scraping Options */}
        <div className="grid md:grid-cols-2 gap-6 max-w-lg">
          <div>
            <label className={labelClass}>Pages to Scrape</label>
            <input
              type="number"
              name="pages"
              min="1"
              max="200"
              defaultValue="1"
              className={inputClass}
            />
            <p className="text-xs text-slate-500 mt-2">
              Each page contains ~16-20 books. Max: 200 pages.
            </p>
          </div>
          <div>
            <label className={labelClass}>Amazon Marketplace</label>
            <select name="domain" className={selectClass}>
              {Object.entries(AMAZON_DOMAINS).map(([value, label]) => (
                <option key={value} value={value} className="bg-slate-800">
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Submit Button */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-5 px-6 bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 text-white font-bold rounded-xl hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-3 text-xl shadow-lg shadow-purple-500/25"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Scraping in progress...</span>
              </>
            ) : (
              <>
                <span className="text-2xl">🚀</span>
                <span>Scrape Books</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
