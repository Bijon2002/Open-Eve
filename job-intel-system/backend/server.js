import app from './src/app.js';
import { connectDB } from './src/config/db.js';
import './src/jobs/cron.js'; // start cron on server boot
import 'dotenv/config';

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log('Cron scheduler active');
  });
});
