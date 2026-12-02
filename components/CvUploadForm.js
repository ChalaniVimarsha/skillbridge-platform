'use client';

import { useState } from 'react';
import { Sparkles, AlertTriangle, RefreshCw } from 'lucide-react';

export default function CvUploadForm({ onAnalysisComplete }) {
  const [cvText, setCvText] = useState('');
  const [targetRole, setTargetRole] = useState('Full-Stack Software Engineer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const wordCount = cvText.trim() ? cvText.trim().split(/\s+/).length : 0;

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError('');

    // Member 4 Input Validation: Minimum character length check
    if (!cvText.trim() || cvText.trim().length < 25) {
      setError('Validation Error: Please enter or paste at least 25 characters of your CV text.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/analyze-cv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cvText, targetRole, location: 'Sri Lanka' }),
      });

      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || 'Failed to analyze CV.');
      }

      setResult(resData.data);
      if (onAnalysisComplete) {
        onAnalysisComplete(resData.data);
      }
    } catch (err) {
      setError(err.message || 'An error occurred during AI analysis.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: '#1e293b', padding: '1.5rem', borderRadius: '12px', border: '1px solid #334155', marginTop: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
        <Sparkles style={{ color: '#3b82f6' }} />
        <h3 style={{ margin: 0, color: '#f8fafc', fontSize: '1.25rem' }}>SkillBridge AI CV Analyzer & Market Matcher</h3>
      </div>

      <form onSubmit={handleAnalyze}>
        <div style={{ marginBottom: '1rem' }}>
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
            Target Sri Lankan Job Role:
          </label>
          <select
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: '6px',
              background: '#0f172a',
              color: '#f8fafc',
              border: '1px solid #475569'
            }}
          >
            <option value="Full-Stack Software Engineer">Full-Stack Software Engineer (Next.js / Node / React)</option>
            <option value="AI & Machine Learning Engineer">AI & Machine Learning Engineer</option>
            <option value="Associate Software Engineer">Associate Software Engineer (Java / C# / Web)</option>
            <option value="Quality Assurance Automation Engineer">Quality Assurance Automation Engineer</option>
            <option value="Frontend Developer">Frontend Developer (React / Tailwind)</option>
          </select>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
            <label style={{ color: '#94a3b8', fontSize: '0.875rem' }}>
              Paste CV / Resume Text:
            </label>
            <span style={{ color: wordCount < 10 ? '#ef4444' : '#10b981', fontSize: '0.75rem' }}>
              {wordCount} Words
            </span>
          </div>
          <textarea
            rows={6}
            value={cvText}
            onChange={(e) => setCvText(e.target.value)}
            placeholder="Paste your CV text, technical skills, projects, and educational background here..."
            style={{
              width: '100%',
              padding: '0.75rem',
              borderRadius: '6px',
              background: '#0f172a',
              color: '#f8fafc',
              border: error ? '1px solid #ef4444' : '1px solid #475569',
              boxSizing: 'border-box'
            }}
          />
        </div>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f87171', background: '#450a0a', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.875rem' }}>
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '0.75rem',
            background: loading ? '#475569' : '#3b82f6',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            fontWeight: 'bold',
            cursor: loading ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem'
          }}
        >
          {loading ? (
            <>
              <RefreshCw className="animate-spin" size={18} /> Evaluating CV with OpenRouter / AIML API...
            </>
          ) : (
            <>
              <Sparkles size={18} /> Analyze & Match CV (Sri Lanka Market)
            </>
          )}
        </button>
      </form>

      {/* AI Analysis Result Display */}
      {result && (
        <div style={{ marginTop: '1.5rem', background: '#0f172a', padding: '1.25rem', borderRadius: '8px', border: '1px solid #3b82f6' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid #334155', paddingBottom: '0.5rem' }}>
            <h4 style={{ margin: 0, color: '#38bdf8', fontSize: '1.1rem' }}>SkillBridge AI Match Breakdown</h4>
            <div style={{ background: '#10b981', color: '#064e3b', fontWeight: 'bold', padding: '0.25rem 0.75rem', borderRadius: '9999px', fontSize: '0.9rem' }}>
              Score: {result.matchScore}%
            </div>
          </div>

          <p style={{ color: '#e2e8f0', fontSize: '0.9rem', marginBottom: '1rem' }}>
            <strong>Market Readiness:</strong> {result.marketReadiness}
          </p>

          <div style={{ marginBottom: '1rem' }}>
            <h5 style={{ color: '#4ade80', margin: '0 0 0.5rem 0', fontSize: '0.9rem' }}>Key Strengths:</h5>
            <ul style={{ margin: 0, paddingLeft: '1.25rem', color: '#cbd5e1', fontSize: '0.85rem' }}>
              {result.keyStrengths?.map((str, idx) => (
                <li key={idx} style={{ marginBottom: '0.25rem' }}>{str}</li>
              ))}
            </ul>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <h5 style={{ color: '#f87171', margin: '0 0 0.5rem 0', fontSize: '0.9rem' }}>Skill Gaps for LK Recruiters:</h5>
            <ul style={{ margin: 0, paddingLeft: '1.25rem', color: '#cbd5e1', fontSize: '0.85rem' }}>
              {result.skillGaps?.map((gap, idx) => (
                <li key={idx} style={{ marginBottom: '0.25rem' }}>{gap}</li>
              ))}
            </ul>
          </div>

          <div>
            <h5 style={{ color: '#38bdf8', margin: '0 0 0.5rem 0', fontSize: '0.9rem' }}>Actionable Next Steps:</h5>
            <ul style={{ margin: 0, paddingLeft: '1.25rem', color: '#cbd5e1', fontSize: '0.85rem' }}>
              {result.recommendations?.map((rec, idx) => (
                <li key={idx} style={{ marginBottom: '0.25rem' }}>{rec}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
