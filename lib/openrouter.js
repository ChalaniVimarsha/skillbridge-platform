/**
 * OpenRouter & AIML API Helper Service
 * Member 1 Module
 */

/**
 * Web Search via Perplexity Sonar (through OpenRouter)
 * Actually searches the web for real job listings
 */
export async function searchWebJobs({ query, region = 'Sri Lanka' }) {
  const openRouterKey = process.env.OPENROUTER_API_KEY;

  if (!openRouterKey || openRouterKey === 'YOUR_OPENROUTER_API_KEY') {
    throw new Error('OpenRouter API key not configured');
  }

  const prompt = `Search the web for current job openings in ${region} for: ${query}. 
CRITICAL: You MUST find and return actual apply/application URLs for each job. Look for URLs from: LinkedIn Jobs, Indeed, Glassdoor, company career pages (e.g., wso2.com/careers, virtusa.com/careers), or job boards like topjobs.lk.
Return a JSON array of job listings with this exact structure:
[
  {
    "title": "Job Title",
    "company": "Company Name",
    "location": "City, Country",
    "salaryRange": "Salary or 'Competitive'",
    "category": "Job Category",
    "experienceLevel": "Entry/Mid/Senior",
    "description": "Brief job description",
    "requiredSkills": ["Skill1", "Skill2"],
    "workType": "Remote/Hybrid/On-site",
    "applicationUrl": "ACTUAL_APPLY_URL (e.g., https://www.linkedin.com/jobs/view/123456789 or https://careers.wso2.com/job/12345). NEVER leave this empty - if you cannot find a real URL, use the company's careers page.",
    "source": "The website where you found this job (e.g., LinkedIn, Indeed, company website)"
  }
]
Only return valid JSON array, no markdown formatting or explanation. Find REAL apply URLs from actual job postings.`;

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${openRouterKey}`,
      'HTTP-Referer': 'https://skillbridge.lk',
      'X-Title': 'SkillBridge SE3090',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'perplexity/sonar',
      messages: [
        { role: 'user', content: prompt }
      ],
      max_tokens: 2500,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Perplexity API error: ${response.status} - ${error}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error('No content returned from Perplexity');
  }

  // Find JSON array or object in the response - handles extra text after JSON
  const jsonMatch = content.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
  const cleanJson = jsonMatch ? jsonMatch[1] : content.replace(/```json\n?|```\n?/g, '').trim();
  return JSON.parse(cleanJson);
}

export async function callOpenRouterAI({ prompt, systemPrompt = '' }) {
  const openRouterKey = process.env.OPENROUTER_API_KEY;
  const aimlKey = process.env.AIML_API_KEY || '...';

  // 1. Try AIML API first if active
  if (aimlKey && aimlKey !== 'YOUR_AIML_API_KEY') {
    try {
      const aimlRes = await fetch('https://api.aimlapi.com/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${aimlKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'mistralai/Mistral-7B-Instruct-v0.2',
          messages: [
            ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
            { role: 'user', content: prompt }
          ],
          temperature: 0.7,
          max_tokens: 1500,
        }),
      });

      if (aimlRes.ok) {
        const aimlData = await aimlRes.json();
        const content = aimlData?.choices?.[0]?.message?.content;
        if (content) return content;
      }
    } catch (e) {
      console.warn('AIML API call failed, attempting OpenRouter fallback...', e.message);
    }
  }

  // 2. OpenRouter API Fallback
  if (openRouterKey && openRouterKey !== 'YOUR_OPENROUTER_API_KEY') {
    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openRouterKey}`,
          'HTTP-Referer': 'https://skillbridge.lk',
          'X-Title': 'SkillBridge SE3090',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
        model: 'inclusionai/ling-3.0-flash-fin:free',
          messages: [
            ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
            { role: 'user', content: prompt }
          ],
          temperature: 0.7,
          max_tokens: 1500,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const content = data?.choices?.[0]?.message?.content;
        if (content) return content;
      }
    } catch (error) {
      console.error('Failed to call OpenRouter API:', error);
    }
  }

  // 3. No working API - throw error
  throw new Error('All AI APIs failed. Please check API keys and try again.');
}
