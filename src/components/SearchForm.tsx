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

  const inputClass = "w-full h-14 px-5 bg-slate-800/60 border border-slate-600/80 rounded-xl text-white text-base placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 focus:bg-slate-800/80 transition-all duration-200";
  const selectClass = "w-full h-14 px-5 bg-slate-800/60 border border-slate-600/80 rounded-xl text-white text-base focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 focus:bg-slate-800/80 transition-all duration-200 appearance-none cursor-pointer";
  const labelClass = "block text-sm font-medium text-slate-300 mb-3";

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-10 lg:p-12 shadow-2xl">
      {/* Section Header */}
      <div className="mb-10">
        <h2 className="text-2xl font-semibold text-white flex items-center gap-4">
          <span className="text-3xl">🔍</span>
          Search Parameters
        </h2>
        <p className="text-slate-400 mt-2 ml-12">Enter at least one search term to find books</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-10">
        {/* Primary Search Fields */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-5">Search Terms</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
            <div>
              <label className={labelClass}>Keywords</label>
              <input
                type="text"
                name="keywords"
                placeholder="romance novels, thriller..."
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Author</label>
              <input
                type="text"
                name="author"
                placeholder="Stephen King, J.K. Rowling..."
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Title</label>
              <input
                type="text"
                name="title"
                placeholder="The Shining, Harry Potter..."
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>ISBN</label>
              <input
                type="text"
                name="isbn"
                placeholder="978-0307743657"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Publisher</label>
              <input
                type="text"
                name="publisher"
                placeholder="Penguin Books, HarperCollins..."
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Subject / Category</label>
              <select name="category" className={selectClass}>
                {Object.entries(BOOK_CATEGORIES).map(([value, label]) => (
                  <option key={value} value={value} className="bg-slate-800">
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-slate-700/50"></div>

        {/* Filter Options */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-5">Filters</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6">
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
              <label className={labelClass}>Sort By</label>
              <select name="sortBy" className={selectClass}>
                {Object.entries(SORT_OPTIONS).map(([value, label]) => (
                  <option key={value} value={value} className="bg-slate-800">
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Publication Date */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-5">Publication Date (Optional)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-2xl">
            <div>
              <label className={labelClass}>Date Type</label>
              <select name="pubDateChoice" className={selectClass}>
                {Object.entries(PUB_DATE_OPTIONS).map(([value, label]) => (
                  <option key={value} value={value} className="bg-slate-800">
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Month</label>
              <select name="pubDateMonth" className={selectClass}>
                {Object.entries(MONTHS).map(([value, label]) => (
                  <option key={value} value={value} className="bg-slate-800">
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Year</label>
              <input
                type="number"
                name="pubDateYear"
                placeholder="2024"
                min="1900"
                max="2030"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-slate-700/50"></div>

        {/* Scraping Options */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-5">Scraping Options</h3>
          <div className="grid md:grid-cols-2 gap-x-8 gap-y-6 max-w-2xl">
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
              <p className="text-sm text-slate-500 mt-3">
                Each page has ~16-20 books. Maximum: 200 pages.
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
        </div>

        {/* Submit Button */}
        <div className="pt-6">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-16 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white font-semibold rounded-2xl hover:from-purple-500 hover:via-indigo-500 hover:to-blue-500 focus:outline-none focus:ring-4 focus:ring-purple-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-4 text-lg shadow-xl shadow-purple-900/30"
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
                <span>Start Scraping</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
