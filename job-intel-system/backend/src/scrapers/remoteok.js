// FREE JSON API — no key, no puppeteer, 100% reliable
import { fetchWithRetry } from './baseScraper.js';

export async function scrapeRemoteOK() {
  const jobs = [];
  try {
    const data = await fetchWithRetry('https://remoteok.com/api');
    // First item is metadata, skip it
    const listings = Array.isArray(data) ? data.slice(1) : [];

    for (const job of listings) {
      if (!job.position || !job.url) continue;
      jobs.push({
        title:    job.position,
        company:  job.company || 'Unknown',
        link:     job.url,
        source:   'RemoteOK',
        location: 'Remote',
        timeText: job.date || '',
        postedAt: job.date ? new Date(job.date) : null,
        tags:     job.tags || [],
      });
    }
    console.log(`RemoteOK: ${jobs.length} jobs found`);
  } catch (err) {
    console.error('RemoteOK scraper failed:', err.message);
  }
  return jobs;
}
