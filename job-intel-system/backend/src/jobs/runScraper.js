import { scrapeRemoteOK }  from '../scrapers/remoteok.js';
import { scrapeArbeitnow } from '../scrapers/arbeitnow.js';
import { scrapeAdzuna }    from '../scrapers/adzuna.js';
import { scrapeLinkedIn }  from '../scrapers/linkedin.js';
import { scrapeSriLanka }  from '../scrapers/srilanka.js';
import { isRecent }        from '../utils/filter.js';
import { scoreJob }        from '../utils/scorer.js';
import { saveJob }         from '../services/dbService.js';
import { sendTelegramAlert } from '../services/telegram.js';

export async function runScraper() {
  console.log('Scraper started:', new Date().toISOString());
  let saved = 0, discarded = 0, duplicates = 0;

  // Run scrapers — each in its own try/catch
  // Free API scrapers run first (most reliable)
  const results = await Promise.allSettled([
    scrapeRemoteOK().catch(e => { console.error('RemoteOK failed:', e.message); return []; }),
    scrapeArbeitnow().catch(e => { console.error('Arbeitnow failed:', e.message); return []; }),
    scrapeAdzuna().catch(e => { console.error('Adzuna failed:', e.message); return []; }),
    scrapeLinkedIn().catch(e => { console.error('LinkedIn failed:', e.message); return []; }),
    scrapeSriLanka().catch(e => { console.error('SriLanka failed:', e.message); return []; }),
  ]);

  const allJobs = results
    .filter(r => r.status === 'fulfilled')
    .flatMap(r => r.value);

  console.log(`Total raw jobs collected: ${allJobs.length}`);

  for (const job of allJobs) {
    // Step 1: Time filter — skip if older than 24h
    if (!isRecent(job)) { discarded++; continue; }

    // Step 2: Score against your CV
    job.score = scoreJob(job);

    // Step 3: Discard low-scoring jobs (lowered to 3 to allow basic local matches)
    if (job.score < 3) { discarded++; continue; }

    // Step 4: Save to MongoDB (duplicates auto-skipped)
    const savedJob = await saveJob(job);
    if (!savedJob) { duplicates++; continue; }

    saved++;

    // Step 5: Alert on hot matches
    if (job.score >= 15) {
      await sendTelegramAlert(savedJob);
    }
  }

  console.log(`Scraping complete: ${saved} saved | ${discarded} discarded | ${duplicates} duplicates`);
  return { saved, discarded, duplicates };
}
