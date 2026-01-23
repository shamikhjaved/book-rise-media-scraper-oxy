export interface Book {
  asin: string;
  title: string;
  price: number;
  currency: string;
  rating: number;
  reviews_count: number;
  url: string;
  url_image: string;
  best_seller: boolean;
  is_prime: boolean;
  is_sponsored: boolean;
  is_amazons_choice: boolean;
  manufacturer: string;
  sales_volume: string;
  price_strikethrough: number;
}

export interface ScrapeParams {
  keywords: string;
  author?: string;
  title?: string;
  isbn?: string;
  publisher?: string;
  category?: string;
  condition?: string;
  format?: string;
  language?: string;
  pubDateChoice?: string;
  pubDateMonth?: string;
  pubDateYear?: string;
  sortBy?: string;
  pages: number;
  domain: string;
}

export interface ScrapeStatus {
  status: 'RUNNING' | 'SUCCEEDED' | 'FAILED' | 'ABORTED';
  progress?: number;
  books?: Book[];
  error?: string;
  pagesScraped?: number;
}

export const AMAZON_DOMAINS: Record<string, string> = {
  'com': 'amazon.com (US)',
  'co.uk': 'amazon.co.uk (UK)',
  'de': 'amazon.de (Germany)',
  'fr': 'amazon.fr (France)',
  'it': 'amazon.it (Italy)',
  'es': 'amazon.es (Spain)',
  'ca': 'amazon.ca (Canada)',
  'in': 'amazon.in (India)',
  'com.au': 'amazon.com.au (Australia)',
  'co.jp': 'amazon.co.jp (Japan)',
  'com.mx': 'amazon.com.mx (Mexico)',
  'com.br': 'amazon.com.br (Brazil)',
};

export const BOOK_CATEGORIES: Record<string, string> = {
  '': 'All Subjects',
  '1': 'Arts & Photography',
  '2': 'Biographies & Memoirs',
  '3': 'Business & Investing',
  '4': "Children's Books",
  '5': 'Computers & Technology',
  '6': 'Cookbooks, Food & Wine',
  '48': 'Crafts, Hobbies & Home',
  '10': 'Health, Fitness & Dieting',
  '9': 'History',
  '17': 'Literature & Fiction',
  '18': 'Mystery, Thriller & Suspense',
  '3377866011': 'Politics & Social Sciences',
  '21': 'Reference',
  '22': 'Religion & Spirituality',
  '25': 'Science Fiction & Fantasy',
  '23': 'Romance',
  '26': 'Science & Math',
  '28': 'Teen & Young Adult',
  '27': 'Travel',
};

export const BOOK_CONDITIONS: Record<string, string> = {
  '': 'All Conditions',
  '1294423011': 'New',
  '1294425011': 'Used',
  '1294422011': 'Collectible',
};

export const BOOK_FORMATS: Record<string, string> = {
  '': 'All Formats',
  '2656022011': 'Paperback',
  '2656020011': 'Hardcover',
  '618073011': 'Kindle Edition',
  '1240885011': 'Audible Audio Edition',
  '2656019011': 'Board Book',
};

export const BOOK_LANGUAGES: Record<string, string> = {
  '': 'All Languages',
  'English': 'English',
  'French': 'French',
  'German': 'German',
  'Spanish': 'Spanish',
};

export const SORT_OPTIONS: Record<string, string> = {
  'relevancerank': 'Featured',
  'popularity-rank': 'Bestselling',
  'price-asc-rank': 'Price: Low to High',
  'price-desc-rank': 'Price: High to Low',
  'review-rank': 'Avg. Customer Review',
  'date-desc-rank': 'Publication Date',
};

export const MONTHS: Record<string, string> = {
  '': 'Month',
  '1': 'Jan',
  '2': 'Feb',
  '3': 'Mar',
  '4': 'Apr',
  '5': 'May',
  '6': 'Jun',
  '7': 'Jul',
  '8': 'Aug',
  '9': 'Sep',
  '10': 'Oct',
  '11': 'Nov',
  '12': 'Dec',
};

export const PUB_DATE_OPTIONS: Record<string, string> = {
  '': 'All Dates',
  'During': 'During',
  'before': 'Before',
  'After': 'After',
};
