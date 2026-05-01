import { fetchWithRetry } from './baseScraper.js';

const ADZUNA_BASE = 'https://api.adzuna.com/v1/api/jobs';

// Search multiple countries for remote + Sri Lanka roles
const SEARCHES = [
  { country: 'gb', what: 'full stack developer react node', where: 'remote' },
  { country: 'gb', what: 'mern stack developer', where: '' },
  { country: 'gb', what: 'junior software engineer javascript', where: 'remote' },
  { country: 'gb', what: 'react developer remote', where: '' },
  { country: 'us', what: 'full stack developer mern remote', where: '' },
];

export async function scrapeAdzuna() {
  const jobs = [];
  const APP_ID  = process.env.ADZUNA_APP_ID;
  const API_KEY = process.env.ADZUNA_API_KEY;

  if (!APP_ID || !API_KEY) {
    console.warn('Adzuna API keys missing — skipping');
    return jobs;
  }

  for (const search of SEARCHES) {
    try {
      const url = `${ADZUNA_BASE}/${search.country}/search/1`
        + `?app_id=${APP_ID}&app_key=${API_KEY}`
        + `&results_per_page=20&what=${encodeURIComponent(search.what)}`
        + `&where=${encodeURIComponent(search.where)}&content-type=application/json`;

      const data = await fetchWithRetry(url);
      const listings = data?.results || [];

      for (const job of listings) {
        jobs.push({
          title:    job.title,
          company:  job.company?.display_name || 'Unknown',
          link:     job.redirect_url,
          source:   'Adzuna',
          location: job.location?.display_name || 'Unknown',
          timeText: job.created,
          postedAt: job.created ? new Date(job.created) : null,
          tags:     job.category?.label ? [job.category.label] : [],
        });
      }
      await new Promise(r => setTimeout(r, 1000)); // respect rate limit
    } catch (err) {
      console.error(`Adzuna search '${search.what}' failed:`, err.message);
    }
  }
  console.log(`Adzuna: ${jobs.length} jobs found`);
  return jobs;
}
