# Amazon Book Scraper

A modern Next.js web application for scraping Amazon book data using the Apify platform. Features a password-protected dashboard, advanced search filters, and virtualized results display for handling large datasets.

## Features

- **Password Protection**: Simple single-password authentication to protect your dashboard
- **Advanced Search**: Full Amazon book search parameters including:
  - Keywords, Author, Title, ISBN, Publisher
  - Category, Condition, Format, Language
  - Publication Date filtering
  - Sort options (Bestselling, Price, Rating, etc.)
  - Multiple Amazon marketplaces (US, UK, DE, FR, etc.)
- **Scalable Scraping**: Scrape up to 200 pages (~3000-4000 books) using Apify
- **Long Polling**: Asynchronous scraping with real-time progress updates
- **Virtualized Results**: Display 2000+ results without browser lag using @tanstack/react-virtual
- **CSV Export**: Download all scraped data as a CSV file
- **Modern UI**: Dark theme with glassmorphism effects, responsive design

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Scraping**: Apify SDK
- **Virtualization**: @tanstack/react-virtual

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Apify account with API token

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd book-rise-media-scraper-oxy
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env.local
```

4. Edit `.env.local` with your credentials:
```env
APIFY_API_TOKEN=your_apify_api_token_here
APP_PASSWORD=your_secret_password_here
```

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

### Production Build

```bash
npm run build
npm start
```

## Deployment

This app is ready for deployment on:
- **Vercel** (recommended)
- **Netlify**
- Any Node.js hosting platform

### Environment Variables for Production

Set these environment variables in your hosting platform:
- `APIFY_API_TOKEN`: Your Apify API token
- `APP_PASSWORD`: Password for dashboard access

## Usage

1. Navigate to the app and enter your password
2. Fill in the search parameters (at minimum, enter keywords)
3. Select the number of pages to scrape (1-200)
4. Click "Scrape Books" and wait for results
5. View results in the virtualized table
6. Download results as CSV

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.ts
│   │   │   └── logout/route.ts
│   │   ├── scrape/route.ts
│   │   └── status/route.ts
│   ├── login/page.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ErrorState.tsx
│   ├── LoadingState.tsx
│   ├── ResultsView.tsx
│   └── SearchForm.tsx
├── lib/
│   ├── auth.ts
│   └── types.ts
└── middleware.ts
```

## License

MIT

## Author

Developed by [Shamikh](https://github.com/shamikhjaved)
