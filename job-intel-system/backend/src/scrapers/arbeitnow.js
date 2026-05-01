// FREE JSON API — no key needed, excellent structured data
import { fetchWithRetry } from './baseScraper.js';

export async function scrapeArbeitnow() {
  const jobs = [];
  try {
    const data = await fetchWithRetry('https://www.arbeitnow.com/api/job-board-api');
    const listings = data?.data || [];

    for (const job of listings) {
      if (!job.title || !job.url) continue;
      jobs.push({
        title:    job.title,
        company:  job.company_name || 'Unknown',
        link:     job.url,
        source:   'Arbeitnow',
        location: job.location || 'Remote',
        timeText: job.created_at || '',
        postedAt: job.created_at ? new Date(job.created_at * 1000) : null,
        tags:     job.tags || [],
      });
    }
    console.log(`Arbeitnow: ${jobs.length} jobs found`);
  } catch (err) {
    console.error('Arbeitnow scraper failed:', err.message);
  }
  return jobs;
}
