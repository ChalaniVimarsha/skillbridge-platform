import mongoose from 'mongoose';

const ScrapeCacheSchema = new mongoose.Schema({
  category: { type: String, required: true },
  region: { type: String, default: 'Sri Lanka' },
  jobs: [{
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
    source: { type: String, default: 'Perplexity Sonar Web Search' }
  }],
  scrapedAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true },
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true
});

// TTL index - MongoDB will auto-delete documents when expiresAt is reached
ScrapeCacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Compound index for fast cache lookups
ScrapeCacheSchema.index({ category: 1, region: 1, isActive: 1 });

// Static method to get or create cache
ScrapeCacheSchema.statics.getCache = async function(category, region = 'Sri Lanka') {
  const cache = await this.findOne({
    category,
    region,
    isActive: true
  }).sort({ scrapedAt: -1 });

  if (cache && cache.expiresAt > new Date()) {
    return { cache, isFresh: true };
  }

  return { cache: null, isFresh: false };
};

// Static method to create or update cache
ScrapeCacheSchema.statics.setCache = async function(category, region, jobs) {
  // Deactivate old caches for this category/region
  await this.updateMany(
    { category, region, isActive: true },
    { isActive: false }
  );

  // Create new cache with 1 hour expiry
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour from now

  return this.create({
    category,
    region,
    jobs,
    scrapedAt: new Date(),
    expiresAt,
    isActive: true
  });
};

export default mongoose.models.ScrapeCache || mongoose.model('ScrapeCache', ScrapeCacheSchema);
