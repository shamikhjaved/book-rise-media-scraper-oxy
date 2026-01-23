import { NextRequest, NextResponse } from 'next/server';
import { ApifyClient } from 'apify-client';
import { Book } from '@/lib/types';

const client = new ApifyClient({
  token: process.env.APIFY_API_TOKEN,
});

// Extended interface to handle various field names from different scrapers
interface ApifyItem {
  // Common identifiers
  asin?: string;
  ASIN?: string;
  productAsin?: string;

  // Title variations
  title?: string;
  productTitle?: string;
  name?: string;

  // Price variations
  price?: { value?: number; currency?: string } | number | string;
  productPrice?: number | string;
  currentPrice?: number | string;

  // Rating variations
  rating?: number;
  stars?: number;
  productRating?: number;

  // Review count variations
  reviewsCount?: number;
  reviews_count?: number;
  numberOfReviews?: number;
  reviewCount?: number;
  totalReviews?: number;

  // URL variations
  url?: string;
  productUrl?: string;
  link?: string;
  detailPageURL?: string;

  // Image variations
  image?: string;
  thumbnailImage?: string;
  imageUrl?: string;
  productImage?: string;

  // Boolean flags
  isBestSeller?: boolean;
  best_seller?: boolean;
  bestSeller?: boolean;
  isPrime?: boolean;
  is_prime?: boolean;
  prime?: boolean;
  isSponsored?: boolean;
  is_sponsored?: boolean;
  sponsored?: boolean;
  isAmazonsChoice?: boolean;
  is_amazons_choice?: boolean;
  amazonsChoice?: boolean;

  // Other fields
  brand?: string;
  manufacturer?: string;
  salesVolume?: string;
  sales_volume?: string;
  originalPrice?: number;
  price_strikethrough?: number;
  listPrice?: number | string;
}

function parseApifyItem(item: ApifyItem): Book | null {
  // Get ASIN from various possible field names
  const asin = item.asin || item.ASIN || item.productAsin || '';

  // Get title from various possible field names
  const title = item.title || item.productTitle || item.name || '';

  // Skip if no title (ASIN can be empty for some results)
  if (!title) return null;

  // Handle different price formats
  let price = 0;
  let currency = 'USD';

  const priceValue = item.price || item.productPrice || item.currentPrice;

  if (typeof priceValue === 'object' && priceValue !== null) {
    price = priceValue.value || 0;
    currency = priceValue.currency || 'USD';
  } else if (typeof priceValue === 'number') {
    price = priceValue;
  } else if (typeof priceValue === 'string') {
    const priceMatch = priceValue.match(/[\d.]+/);
    if (priceMatch) price = parseFloat(priceMatch[0]);
    if (priceValue.includes('$')) currency = 'USD';
    else if (priceValue.includes('£')) currency = 'GBP';
    else if (priceValue.includes('€')) currency = 'EUR';
    else if (priceValue.includes('₹')) currency = 'INR';
  }

  // Get rating
  const rating = item.rating || item.stars || item.productRating || 0;

  // Get review count
  const reviewsCount = item.reviewsCount || item.reviews_count ||
    item.numberOfReviews || item.reviewCount || item.totalReviews || 0;

  // Get URL
  const url = item.url || item.productUrl || item.link || item.detailPageURL || '';

  // Get image URL
  const imageUrl = item.image || item.thumbnailImage || item.imageUrl || item.productImage || '';

  return {
    asin,
    title,
    price,
    currency,
    rating: typeof rating === 'number' ? rating : parseFloat(rating) || 0,
    reviews_count: typeof reviewsCount === 'number' ? reviewsCount : parseInt(reviewsCount) || 0,
    url,
    url_image: imageUrl,
    best_seller: item.isBestSeller || item.best_seller || item.bestSeller || false,
    is_prime: item.isPrime || item.is_prime || item.prime || false,
    is_sponsored: item.isSponsored || item.is_sponsored || item.sponsored || false,
    is_amazons_choice: item.isAmazonsChoice || item.is_amazons_choice || item.amazonsChoice || false,
    manufacturer: item.brand || item.manufacturer || '',
    sales_volume: item.salesVolume || item.sales_volume || '',
    price_strikethrough: item.originalPrice || item.price_strikethrough ||
      (typeof item.listPrice === 'number' ? item.listPrice : 0),
  };
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const runId = searchParams.get('runId');

    if (!runId) {
      return NextResponse.json({ error: 'runId is required' }, { status: 400 });
    }

    if (!process.env.APIFY_API_TOKEN) {
      return NextResponse.json(
        { error: 'APIFY_API_TOKEN not configured' },
        { status: 500 }
      );
    }

    // Get run info
    const run = await client.run(runId).get();

    if (!run) {
      return NextResponse.json({ error: 'Run not found' }, { status: 404 });
    }

    const response: {
      status: string;
      progress?: number;
      itemCount?: number;
      books?: Book[];
      totalBooks?: number;
      error?: string;
    } = {
      status: run.status,
    };

    // Get real-time item count from dataset (works even while running)
    try {
      const datasetInfo = await client.dataset(run.defaultDatasetId).get();
      if (datasetInfo) {
        response.itemCount = datasetInfo.itemCount || 0;
      }
    } catch {
      // Dataset might not be ready yet, that's okay
      response.itemCount = 0;
    }

    // If still running, return progress and item count
    if (run.status === 'RUNNING') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const stats = run.stats as any;
      if (stats) {
        const finished = stats.requestsFinished ?? stats.pagesFinished ?? 0;
        const total = stats.requestsTotal ?? stats.pagesTotal ?? 1;
        response.progress = Math.round((finished / Math.max(total, 1)) * 100);
      }
      return NextResponse.json(response);
    }

    // If failed or aborted
    if (run.status === 'FAILED' || run.status === 'ABORTED') {
      response.error = `Scraping ${run.status.toLowerCase()}`;
      return NextResponse.json(response);
    }

    // If succeeded, fetch results from dataset
    if (run.status === 'SUCCEEDED') {
      const dataset = await client.dataset(run.defaultDatasetId).listItems();
      const items = dataset.items as ApifyItem[];

      const books: Book[] = [];
      const seenAsins = new Set<string>();

      for (const item of items) {
        const book = parseApifyItem(item);
        if (book) {
          // Deduplicate by ASIN if available
          if (book.asin) {
            if (!seenAsins.has(book.asin)) {
              seenAsins.add(book.asin);
              books.push(book);
            }
          } else {
            // No ASIN, add anyway (deduplicate by title)
            const titleKey = book.title.toLowerCase().trim();
            if (!seenAsins.has(titleKey)) {
              seenAsins.add(titleKey);
              books.push(book);
            }
          }
        }
      }

      response.books = books;
      response.totalBooks = books.length;
    }

    return NextResponse.json(response);
  } catch (error) {
    console.error('Status API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to get status' },
      { status: 500 }
    );
  }
}
