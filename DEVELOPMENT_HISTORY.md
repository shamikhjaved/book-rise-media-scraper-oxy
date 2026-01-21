# Project Development Journey & Technical Context

> **Note for AI Agents & Developers**: This file serves as the "Memory" of the project. It details the decision-making process, challenges faced, and the current limitation logic. Use this to instantly understand the state of the codebase.

## 1. Project Overview
**Goal**: Create a web-based Amazon Book Scraper that allows users to search, filter, and download book data as CSV.
**Core Philosophy**: "Client-Side Orchestration." To keep costs low and avoid complex backend infrastructure, the browser (Client) acts as the scraper manager, while a lightweight Node.js server acts merely as a proxy to the scraping provider (Oxylabs).
**Key Technologies**: 
*   **Backend**: Node.js, Express (Proxy only, no DB).
*   **Frontend**: Vanilla JS, HTML5, CSS3.
*   **Scraping Provider**: Oxylabs (URL Source / "Amazon Search" Actor).

## 2. Infrastructure Evolution
### Phase 1: Direct API (Attempted)
*   Initially considered complex server-side parsing.
*   **Decision**: Moved to Oxylabs' "URL Source" mode. We construct the Amazon URL in the browser (mimicking a real user's search) and send that *exact URL* to Oxylabs. This guarantees that whatever the user filters on Amazon (Price, Rating, Prime), Oxylabs sees exactly the same.

### Phase 2: Author Logic Refinement
*   **Issue**: Amazon's HTML structure for authors is inconsistent (sometimes in `byline`, sometimes `author`, sometimes linked).
*   **Fix**: We simplified the logic. We grab the default `author` field provided by Oxylabs. We also restored the "Author" input field in the UI to allow users to filter *before* scraping, rather than trying to filter *after* scraping.

### Phase 3: CSV Download Stability
*   **Issue**: Users reported "unopenable" CSV files.
*   **Cause**: The initial implementation used a complex `Blob` method with a BOM (Byte Order Mark) for Excel compatibility, which caused issues in some browsers and Google Sheets.
*   **Fix**: 
    1.  Reverted to a standard `Blob` generation without BOM.
    2.  Implemented **Cache Busting** (`?v=2` in `index.html`) to ensure the browser loads the new logic.
    3.  Uses `click()` simulation on a hidden `<a>` tag for robust downloading.

## 3. Current Limitations (And Why)
### The "20 Page Limit"
*   **Observation**: The scraper is capped/recommended at ~20 pages per run.
*   **Reason**: Since the *Browser* is the manager, asking for 100 pages means opening 100 concurrent network requests. This triggers browser rate-limiting or crashes the tab.
*   **Solution for Scaling**: If the user needs 1000+ pages, the backend MUST be switched to a Cloud Actor (like Apify) that runs asynchronously.

### Hosting Considerations
*   **Netlify/Vercel**: Not recommended for the *current* version because serverless functions have a 10s timeout, and scraping takes time.
*   **VPS (DigitalOcean/Heroku)**: Recommended if deployment is needed.

## 4. Why Oxylabs vs. Apify?
*   **Current Setup (Oxylabs)**: Best for "Session-based" scraping. You search, you wait 10s, you get results. Cheaper for small-medium volume.
*   **Alternative (Apify)**: Better for "Batch" scraping (submit job, come back in 1 hour). Costs less for massive volume (pay-per-result + subscription) but requires a backend rewrite to handle webhooks/polling.

## 5. Deployment Guide
To run this project fresh:
1.  `npm install`
2.  Set `OXYLABS_USERNAME` and `OXYLABS_PASSWORD` in `server.js` (or `.env`).
3.  `node server.js`
4.  Open `http://localhost:3000`

## 6. Project structure
*   `server.js`: The "Gatekeeper". Hides API keys. Forwards frontend requests to Oxylabs.
*   `app.js`: The "Brain". Handles form submission, generates Amazon URLs, sends requests, parses responses, and generates CSVs.
*   `index.html`: The "Face".
