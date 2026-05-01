import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  title:     { type: String, required: true },
  company:   { type: String, default: 'Unknown' },
  link:      { type: String, unique: true, required: true }, // unique prevents duplicates
  source:    { type: String, required: true }, // 'RemoteOK', 'Arbeitnow', 'LinkedIn' etc
  location:  { type: String, default: 'Remote' },
  timeText:  { type: String, default: '' },
  postedAt:  { type: Date, default: null },
  score:     { type: Number, default: 0 },
  tier:      { type: String, enum: ['hot', 'good', 'possible'], default: 'possible' },
  tags:      [String],
  createdAt: { type: Date, default: Date.now },
});

// Index for fast querying by score and date
jobSchema.index({ score: -1 });
jobSchema.index({ createdAt: -1 });

export default mongoose.model('Job', jobSchema);
