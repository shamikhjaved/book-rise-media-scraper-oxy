import { NextRequest, NextResponse } from 'next/server';
import { ApifyClient } from 'apify-client';
import { ScrapeParams } from '@/lib/types';

const client = new ApifyClient({
  token: process.env.APIFY_API_TOKEN,
});

// Build Amazon search URL based on parameters
function buildAmazonSearchUrl(params: ScrapeParams, page: number = 1): string {
  const domain = params.domain || 'com';
  const baseUrl = `https://www.amazon.${domain}/s?`;

  const urlParams = new URLSearchParams();
  urlParams.append('i', 'stripbooks');
  urlParams.append('search-alias', 'stripbooks');

  if (params.keywords) urlParams.append('field-keywords', params.keywords);
  if (params.author) urlParams.append('field-author', params.author);
  if (params.title) urlParams.append('field-title', params.title);
  if (params.isbn) urlParams.append('field-isbn', params.isbn);
  if (params.publisher) urlParams.append('field-publisher', params.publisher);
  if (params.category) urlParams.append('node', params.category);
  if (params.condition) urlParams.append('p_n_condition-type', params.condition);
  if (params.format) urlParams.append('p_n_feature_browse-bin', params.format);
  if (params.language) urlParams.append('field-language', params.language);
  if (params.sortBy) urlParams.append('sort', params.sortBy);

  // Publication date handling
  if (params.pubDateChoice && params.pubDateMonth && params.pubDateYear) {
    urlParams.append('p_46', params.pubDateChoice);
    urlParams.append('p_45', params.pubDateMonth);
    urlParams.append('p_47', params.pubDateYear);
  }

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

    const pages = Math.min(Math.max(params.pages || 1, 1), 200);

    // Build array of URLs to scrape (one per page)
    const urls: string[] = [];
    for (let page = 1; page <= pages; page++) {
      urls.push(buildAmazonSearchUrl(params, page));
    }

    // Start the Apify Actor run
    // Using junglee/amazon-crawler which is a good Amazon scraper
    const run = await client.actor('junglee/amazon-crawler').start({
      startUrls: urls.map((url) => ({ url })),
      maxItems: pages * 50, // Approximate items per page
      proxyConfiguration: {
        useApifyProxy: true,
      },
    });

    return NextResponse.json({
      runId: run.id,
      status: 'RUNNING',
      message: `Scraping started for ${pages} pages`,
    });
  } catch (error) {
    console.error('Scrape API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to start scraping' },
      { status: 500 }
    );
  }
}
