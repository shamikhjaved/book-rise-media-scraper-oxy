/**
 * Amazon Book Scraper - Frontend Application
 * Handles form, API calls, and CSV export
 */

// ===== DOM Elements =====
const scrapeForm = document.getElementById('scrapeForm');
const scrapeBtn = document.getElementById('scrapeBtn');
const loadingState = document.getElementById('loadingState');
const errorState = document.getElementById('errorState');
const errorMessage = document.getElementById('errorMessage');
const retryBtn = document.getElementById('retryBtn');
const resultsCard = document.getElementById('resultsCard');
const resultsBody = document.getElementById('resultsBody');
const searchUrlLink = document.getElementById('searchUrlLink');
const totalBooksEl = document.getElementById('totalBooks');
const pagesScrapedEl = document.getElementById('pagesScraped');
const downloadBtn = document.getElementById('downloadBtn');

// ===== State =====
let scrapedBooks = [];

// ===== API Endpoint (proxy server) =====
const API_ENDPOINT = '/scrape';

// ===== Event Listeners =====
scrapeForm.addEventListener('submit', handleScrape);
retryBtn.addEventListener('click', resetUI);
downloadBtn.addEventListener('click', downloadCSV);

// Attach event listeners to all form inputs
const formInputs = scrapeForm.querySelectorAll('input, select');

/**
 * Build the Amazon search URL based on form inputs
 * This mimics the logic of the Amazon Advanced Search form
 */
function buildAmazonUrl(formData, page = 1) {
    const domain = formData.get('domain') || 'com';
    const baseUrl = `https://www.amazon.${domain}/s?`;

    const params = new URLSearchParams();
    params.append('i', 'stripbooks'); // Search only in Books
    params.append('search-alias', 'stripbooks');
    params.append('unfiltered', '1');
    params.append('Adv-Srch-Books-Submit.x', '0');
    params.append('Adv-Srch-Books-Submit.y', '0');

    // Add all field values from the form
    for (const [key, value] of formData.entries()) {
        if (value && value.trim() !== '' && key !== 'domain' && key !== 'pages') {
            params.append(key, value);
        }
    }

    // Handle pagination
    if (page > 1) {
        params.append('page', page);
    }

    return baseUrl + params.toString();
}

function buildOxylabsPayload(amazonUrl) {
    return {
        source: 'amazon',
        url: amazonUrl,
        parse: true,
        user_agent_type: 'desktop',
        render: 'html'
    };
}

/**
 * Main scrape handler
 * Scrapes multiple pages in parallel
 */
async function handleScrape(event) {
    event.preventDefault();

    const formData = new FormData(scrapeForm);
    const totalPages = parseInt(formData.get('pages'), 10) || 1;

    showLoading();
    scrapedBooks = [];
    let pagesFinished = 0;

    try {
        // Create an array of fetch promises for each page
        const scrapePromises = [];

        for (let p = 1; p <= totalPages; p++) {
            const amazonUrl = buildAmazonUrl(formData, p);
            const payload = buildOxylabsPayload(amazonUrl);

            const promise = fetch(API_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            })
                .then(async (res) => {
                    const data = await res.json();
                    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

                    const pageBooks = parseBookResults(data);
                    scrapedBooks = [...scrapedBooks, ...pageBooks]; // Add to master list

                    pagesFinished++;
                    updateLoadingText(`Scraped ${pagesFinished} of ${totalPages} pages...`);
                    return pageBooks;
                });

            scrapePromises.push(promise);
        }

        // Wait for all pages to complete
        await Promise.all(scrapePromises);

        if (scrapedBooks.length === 0) {
            showError('No books found. Please check your keywords or date range.');
            return;
        }

        // Remove duplicates based on ASIN
        const seen = new Set();
        scrapedBooks = scrapedBooks.filter(book => {
            if (!book.asin) return true;
            const duplicate = seen.has(book.asin);
            seen.add(book.asin);
            return !duplicate;
        });

        displayResults(scrapedBooks, totalPages, buildAmazonUrl(formData, 1));

    } catch (error) {
        console.error('Scraping error:', error);
        showError(error.message || 'An error occurred during multi-page scraping.');
    }
}

/**
 * Parse API response
 */
