import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import Job from '@/models/Job';
import ScrapeCache from '@/models/ScrapeCache';
import { searchWebJobs } from '@/lib/openrouter';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search')?.toLowerCase() || '';
    const location = searchParams.get('location') || '';
    const workType = searchParams.get('workType') || '';
    const category = searchParams.get('category') || 'Software Engineering';

    const conn = await connectToDatabase();

    // Default region
    const region = 'Sri Lanka';

    if (conn) {
      // Check for fresh cache
      const { cache, isFresh } = await ScrapeCache.getCache(category, region);

      let jobs = [];

      if (isFresh && cache && cache.jobs.length > 0) {
        // Cache is fresh - use cached jobs
        jobs = cache.jobs;
      } else {
        // Cache is stale or missing - scrape fresh data
        try {
          const searchQuery = `${category} jobs ${region} 2026`;
          const scrapedJobs = await searchWebJobs({ query: searchQuery, region });

          // Normalize scraped jobs
          const normalizedJobs = scrapedJobs.map((job, index) => {
            let applicationUrl = job.applicationUrl || '';
            
            // If no URL provided, try to construct a search URL
            if (!applicationUrl && job.company) {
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

          // Update cache
          await ScrapeCache.setCache(category, region, normalizedJobs);

          // Also persist to Job collection
          await Job.deleteMany({ category, source: 'Perplexity Sonar Web Search' });
          await Job.insertMany(normalizedJobs.map(j => ({ ...j, scrapedAt: new Date() })));

          jobs = normalizedJobs;
        } catch (scrapeError) {
          console.error('Scraping failed:', scrapeError);

          // Try to get any existing jobs from Job collection as fallback
          const existingJobs = await Job.find({ category }).sort({ scrapedAt: -1 }).limit(20);
          if (existingJobs.length > 0) {
            jobs = existingJobs;
          } else {
            return NextResponse.json({
              error: 'Failed to fetch jobs and no cached data available',
              message: scrapeError.message
            }, { status: 500 });
          }
        }
      }

      // Apply filters to jobs
      let filteredJobs = jobs;

      if (search) {
        filteredJobs = filteredJobs.filter(j =>
          j.title?.toLowerCase().includes(search) ||
          j.company?.toLowerCase().includes(search) ||
          j.requiredSkills?.some(s => s?.toLowerCase().includes(search))
        );
      }

      if (location) {
        filteredJobs = filteredJobs.filter(j =>
          j.location?.toLowerCase().includes(location.toLowerCase())
        );
      }

      if (workType) {
        filteredJobs = filteredJobs.filter(j => j.workType === workType);
      }

      return NextResponse.json({
        source: 'Perplexity Sonar Web Search (Cached)',
        count: filteredJobs.length,
        jobs: filteredJobs
      });
    }

    // No database connection
    return NextResponse.json({
      error: 'Database not connected'
    }, { status: 503 });

  } catch (error) {
    console.error('Error in /api/jobs:', error);
    return NextResponse.json({
      error: 'Failed to fetch jobs',
      message: error.message
    }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const conn = await connectToDatabase();

    if (conn) {
      const newJob = await Job.create(body);
      return NextResponse.json({ success: true, job: newJob }, { status: 201 });
    }

    return NextResponse.json({
      success: true,
      job: { id: `MOCK-${Date.now()}`, ...body, createdAt: new Date().toISOString() }
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating job posting:', error);
    return NextResponse.json({ error: 'Failed to create job posting' }, { status: 500 });
  }
}
