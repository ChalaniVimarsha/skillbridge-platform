import { NextResponse } from 'next/server';
import { callOpenRouterAI } from '@/lib/openrouter';
import { connectToDatabase } from '@/lib/mongodb';
import Job from '@/models/Job';

/**
 * POST /api/analyze-cv
 * Analyzes candidate CV text against REAL scraped job listings in the database.
 * Fetches relevant jobs from MongoDB and uses AI to evaluate CV fit.
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { cvText, targetRole = 'Software Engineer', location = 'Sri Lanka' } = body;

    if (!cvText || cvText.trim().length < 20) {
      return NextResponse.json(
        { error: 'Please provide valid CV text (minimum 20 characters) for AI evaluation.' },
        { status: 400 }
      );
    }

    // Connect to database and fetch relevant jobs
    const conn = await connectToDatabase();
    let relevantJobs = [];

    if (conn) {
      // Find jobs matching the target role/category
      const categoryMap = {
        'software': 'Software Engineering',
        'frontend': 'Frontend Development',
        'backend': 'Software Engineering',
        'full stack': 'Software Engineering',
        'full-stack': 'Software Engineering',
        'ai': 'AI & Data Science',
        'machine learning': 'AI & Data Science',
        'data': 'AI & Data Science',
        'qa': 'Quality Assurance',
        'quality': 'Quality Assurance',
        'test': 'Quality Assurance',
      };

      // Determine category from targetRole
      const lowerRole = targetRole.toLowerCase();
      let category = 'Software Engineering';
      for (const [key, value] of Object.entries(categoryMap)) {
        if (lowerRole.includes(key)) {
          category = value;
          break;
        }
      }

      // Fetch jobs from database
      const dbJobs = await Job.find({ category }).sort({ scrapedAt: -1 }).limit(5);
      
      if (dbJobs.length > 0) {
        relevantJobs = dbJobs.map(j => ({
          title: j.title,
          company: j.company,
          location: j.location,
          skills: j.requiredSkills,
          experience: j.experienceLevel,
          description: j.description
        }));
      }
    }

    // Build the prompt with actual job data
    const jobsContext = relevantJobs.length > 0
      ? `\n\nACTUAL JOB LISTINGS FROM OUR DATABASE:\n${relevantJobs.map((j, i) => 
        `${i + 1}. ${j.title} at ${j.company} (${j.location})
   Required Skills: ${j.skills.join(', ')}
   Experience: ${j.experience}
   Description: ${j.description}`
      ).join('\n\n')}`
      : '\n\nNo specific jobs found in database. Evaluate against general Sri Lankan IT market expectations.';

    const systemPrompt = `You are an expert Talent Recruiter and AI Skill Evaluator specializing in the Sri Lankan IT & Software Engineering market.
You are evaluating CVs for REAL job positions. Be specific and personalized in your analysis.
Always respond with valid, parseable JSON matching this schema:
{
  "matchScore": number (0 to 100),
  "targetRole": string,
  "marketReadiness": string,
  "keyStrengths": [string],
  "skillGaps": [string],
  "recommendations": [string],
  "matchedJobs": [{ "title": string, "company": string, "fit": string }]
}`;

    const userPrompt = `Target Role: ${targetRole}
Location Market: ${location}
${jobsContext}

CANDIDATE CV:
"""
${cvText}
"""

Evaluate this CV against the actual job listings above (if available) or general market expectations.
Provide a detailed analysis with:
1. Match score (0-100) based on how well CV fits the available positions
2. Key strengths from the CV
3. Skill gaps compared to job requirements
4. Specific recommendations to improve
5. Which jobs from our database the candidate best fits

Return ONLY valid JSON.`;

    const rawAiResult = await callOpenRouterAI({ prompt: userPrompt, systemPrompt });

    let parsedResult;
    try {
      // Smart JSON extraction - find first { or [ and last } or ]
      const jsonMatch = rawAiResult.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
      const cleanJsonStr = jsonMatch ? jsonMatch[1] : rawAiResult.replace(/```json\n?|```\n?/g, '').trim();
      parsedResult = JSON.parse(cleanJsonStr);
    } catch (e) {
      console.error('Failed to parse AI response:', e);
      return NextResponse.json(
        { error: 'Failed to parse AI response. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      source: relevantJobs.length > 0 ? 'AI Analysis with Real Job Data' : 'AI Analysis (No Jobs in DB)',
      jobsAnalyzed: relevantJobs.length,
      data: parsedResult
    });

  } catch (error) {
    console.error('Error in /api/analyze-cv:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to complete CV AI analysis. Please try again.' },
      { status: 500 }
    );
  }
}