function parseBookResults(data) {
    const books = [];
    if (!data.results || !data.results[0]?.content?.results) return books;

    const content = data.results[0].content;
    const resultTypes = ['organic', 'paid', 'suggested'];

    resultTypes.forEach((type) => {
        const items = content.results[type] || [];
        items.forEach((item, index) => {
            // Reconstruct absolute URL
            let fullUrl = item.url || '';
            if (fullUrl && fullUrl.startsWith('/')) {
                const domain = document.getElementById('domain').value || 'com';
                fullUrl = `https://www.amazon.${domain}${fullUrl}`;
            }



            books.push({
                result_type: type,
                asin: item.asin || '',
                title: item.title || '',
                price: item.price || 0,
                currency: item.currency || 'USD',
                rating: item.rating || 0,
                reviews_count: item.reviews_count || 0,
                url: fullUrl,
                url_image: item.url_image || '',
                best_seller: item.best_seller || false,
                is_prime: item.is_prime || false,
                is_sponsored: item.is_sponsored || false,
                is_amazons_choice: item.is_amazons_choice || false,

                manufacturer: item.manufacturer || '',
                sales_volume: item.sales_volume || '',
                price_strikethrough: item.price_strikethrough || 0
            });
        });
    });

    return books;
}

/**
 * Update the loading state text
 */
function updateLoadingText(text) {
    const loadingP = loadingState.querySelector('p');
    if (loadingP) loadingP.textContent = text;
}

/**
 * Display results
 */
function displayResults(books, pagesRequested, amazonUrl) {
    totalBooksEl.textContent = books.length;
    pagesScrapedEl.textContent = pagesRequested;
    
    // Update Source URL
    if (amazonUrl) {
        searchUrlLink.href = amazonUrl;
        searchUrlLink.style.display = 'inline-block';
    } else {
        searchUrlLink.style.display = 'none';
    }

    resultsBody.innerHTML = '';

    const previewBooks = books.slice(0, 15);
    previewBooks.forEach(book => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><code>${book.asin}</code></td>
            <td class="book-title-cell">
                <div class="book-title">${escapeHtml(book.title)}</div>
            </td>

            <td class="price-cell">${formatPrice(book.price, book.currency)}</td>
            <td class="rating-cell">
                ${book.rating > 0 ? '⭐ ' + book.rating.toFixed(1) : '-'}
                <div style="font-size: 0.8em; color: var(--text-muted);">(${book.reviews_count.toLocaleString()})</div>
            </td>
            <td>
                <a href="${book.url}" target="_blank" class="view-link">View ↗</a>
            </td>
        `;
        resultsBody.appendChild(row);
    });

    if (books.length > 15) {
        const moreRow = document.createElement('tr');
        moreRow.innerHTML = `<td colspan="6" style="text-align: center; color: var(--text-muted); font-style: italic;">... and ${books.length - 15} more books found</td>`;
        resultsBody.appendChild(moreRow);
    }

    hideLoading();
    resultsCard.classList.remove('hidden');
}

/**
 * CSV download logic
 */
function downloadCSV() {
    if (scrapedBooks.length === 0) {
        console.warn('No book data to download');
        return;
    }

    // Headers
    const headers = ['asin', 'title', 'price', 'currency', 'rating', 'reviews_count', 'url'];
    const csvContent = [
        headers.join(','),
        ...scrapedBooks.map(book => [
            book.asin,
            escapeCSV(book.title),
            book.price,
            book.currency,
            book.rating,
            book.reviews_count,
            escapeCSV(book.url)
        ].join(','))
    ].join('\n');

    // Create a Blob (most reliable for all file sizes)
    // Note: No BOM added to ensure compatibility with all readers including Google Sheets
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8' });
    
    // Create download link
    const link = document.createElement('a');
    const url = window.URL.createObjectURL(blob);
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `amazon_books_${timestamp}.csv`;

    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    
    // Prompt download
    link.click();
    
    // Clean up
    setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    }, 100);
}

// ===== UI State =====
function showLoading() {
    scrapeBtn.disabled = true;
    updateLoadingText('Starting scrape...');
    loadingState.classList.remove('hidden');
    resultsCard.classList.add('hidden');
    errorState.classList.add('hidden');
}

function hideLoading() {
    scrapeBtn.disabled = false;
    loadingState.classList.add('hidden');
}

function showError(msg) {
    hideLoading();
    errorMessage.textContent = msg;
    errorState.classList.remove('hidden');
}

function resetUI() {
    errorState.classList.add('hidden');
    scrapeBtn.disabled = false;
}

// ===== Utilities =====
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function escapeCSV(val) {
    if (!val) return '';
    const str = String(val).replace(/"/g, '""');
    return (str.includes(',') || str.includes('"') || str.includes('\n')) ? `"${str}"` : str;
}

function formatPrice(price, currency) {
    if (!price || price === 0) return '-';
    const symbols = { 'USD': '$', 'GBP': '£' };
    return (symbols[currency] || currency + ' ') + price.toFixed(2);
}
