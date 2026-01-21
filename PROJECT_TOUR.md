# Project Tour & Usage Guide

## Getting Started
Once the application is running at `http://localhost:3000`:

### 1. Search & Filter
*   **Keywords**: Enter terms like "Psychology" or "Sci-Fi".
*   **Advanced Filters**: Click "Advanced Search" to filter by:
    *   Author (e.g., "Malcolm Gladwell")
    *   Publication Date (Before/After)
    *   Price Range
    *   Review Rating (4 Stars & Up)
    *   Language (English, Spanish, etc.)

### 2. Configure Scrape
*   **Pages**: Select how many pages to scrape (1-20). 
    *   *Note*: Higher page counts require a stable internet connection as pages are fetched in parallel.

### 3. View Results
*   **Real-Time Table**: Results appear instantly as they are fetched.
*   **View Source**: Click "View Amazon Search Page" to see the exact page on Amazon that is being scraped.

### 4. Export
*   **Download CSV**: Click the green button to get a formatted `.csv` file. 
*   **Compatibility**: The file opens perfectly in Excel, Numbers, and Google Sheets.

## Troubleshooting
*   **"No books found"**: Check if your search is too specific (e.g., "Romance books by Stephen King under $2 published in 1990").
*   **Network Errors**: If scraping 20 pages fails, try doing 5 or 10 at a time.
