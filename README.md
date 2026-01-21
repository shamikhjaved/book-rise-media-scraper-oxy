# Amazon Book Scraper

A professional web application for searching, scraping, and exporting Amazon book data using the Oxylabs API.

## Features

- **Advanced Search**: Filter by keywords, author, title, ISBN, publisher, subject, condition, format, language, and publication date.
- **Accurate Sorting**: Sort results by "Publication Date", "Price", "Review Rank", and more.
- **Multi-Page Scraping**: Automatically scrapes multiple pages of results in parallel for efficiency.
- **Smart Aggregation**: Removes duplicate books based on ASIN to ensure a clean dataset.
- **CSV Export**: One-click export to `.csv` with Excel compatibility (UTF-8 BOM included).
- **Responsive UI**: Modern, glassmorphism-inspired design that works on desktop and mobile.

## Setup

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Configure Credentials**:
    Open `server.js` and set your Oxylabs Username and Password:
    ```javascript
    const OXYLABS_USERNAME = 'your_username';
    const OXYLABS_PASSWORD = 'your_password';
    ```

3.  **Start Server**:
    ```bash
    node server.js
    ```

4.  **Open Application**:
    Visit `http://localhost:3000` in your browser.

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
