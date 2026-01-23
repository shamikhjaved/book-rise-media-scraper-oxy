import { NextRequest, NextResponse } from 'next/server';
import { ApifyClient } from 'apify-client';
import { ScrapeParams } from '@/lib/types';

const client = new ApifyClient({
  token: process.env.APIFY_API_TOKEN,
});

// Build Amazon search URL based on parameters (exactly like original scraper)
function buildAmazonSearchUrl(params: ScrapeParams, page: number = 1): string {
  const domain = params.domain || 'com';
  const baseUrl = `https://www.amazon.${domain}/s?`;

  const urlParams = new URLSearchParams();

  // Always search in Books category
  urlParams.append('i', 'stripbooks');
  urlParams.append('search-alias', 'stripbooks');

  // Text search fields
  if (params.keywords) urlParams.append('field-keywords', params.keywords);
  if (params.author) urlParams.append('field-author', params.author);
  if (params.title) urlParams.append('field-title', params.title);
  if (params.isbn) urlParams.append('field-isbn', params.isbn);
  if (params.publisher) urlParams.append('field-publisher', params.publisher);

  // Category/Subject
  if (params.category) urlParams.append('node', params.category);

  // Condition filter
  if (params.condition) urlParams.append('p_n_condition-type', params.condition);

  // Format filter (Paperback, Kindle, etc.)
  if (params.format) urlParams.append('p_n_feature_browse-bin', params.format);

  // Language filter
  if (params.language) urlParams.append('field-language', params.language);

  // Sort order
  if (params.sortBy) urlParams.append('sort', params.sortBy);

  // Publication date handling
  if (params.pubDateChoice && params.pubDateMonth && params.pubDateYear) {
    const pubDateParam = `p_${params.pubDateChoice}`;
    const dateValue = `${params.pubDateMonth}${params.pubDateYear}`;
    urlParams.append(pubDateParam, dateValue);
  }

  // Page number
  if (page > 1) {
    urlParams.append('page', page.toString());
  }

  return baseUrl + urlParams.toString();
}

export async function POST(request: NextRequest) {
  try {
    const params: ScrapeParams = await request.json();

    if (!process.env.APIFY_API_TOKEN) {
      return NextResponse.json(
        { error: 'APIFY_API_TOKEN not configured' },
        { status: 500 }
      );
    }

    // Validate that at least one search parameter is provided
    if (!params.keywords && !params.author && !params.title && !params.isbn && !params.publisher) {
      return NextResponse.json(
        { error: 'Please enter at least one search term (Keywords, Author, Title, ISBN, or Publisher)' },
        { status: 400 }
      );
    }

    const pages = Math.min(Math.max(params.pages || 1, 1), 200);

    // Build array of URLs to scrape (one per page)
    const urls: string[] = [];
    for (let page = 1; page <= pages; page++) {
      urls.push(buildAmazonSearchUrl(params, page));
    }

    // Log the URLs for debugging
    console.log('Scraping URLs:', urls);

    // Start the Apify Actor run
    // IMPORTANT: Only send Urls, NOT Keywords - we want exact URL scraping
    const run = await client.actor('delicious_zebu/amazon-product-data-scraper').start({
      Urls: urls,
    });

    return NextResponse.json({
      runId: run.id,
      status: 'RUNNING',
      message: `Scraping started for ${pages} page(s)`,
      searchUrl: urls[0], // Return the first URL so frontend can display it
      totalUrls: urls.length,
    });
  } catch (error) {
    console.error('Scrape API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to start scraping' },
      { status: 500 }
    );
  }
}
