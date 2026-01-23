import { NextRequest, NextResponse } from 'next/server';
import { ApifyClient } from 'apify-client';
import { Book } from '@/lib/types';

const client = new ApifyClient({
  token: process.env.APIFY_API_TOKEN,
});

interface ApifyItem {
  asin?: string;
  title?: string;
  price?: { value?: number; currency?: string } | number | string;
  rating?: number;
  reviewsCount?: number;
  reviews_count?: number;
  url?: string;
  image?: string;
  thumbnailImage?: string;
  isBestSeller?: boolean;
  best_seller?: boolean;
  isPrime?: boolean;
  is_prime?: boolean;
  isSponsored?: boolean;
  is_sponsored?: boolean;
  isAmazonsChoice?: boolean;
  is_amazons_choice?: boolean;
  brand?: string;
  manufacturer?: string;
  salesVolume?: string;
  sales_volume?: string;
  originalPrice?: number;
  price_strikethrough?: number;
}

function parseApifyItem(item: ApifyItem): Book | null {
  if (!item.asin && !item.title) return null;

  // Handle different price formats from various scrapers
  let price = 0;
  let currency = 'USD';

  if (typeof item.price === 'object' && item.price !== null) {
    price = item.price.value || 0;
    currency = item.price.currency || 'USD';
  } else if (typeof item.price === 'number') {
    price = item.price;
  } else if (typeof item.price === 'string') {
    const priceMatch = item.price.match(/[\d.]+/);
    if (priceMatch) price = parseFloat(priceMatch[0]);
    if (item.price.includes('$')) currency = 'USD';
    else if (item.price.includes('£')) currency = 'GBP';
    else if (item.price.includes('€')) currency = 'EUR';
  }

  return {
    asin: item.asin || '',
    title: item.title || '',
    price,
    currency,
    rating: item.rating || 0,
    reviews_count: item.reviewsCount || item.reviews_count || 0,
    url: item.url || '',
    url_image: item.image || item.thumbnailImage || '',
    best_seller: item.isBestSeller || item.best_seller || false,
    is_prime: item.isPrime || item.is_prime || false,
    is_sponsored: item.isSponsored || item.is_sponsored || false,
    is_amazons_choice: item.isAmazonsChoice || item.is_amazons_choice || false,
    manufacturer: item.brand || item.manufacturer || '',
    sales_volume: item.salesVolume || item.sales_volume || '',
    price_strikethrough: item.originalPrice || item.price_strikethrough || 0,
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
      books?: Book[];
      totalBooks?: number;
      error?: string;
    } = {
      status: run.status,
    };

    // If still running, return progress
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
        if (book && book.asin && !seenAsins.has(book.asin)) {
          seenAsins.add(book.asin);
          books.push(book);
        } else if (book && !book.asin) {
          // Some items might not have ASIN but still be valid
          books.push(book);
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
