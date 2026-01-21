# Amazon Book Scraper

A professional web application for searching, scraping, and exporting Amazon book data using the Oxylabs API.

## Features

- **Advanced Search**: Filter by keywords, author, title, ISBN, publisher, subject, condition, format, language, and publication date.
- **Accurate Sorting**: Sort results by "Publication Date", "Price", "Review Rank", and more.
- **Multi-Page Scraping**: Automatically scrapes multiple pages of results in parallel for efficiency.
- **Smart Aggregation**: Removes duplicate books based on ASIN to ensure a clean dataset.
- **CSV Export**: One-click export to `.csv` with Excel compatibility (UTF-8 BOM included).
- **Responsive UI**: Modern, glassmorphism-inspired design that works on desktop and mobile.

## Setup (Simple Guide)

**Step 1: Install Node.js**
(If you haven't already). Go to [nodejs.org](https://nodejs.org) and download/install the "LTS" version.

**Step 2: Get the Code**
Download this project folder to your computer.

**Step 3: Setup Password**
1.  Copy the file `.env.example` and rename it to `.env`.
2.  Open `.env` in a text editor.
3.  Paste your Oxylabs Username and Password inside. SAVE the file.

**Step 4: Launch!**
*   **Mac Users**: Double-click the `start.command` file.
*   **Windows Users**: Double-click `start_windows.bat` (if created) or right-click folder > "Open in Terminal" > type `node server.js`.

The app will automatically open in your browser at `http://localhost:3000`.

---
**Note for Developers**:
Standard startup still works:
```bash
npm install
node server.js
```

## How It Works

1.  **Search**: The frontend constructs a precise Amazon search URL based on your selected filters.
2.  **Proxy**: This URL is sent to the local Node.js server to handle safe API authentication.
3.  **Scrape**: The server forwards the request to Oxylabs using the `source: 'amazon'` (URL Source) parameter, ensuring exact search results are retrieved.
4.  **Parse**: The application parses the returned HTML to extract book details (Title, Author, Price, ASIN, Rating, etc.).
5.  **Export**: Data is formatted as a CSV file in the browser for immediate download.

## Project Structure

- `index.html`: Main user interface.
- `styles.css`: Visual styling and animations.
- `app.js`: Frontend logic for form handling, API communication, and data parsing.
- `server.js`: Lightweight proxy server for secure Oxylabs API requests.
