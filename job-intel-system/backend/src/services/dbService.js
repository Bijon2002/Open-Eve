import Job from '../models/Job.js';
import { getTier } from '../utils/scorer.js';

export async function saveJob(job) {
  try {
    const newJob = new Job({
      ...job,
      tier: getTier(job.score),
    });
    await newJob.save();
    return newJob;
  } catch (err) {
    if (err.code === 11000) return null; // duplicate link — skip silently
    console.error('DB save error:', err.message);
    return null;
  }
}

export async function getJobs(filters = {}) {
  const query = {};
  if (filters.tier)   query.tier   = filters.tier;
  if (filters.source) query.source = filters.source;
  if (filters.search) query.title  = { $regex: filters.search, $options: 'i' };
  return Job.find(query).sort({ score: -1, createdAt: -1 }).limit(200);
}

export async function getStats() {
  const total   = await Job.countDocuments();
  const today   = await Job.countDocuments({
    createdAt: { $gte: new Date(Date.now() - 86400000) }
  });
  const avgArr  = await Job.aggregate([{ $group: { _id: null, avg: { $avg: '$score' } } }]);
  const avgScore = avgArr[0]?.avg?.toFixed(1) || 0;
  const hot      = await Job.countDocuments({ tier: 'hot' });
  return { total, today, avgScore, hot };
}
