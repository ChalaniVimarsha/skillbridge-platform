import { NextResponse } from 'next/server';

// In-memory runtime store fallback (when MongoDB connection is initializing)
const inMemoryApplications = [];

/**
 * POST /api/applications
 * Member 1 Route: Processes job applications, candidate details, CV summaries, and match scores.
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const { jobId, applicantName, email, phone, cvText, aiMatchScore = 0 } = body;

    // Server-side validation
    if (!applicantName || !email || !phone) {
      return NextResponse.json(
        { error: 'Missing required applicant details (Name, Email, Phone).' },
        { status: 400 }
      );
    }

    const applicationRecord = {
      id: `APP-LK-${Date.now()}`,
      jobId: jobId || 'JOB-GENERIC-LK',
      applicantName,
      email,
      phone,
      cvSummary: cvText ? cvText.substring(0, 150) + '...' : 'No CV snippet provided',
      aiMatchScore: Number(aiMatchScore),
      status: Number(aiMatchScore) >= 75 ? 'Shortlisted (AI Priority)' : 'Received',
      submittedAt: new Date().toISOString()
    };

    inMemoryApplications.push(applicationRecord);

    return NextResponse.json({
      success: true,
      message: 'Application submitted successfully to Sri Lankan recruiter network!',
      application: applicationRecord
    });

  } catch (error) {
    console.error('Error in /api/applications:', error);
    return NextResponse.json(
      { error: 'Failed to process application.' },
      { status: 500 }
    );
  }
}

/**
 * GET /api/applications
 * Retrieves submitted applications
 */
export async function GET() {
  return NextResponse.json({
    count: inMemoryApplications.length,
    applications: inMemoryApplications
  });
}
