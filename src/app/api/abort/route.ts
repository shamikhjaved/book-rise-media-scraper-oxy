import { NextRequest, NextResponse } from 'next/server';
import { ApifyClient } from 'apify-client';

const client = new ApifyClient({
  token: process.env.APIFY_API_TOKEN,
});

export async function POST(request: NextRequest) {
  try {
    const { runId } = await request.json();

    if (!runId) {
      return NextResponse.json({ error: 'runId is required' }, { status: 400 });
    }

    if (!process.env.APIFY_API_TOKEN) {
      return NextResponse.json(
        { error: 'APIFY_API_TOKEN not configured' },
        { status: 500 }
      );
    }

    // Abort the run
    await client.run(runId).abort();

    return NextResponse.json({
      success: true,
      message: 'Scraping aborted successfully',
    });
  } catch (error) {
    console.error('Abort API error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to abort scraping' },
      { status: 500 }
    );
  }
}
