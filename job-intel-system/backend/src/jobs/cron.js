import cron from 'node-cron';
import { runScraper } from './runScraper.js';

// Run every day at 11:00 PM — adjust timezone as needed
cron.schedule('0 23 * * *', async () => {
  console.log('Cron triggered — starting daily job scrape');
  await runScraper();
}, { timezone: 'Asia/Colombo' }); // Sri Lanka timezone

console.log('Cron scheduler registered: daily at 23:00 Asia/Colombo');
