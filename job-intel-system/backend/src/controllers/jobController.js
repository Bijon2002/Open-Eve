import { getJobs, getStats } from '../services/dbService.js';
import { runScraper } from '../jobs/runScraper.js';

export async function getAllJobs(req, res) {
  try {
    const { tier, source, search } = req.query;
    const jobs = await getJobs({ tier, source, search });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function getJobStats(req, res) {
  try {
    const stats = await getStats();
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

export async function triggerScrape(req, res) {
  try {
    res.json({ message: 'Scrape started' }); // respond immediately
    runScraper(); // run in background — don't await here
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
