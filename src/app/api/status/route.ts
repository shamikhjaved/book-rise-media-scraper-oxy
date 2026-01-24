import { NextRequest, NextResponse } from 'next/server';
import { ApifyClient } from 'apify-client';
import { Book } from '@/lib/types';

const client = new ApifyClient({
  token: process.env.APIFY_API_TOKEN,
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseApifyItem(item: any): Book | null {
  // Log first item for debugging (only in development)
  if (process.env.NODE_ENV === 'development') {
    console.log('Raw Apify item:', JSON.stringify(item, null, 2));
  }

  // Get ASIN from various possible field names
  const asin = item.asin || item.ASIN || item.productAsin || item.productId ||
    item.product_id || item.id || '';

  // Get title from various possible field names
  const title = item.title || item.productTitle || item.product_title ||
    item.name || item.productName || item.product_name || '';

  // Skip if no title
  if (!title) return null;

  // Handle different price formats
  let price = 0;
  let currency = 'USD';

  // Try multiple price field names - filter out empty strings
  const priceValue = [
    item.price, item.productPrice, item.product_price,
    item.currentPrice, item.current_price, item.salePrice, item.sale_price
  ].find(v => v !== undefined && v !== null && v !== '');

  if (typeof priceValue === 'object' && priceValue !== null) {
    price = priceValue.value || priceValue.amount || 0;
    currency = priceValue.currency || priceValue.currencyCode || 'USD';
  } else if (typeof priceValue === 'number') {
    price = priceValue;
  } else if (typeof priceValue === 'string' && priceValue.trim() !== '') {
    // Extract numeric value from string like "$19.99" or "19.99 USD"
    const priceMatch = priceValue.match(/[\d,.]+/);
    if (priceMatch) {
      price = parseFloat(priceMatch[0].replace(/,/g, ''));
    }
    // Detect currency from string
    if (priceValue.includes('$')) currency = 'USD';
    else if (priceValue.includes('£')) currency = 'GBP';
    else if (priceValue.includes('€')) currency = 'EUR';
    else if (priceValue.includes('₹')) currency = 'INR';
    else if (priceValue.includes('¥')) currency = 'JPY';
  }

  // Get rating - try multiple field names (check for non-empty strings)
  let rating = item.rating_stars || item.rating || item.stars || item.productRating ||
    item.product_rating || item.averageRating || item.average_rating ||
    item.starRating || item.star_rating || 0;

  // Handle rating as string (e.g., "4.5 out of 5 stars" or "4.5")
  if (typeof rating === 'string' && rating.trim() !== '') {
    const ratingMatch = rating.match(/[\d.]+/);
    rating = ratingMatch ? parseFloat(ratingMatch[0]) : 0;
  } else if (typeof rating === 'string') {
    rating = 0;
  }

  // Get review count - try multiple field names (check for non-empty strings)
  let reviewsCount = item.rating_count || item.reviewsCount || item.reviews_count ||
    item.reviewCount || item.review_count || item.numberOfReviews || item.number_of_reviews ||
    item.totalReviews || item.total_reviews || item.ratingCount ||
    item.ratingsCount || item.ratings_count || 0;

  // Handle review count as string (e.g., "1,234 reviews" or "1234")
  if (typeof reviewsCount === 'string') {
    const countMatch = reviewsCount.match(/[\d,]+/);
    reviewsCount = countMatch ? parseInt(countMatch[0].replace(/,/g, '')) : 0;
  }

  // Get URL - try multiple field names
  let url = item.url || item.productUrl || item.product_url || item.link ||
    item.detailPageURL || item.detail_page_url || item.productLink || item.product_link ||
    item.amazonUrl || item.amazon_url || '';

  // If URL is relative, make it absolute
  if (url && !url.startsWith('http')) {
    url = 'https://www.amazon.com' + (url.startsWith('/') ? '' : '/') + url;
  }

  // Get image URL - try multiple field names
  const imageUrl = item.image || item.thumbnailImage || item.thumbnail_image ||
    item.imageUrl || item.image_url || item.productImage || item.product_image ||
    item.mainImage || item.main_image ||
    (Array.isArray(item.images) && item.images.length > 0 ? item.images[0] : '') || '';

  // Get boolean flags with multiple variations
  const bestSeller = item.isBestSeller || item.is_best_seller || item.bestSeller ||
    item.best_seller || item.bestseller || false;

  const isPrime = item.isPrime || item.is_prime || item.prime ||
    item.primeEligible || item.prime_eligible || false;

  const isSponsored = item.isSponsored || item.is_sponsored || item.sponsored || false;

  const isAmazonsChoice = item.isAmazonsChoice || item.is_amazons_choice ||
    item.amazonsChoice || item.amazons_choice || item.amazonChoice || item.amazon_choice || false;

  // Get manufacturer/brand - filter out empty strings
  const manufacturer = [
    item.brand_name, item.brand, item.manufacturer, item.seller,
    item.brandName, item.author
  ].find(v => v && v.trim() !== '') || '';

  // Get sales volume - filter out empty strings
  const salesVolume = [
    item.recent_purchases, item.salesVolume, item.sales_volume,
    item.boughtCount, item.bought_count, item.soldCount, item.sold_count
  ].find(v => v && v.trim() !== '') || '';

  // Get original/strikethrough price
  let priceStrikethrough = 0;
  const origPrice = item.originalPrice || item.original_price || item.listPrice ||
    item.list_price || item.mrp || item.wasPrice || item.was_price ||
    item.priceStrikethrough || item.price_strikethrough;

  if (typeof origPrice === 'number') {
    priceStrikethrough = origPrice;
  } else if (typeof origPrice === 'string') {
    const priceMatch = origPrice.match(/[\d,.]+/);
    if (priceMatch) {
      priceStrikethrough = parseFloat(priceMatch[0].replace(/,/g, ''));
    }
  }

  return {
    asin,
    title,
    price,
    currency,
    rating: typeof rating === 'number' ? rating : 0,
    reviews_count: typeof reviewsCount === 'number' ? reviewsCount : 0,
    url,
    url_image: imageUrl,
    best_seller: Boolean(bestSeller),
    is_prime: Boolean(isPrime),
    is_sponsored: Boolean(isSponsored),
    is_amazons_choice: Boolean(isAmazonsChoice),
    manufacturer: String(manufacturer || ''),
    sales_volume: String(salesVolume || ''),
    price_strikethrough: priceStrikethrough,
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
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      rawSample?: any;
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
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const items = dataset.items as any[];

      // Log first raw item to help debug field names
      if (items.length > 0) {
        console.log('=== FIRST RAW ITEM FROM APIFY ===');
        console.log(JSON.stringify(items[0], null, 2));
        console.log('=================================');
        // Include raw sample in response for debugging
        response.rawSample = items[0];
      }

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
