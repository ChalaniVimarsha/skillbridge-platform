import mongoose from 'mongoose';

const JobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: { type: String, required: true },
  salaryRange: { type: String, default: 'Competitive' },
  category: { type: String, default: 'Software Engineering' },
  experienceLevel: { type: String, default: 'Mid-Level' },
  description: { type: String, required: true },
  requiredSkills: [{ type: String }],
  workType: { type: String, enum: ['Remote', 'Hybrid', 'On-site'], default: 'Hybrid' },
  applicationUrl: { type: String, default: '' },
  source: { type: String, default: 'Perplexity Sonar Web Search' },
  scrapedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

// Indexes for search performance
JobSchema.index({ title: 'text', company: 'text', requiredSkills: 'text' });
JobSchema.index({ category: 1 });
JobSchema.index({ workType: 1 });
JobSchema.index({ location: 1 });
JobSchema.index({ scrapedAt: -1 });

export default mongoose.models.Job || mongoose.model('Job', JobSchema);
