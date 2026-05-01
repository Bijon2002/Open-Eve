import express from 'express';
import { getAllJobs, getJobStats, triggerScrape } from '../controllers/jobController.js';

const router = express.Router();

router.get('/',        getAllJobs);    // GET  /api/jobs
router.get('/stats',   getJobStats);  // GET  /api/jobs/stats
router.post('/scrape', triggerScrape);// POST /api/jobs/scrape

export default router;
