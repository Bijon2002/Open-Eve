import { getBrowser, randomDelay } from './baseScraper.js';

const SITES = [
  { url: 'https://topjobs.lk/applicant/vacancybycategory.jsp?categoryId=1', name: 'TopJobs', keyword: 'topjobs.lk/employer/JobAdvertismentServlet' },
  { url: 'https://xpress.jobs/Jobs/IT-Software-Web-Database-QA', name: 'XpressJobs', keyword: 'xpress.jobs/jobs/view' },
  { url: 'https://jobeka.lk/jobs/it-software-web-database-qa', name: 'JobEka', keyword: 'jobeka.lk/job' },
  { url: 'https://www.jobenvoy.com/jobs/it-software', name: 'Jobenvoy', keyword: 'jobenvoy.com/job' },
  { url: 'https://jobber.lk/category/it', name: 'Jobber', keyword: 'jobber.lk/job' }
  // Jobspola has SSL issues often, skipping to prevent crashes
];

export async function scrapeSriLanka() {
  const jobs = [];
  let browser;
  try {
    browser = await getBrowser();
    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080 });

    for (const site of SITES) {
      try {
        await page.goto(site.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await randomDelay();
        
        // Scroll to trigger lazy loaded jobs
        await page.evaluate(() => window.scrollBy(0, 2000));
        await randomDelay();

        const extracted = await page.evaluate((keyword) => {
          const links = Array.from(document.querySelectorAll('a'));
          return links.map(a => ({
            title: a.innerText?.trim()?.split('\n')[0] || a.getAttribute('title') || '',
            link: a.href,
          })).filter(j => 
            j.title.length > 5 && 
            j.link.includes(keyword) && 
            !j.title.toLowerCase().includes('click here') &&
            !j.title.toLowerCase().includes('read more')
          );
        }, site.keyword);
        
        // simple deduplication
        const unique = [];
        for (const j of extracted) {
           if (!unique.find(u => u.link === j.link)) unique.push(j);
        }

        jobs.push(...unique.map(j => ({
          title: j.title,
          company: 'Unknown',
          link: j.link,
          source: site.name,
          location: 'Sri Lanka',
          timeText: 'Today', // Generic time since it's on the front page
          tags: ['Sri Lanka'],
        })));
        
        console.log(`${site.name}: ${unique.length} jobs found`);

      } catch (err) {
        console.error(`SriLanka Scraper (${site.name}) failed:`, err.message);
      }
    }
  } catch (err) {
    console.error('SriLanka Browser failed:', err.message);
  } finally {
    if (browser) await browser.close();
  }
  return jobs;
}
