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
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl hover:border-white/20 transition-all">
      <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-6">
        <span className="text-xl">🔍</span>
        Search Parameters
      </h2>

      <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Keywords
            </label>
            <input
              type="text"
              name="keywords"
              placeholder="e.g., romance novels"
              className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Author
            </label>
            <input
              type="text"
              name="author"
              placeholder="e.g., Stephen King"
              className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Title
            </label>
            <input
              type="text"
              name="title"
              placeholder="e.g., The Shining"
              className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              ISBN(s)
            </label>
            <input
              type="text"
              name="isbn"
              placeholder="e.g., 978-0307743657"
              className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Publisher
            </label>
            <input
              type="text"
              name="publisher"
              placeholder="e.g., Penguin Books"
              className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Subject (Category)
            </label>
            <select
              name="category"
              className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all appearance-none cursor-pointer"
            >
              {Object.entries(BOOK_CATEGORIES).map(([value, label]) => (
                <option key={value} value={value} className="bg-slate-800">
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Condition
            </label>
            <select
              name="condition"
              className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all appearance-none cursor-pointer"
            >
              {Object.entries(BOOK_CONDITIONS).map(([value, label]) => (
                <option key={value} value={value} className="bg-slate-800">
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Format
            </label>
            <select
              name="format"
              className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all appearance-none cursor-pointer"
            >
              {Object.entries(BOOK_FORMATS).map(([value, label]) => (
                <option key={value} value={value} className="bg-slate-800">
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Language
            </label>
            <select
              name="language"
              className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all appearance-none cursor-pointer"
            >
              {Object.entries(BOOK_LANGUAGES).map(([value, label]) => (
                <option key={value} value={value} className="bg-slate-800">
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Publication Date
            </label>
            <div className="grid grid-cols-3 gap-2">
              <select
                name="pubDateChoice"
                className="px-3 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all appearance-none cursor-pointer text-sm"
              >
                {Object.entries(PUB_DATE_OPTIONS).map(([value, label]) => (
                  <option key={value} value={value} className="bg-slate-800">
                    {label}
                  </option>
                ))}
              </select>
              <select
                name="pubDateMonth"
                className="px-3 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all appearance-none cursor-pointer text-sm"
              >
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
                className="px-3 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Sort Results By
            </label>
            <select
              name="sortBy"
              className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all appearance-none cursor-pointer"
            >
              {Object.entries(SORT_OPTIONS).map(([value, label]) => (
                <option key={value} value={value} className="bg-slate-800">
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Pages to Scrape
              </label>
              <input
                type="number"
                name="pages"
                min="1"
                max="200"
                defaultValue="1"
                className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Marketplace
              </label>
              <select
                name="domain"
                className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all appearance-none cursor-pointer"
              >
                {Object.entries(AMAZON_DOMAINS).map(([value, label]) => (
                  <option key={value} value={value} className="bg-slate-800">
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Submit Button - Full Width */}
        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4 px-6 bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 text-white font-semibold rounded-lg hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-3 text-lg shadow-lg shadow-purple-500/25"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Scraping in progress...</span>
              </>
            ) : (
              <>
                <span>🚀</span>
                <span>Scrape Books</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
