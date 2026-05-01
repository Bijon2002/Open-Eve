import { getBrowser, randomDelay } from './baseScraper.js';

const SEARCHES = [
  'full stack developer react node remote',
  'mern stack developer',
  'junior software engineer javascript remote',
  'react developer remote',
  'node.js developer remote',
  'laravel developer remote',
];

export async function scrapeLinkedIn() {
  const jobs = [];
  let browser;
  try {
    browser = await getBrowser();
    const page = await browser.newPage();

    // Set realistic viewport and user agent
    await page.setViewport({ width: 1920, height: 1080 });
    await page.setExtraHTTPHeaders({ 'Accept-Language': 'en-US,en;q=0.9' });

    for (const query of SEARCHES) {
      try {
        const encoded = encodeURIComponent(query);
        const url = `https://www.linkedin.com/jobs/search/?keywords=${encoded}&f_TPR=r86400&f_WT=2`;
        // f_TPR=r86400 = last 24 hours | f_WT=2 = remote

        await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
        await randomDelay();

        // Scroll to load more jobs
        await page.evaluate(() => window.scrollBy(0, 2000));
        await randomDelay();

        const extracted = await page.evaluate(() => {
          const cards = document.querySelectorAll('.job-search-card');
          return Array.from(cards).map(card => ({
            title:   card.querySelector('.base-search-card__title')?.textContent?.trim() || '',
            company: card.querySelector('.base-search-card__subtitle')?.textContent?.trim() || '',
            link:    card.querySelector('a')?.href || '',
            location: card.querySelector('.job-search-card__location')?.textContent?.trim() || '',
            timeText: card.querySelector('time')?.getAttribute('datetime') || '',
          }));
        });

        jobs.push(...extracted.filter(j => j.title && j.link));
        await randomDelay();
      } catch (err) {
        console.error(`LinkedIn search '${query}' failed:`, err.message);
      }
    }
    console.log(`LinkedIn: ${jobs.length} jobs found`);
  } catch (err) {
    console.error('LinkedIn scraper failed:', err.message);
  } finally {
    if (browser) await browser.close();
  }
  return jobs.map(j => ({ ...j, source: 'LinkedIn', tags: [] }));
}
