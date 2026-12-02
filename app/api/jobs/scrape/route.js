import { NextResponse } from 'next/server';
import { searchWebJobs } from '@/lib/openrouter';
import { connectToDatabase } from '@/lib/mongodb';
import Job from '@/models/Job';
import ScrapeCache from '@/models/ScrapeCache';

/**
 * POST /api/jobs/scrape
 * Real web search for Sri Lankan job listings using Perplexity Sonar via OpenRouter.
 * Stores results in MongoDB with 1-hour cache.
 */
export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { category = 'Software Engineering', region = 'Sri Lanka' } = body;

    // Connect to database
    await connectToDatabase();

    // Check if we have a fresh cache
    const { cache: existingCache, isFresh } = await ScrapeCache.getCache(category, region);

    if (isFresh && existingCache) {
      return NextResponse.json({
        success: true,
        source: 'Perplexity Sonar Web Search (Cached)',
        cached: true,
        cachedAt: existingCache.scrapedAt,
        expiresAt: existingCache.expiresAt,
        count: existingCache.jobs.length,
        jobs: existingCache.jobs
      });
    }

    // Build search query for Perplexity
    const searchQuery = `${category} jobs ${region} 2026`;

    // Perform real web search
    const scrapedJobs = await searchWebJobs({ query: searchQuery, region });

    // Validate and normalize the scraped jobs
    const normalizedJobs = scrapedJobs.map((job, index) => {
      let applicationUrl = job.applicationUrl || '';
      
      // If no URL provided, try to construct a search URL
      if (!applicationUrl && job.company) {
        // Try LinkedIn job search as fallback
        const companySearch = encodeURIComponent(job.company + ' ' + (job.title || ''));
        applicationUrl = `https://www.linkedin.com/jobs/search/?keywords=${companySearch}`;
      }
      
      return {
        title: job.title || `Job ${index + 1}`,
        company: job.company || 'Company TBD',
        location: job.location || region,
        salaryRange: job.salaryRange || 'Competitive',
        category: job.category || category,
        experienceLevel: job.experienceLevel || 'Mid-Level',
        description: job.description || 'No description available',
        requiredSkills: Array.isArray(job.requiredSkills) ? job.requiredSkills : [],
        workType: ['Remote', 'Hybrid', 'On-site'].includes(job.workType) ? job.workType : 'Hybrid',
        applicationUrl,
        source: job.source || 'Perplexity Sonar Web Search'
      };
    });

    // Store in ScrapeCache for 1-hour caching
    const newCache = await ScrapeCache.setCache(category, region, normalizedJobs);

    // Also store individual jobs in Job collection for persistence
    const jobDocs = normalizedJobs.map(job => ({
      ...job,
      scrapedAt: new Date()
    }));

    // Clear old jobs from this category and insert new ones
    await Job.deleteMany({ category, source: 'Perplexity Sonar Web Search' });
    await Job.insertMany(jobDocs);

    return NextResponse.json({
      success: true,
      source: 'Perplexity Sonar Web Search',
      timestamp: new Date().toISOString(),
      cachedUntil: newCache.expiresAt,
      scrapedCount: normalizedJobs.length,
      jobs: normalizedJobs
    });

  } catch (error) {
    console.error('Error in /api/jobs/scrape:', error);
    return NextResponse.json(
      { error: `Failed to scrape jobs: ${error.message}` },
      { status: 500 }
    );
  }
}

/**
 * GET /api/jobs/scrape
 * Status check and cache info for the scraper engine.
 */
export async function GET(request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || 'Software Engineering';
    const region = searchParams.get('region') || 'Sri Lanka';

    const { cache, isFresh } = await ScrapeCache.getCache(category, region);

    return NextResponse.json({
      status: 'online',
      engine: 'Perplexity Sonar Web Search via OpenRouter',
      supportedMarkets: ['Colombo', 'Kandy', 'Galle', 'Jaffna', 'Remote Sri Lanka'],
      cache: cache ? {
        category: cache.category,
        region: cache.region,
        scrapedAt: cache.scrapedAt,
        expiresAt: cache.expiresAt,
        isFresh,
        jobCount: cache.jobs.length
      } : null
    });

  } catch (error) {
    console.error('Error in GET /api/jobs/scrape:', error);
    return NextResponse.json({
      status: 'online',
      engine: 'Perplexity Sonar Web Search via OpenRouter',
      error: 'Cache check failed'
    });
  }
}
