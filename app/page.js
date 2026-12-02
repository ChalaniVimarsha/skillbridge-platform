'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Briefcase, Sparkles, RefreshCw, Send } from 'lucide-react';
import CvUploadForm from '@/components/CvUploadForm';

export default function Home() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [workType, setWorkType] = useState('');
  const [category, setCategory] = useState('');
  const [activeTab, setActiveTab] = useState('explore');
  const [scraping, setScraping] = useState(false);
  const [scrapeMessage, setScrapeMessage] = useState('');
  
  const fetchedRef = useRef(false);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (search) queryParams.append('search', search);
      if (location) queryParams.append('location', location);
      if (workType) queryParams.append('workType', workType);
      if (category) queryParams.append('category', category);

      const res = await fetch(`/api/jobs?${queryParams.toString()}`);
      const data = await res.json();
      setJobs(data.jobs || []);
    } catch (err) {
      console.error('Failed to fetch jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;
    fetchJobs();
  }, []);

  const handleTriggerScraper = async () => {
    setScraping(true);
    setScrapeMessage('');
    try {
      const res = await fetch('/api/jobs/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: category || 'Software Engineering', region: 'Sri Lanka' })
      });
      const data = await res.json();
      if (data.data?.jobs) {
        setScrapeMessage(`AI Scraper successfully extracted ${data.data.jobs.length} new live Sri Lanka job posts!`);
        fetchJobs();
      }
    } catch (err) {
      setScrapeMessage('Failed to trigger AI Scraper.');
    } finally {
      setScraping(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0f172a', color: '#f8fafc', paddingBottom: '3rem' }}>
      
      {/* Header / Navbar */}
      <header style={{ background: '#1e293b', borderBottom: '1px solid #334155', position: 'sticky', top: 0, zIndex: 50 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)', width: '42px', height: '42px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.25rem', color: '#fff', boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.4)' }}>
              SB
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: '1.4rem', color: '#38bdf8', fontWeight: '800' }}>SkillBridge</h1>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>AI-Powered Sri Lanka Job Discovery & Skill Matcher</span>
            </div>
          </div>

          <nav style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={() => setActiveTab('explore')}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '6px',
                border: 'none',
                background: activeTab === 'explore' ? '#3b82f6' : 'transparent',
                color: '#fff',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '0.9rem'
              }}
            >
              Explore Jobs
            </button>

            <button
              onClick={() => setActiveTab('analyzer')}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '6px',
                border: 'none',
                background: activeTab === 'analyzer' ? '#3b82f6' : 'transparent',
                color: '#fff',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '0.9rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}
            >
              <Sparkles size={16} /> AI CV Matcher
            </button>

            <button
              onClick={() => setActiveTab('problem')}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '6px',
                border: 'none',
                background: activeTab === 'problem' ? '#3b82f6' : 'transparent',
                color: '#fff',
                cursor: 'pointer',
                fontWeight: '600',
                fontSize: '0.9rem'
              }}
            >
              Sri Lanka Problem Hub
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content Area */}
      <main style={{ maxWidth: '1200px', margin: '2rem auto', padding: '0 1rem' }}>
        
        {/* TAB 1: EXPLORE JOBS */}
        {activeTab === 'explore' && (
          <div>
            {/* Hero Section */}
            <div style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', border: '1px solid #334155', borderRadius: '16px', padding: '2rem', textAlign: 'center', marginBottom: '2rem' }}>
              <span style={{ background: '#1e3a8a', color: '#93c5fd', padding: '0.35rem 0.85rem', borderRadius: '9999px', fontSize: '0.8rem', fontWeight: 'bold', display: 'inline-block', marginBottom: '1rem' }}>
                SE3090 Mini Hackathon Project · SkillBridge
              </span>
              <h2 style={{ fontSize: '2.2rem', margin: '0 0 1rem 0', color: '#f8fafc' }}>
                Connecting Sri Lanka's Talent with <span style={{ color: '#38bdf8' }}>AI Match Intelligence</span>
              </h2>
              <p style={{ maxWidth: '750px', margin: '0 auto 1.5rem auto', color: '#94a3b8', lineHeight: '1.6' }}>
                Discover live IT job openings across Colombo, Kandy, Galle, and Remote LK. Evaluate your resume against real recruiter criteria using OpenRouter & AIML API LLM technology.
              </p>

              {/* Scraper Trigger CTA */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <button
                  onClick={handleTriggerScraper}
                  disabled={scraping}
                  style={{
                    padding: '0.75rem 1.25rem',
                    background: '#10b981',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: 'bold',
                    cursor: scraping ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  {scraping ? <RefreshCw className="animate-spin" size={18} /> : <Sparkles size={18} />}
                  Run Live AI Job Scraper Engine
                </button>
              </div>

              {scrapeMessage && (
                <div style={{ marginTop: '1rem', color: '#34d399', fontSize: '0.9rem', fontWeight: '500' }}>
                  {scrapeMessage}
                </div>
              )}
            </div>

            {/* Filter Toolbar */}
            <div style={{ background: '#1e293b', padding: '1.25rem', borderRadius: '12px', border: '1px solid #334155', marginBottom: '2rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '0.25rem' }}>Search Keywords</label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    placeholder="Role, skill (React, Java)..."
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); fetchJobs(); }}
                    style={{ width: '100%', padding: '0.6rem 0.6rem 0.6rem 2.2rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #475569', color: '#fff', boxSizing: 'border-box' }}
                  />
                  <Search size={16} style={{ position: 'absolute', left: '0.6rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '0.25rem' }}>Location / City</label>
                <select
                  value={location}
                  onChange={(e) => { setLocation(e.target.value); fetchJobs(); }}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #475569', color: '#fff' }}
                >
                  <option value="">All Sri Lanka Locations</option>
                  <option value="Colombo">Colombo</option>
                  <option value="Kandy">Kandy</option>
                  <option value="Galle">Galle</option>
                  <option value="Remote">Remote LK</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '0.25rem' }}>Work Mode</label>
                <select
                  value={workType}
                  onChange={(e) => { setWorkType(e.target.value); fetchJobs(); }}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #475569', color: '#fff' }}
                >
                  <option value="">All Work Modes</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="On-site">On-site</option>
                  <option value="Remote">Remote</option>
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '0.25rem' }}>Job Category</label>
                <select
                  value={category}
                  onChange={(e) => { setCategory(e.target.value); fetchJobs(); }}
                  style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: '1px solid #475569', color: '#fff' }}
                >
                  <option value="">All Categories</option>
                  <option value="Software Engineering">Software Engineering</option>
                  <option value="AI & Data Science">AI & Data Science</option>
                  <option value="Quality Assurance">Quality Assurance</option>
                  <option value="Frontend Development">Frontend Development</option>
                </select>
              </div>
            </div>

            {/* Jobs List */}
            {loading ? (
              <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
                <RefreshCw className="animate-spin" size={32} style={{ margin: '0 auto 1rem auto', color: '#38bdf8' }} />
                <p>Loading Sri Lanka Tech Openings...</p>
              </div>
            ) : jobs.length === 0 ? (
              <div style={{ background: '#1e293b', padding: '3rem', borderRadius: '12px', textAlign: 'center', color: '#94a3b8' }}>
                <p>No jobs found matching your filters. Try clearing search parameters or running the AI Scraper.</p>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '1.5rem' }}>
                {jobs.map((j, idx) => (
                  <div key={j._id || j.id || idx} style={{ background: '#1e293b', borderRadius: '12px', border: '1px solid #334155', padding: '1.25rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                        <span style={{ background: '#0284c7', color: '#e0f2fe', fontSize: '0.75rem', fontWeight: 'bold', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                          {j.category || 'Engineering'}
                        </span>
                        <span style={{ color: '#34d399', fontWeight: 'bold', fontSize: '0.85rem' }}>
                          {j.salaryRange}
                        </span>
                      </div>

                      <h3 style={{ margin: '0 0 0.25rem 0', color: '#f8fafc', fontSize: '1.15rem' }}>{j.title}</h3>
                      <h4 style={{ margin: '0 0 0.75rem 0', color: '#38bdf8', fontSize: '0.9rem', fontWeight: '500' }}>{j.company}</h4>

                      <div style={{ display: 'flex', gap: '1rem', color: '#94a3b8', fontSize: '0.8rem', marginBottom: '0.75rem' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <MapPin size={14} /> {j.location}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <Briefcase size={14} /> {j.workType || 'Hybrid'}
                        </span>
                      </div>

                      <p style={{ color: '#cbd5e1', fontSize: '0.85rem', lineHeight: '1.5', marginBottom: '1rem' }}>
                        {j.description}
                      </p>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '1.25rem' }}>
                        {j.requiredSkills?.map((skill, sIdx) => (
                          <span key={sIdx} style={{ background: '#0f172a', border: '1px solid #475569', color: '#94a3b8', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.75rem' }}>
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        if (j.applicationUrl) {
                          window.open(j.applicationUrl, '_blank');
                        }
                      }}
                      disabled={!j.applicationUrl}
                      title={j.applicationUrl ? 'Apply on company website' : 'Application URL not available'}
                      style={{
                        width: '100%',
                        padding: '0.6rem',
                        background: '#3b82f6',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '6px',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.5rem'
                      }}
                    >
                      <Send size={16} /> {j.applicationUrl ? 'Apply Now' : 'No URL'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: AI CV ANALYZER */}
        {activeTab === 'analyzer' && (
          <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <CvUploadForm />
          </div>
        )}

        {/* TAB 3: SRI LANKA PROBLEM HUB */}
        {activeTab === 'problem' && (
          <div style={{ background: '#1e293b', padding: '2rem', borderRadius: '12px', border: '1px solid #334155', color: '#e2e8f0', lineHeight: '1.7' }}>
            <h2 style={{ color: '#38bdf8', marginTop: 0 }}>The Sri Lankan Challenge: Bridging Job Discovery & AI Skill Readiness</h2>
            
            <p>
              In Sri Lanka's current economic climate, thousands of qualified IT graduates and skilled tech workers struggle to navigate fragmented job portals (such as TopJobs, ikman, and localized LinkedIn listings). Concurrently, Sri Lankan software exporters (such as WSO2, Sysco LABS, Virtusa, and local startups) spend excessive time screening mismatched CVs.
            </p>

            <h3 style={{ color: '#4ade80' }}>How SkillBridge Solves This Problem:</h3>
            <ul style={{ paddingLeft: '1.5rem' }}>
              <li><strong>Centralized Scraper Engine:</strong> Automatically aggregates active Sri Lankan tech vacancies into a unified, search-optimized platform.</li>
              <li><strong>OpenRouter & AIML API LLM Intelligence:</strong> Analyzes job seeker CVs against local recruiter benchmarks in under 5 seconds, providing clear skill-gap recommendations.</li>
              <li><strong>Input Validated Application Dispatch:</strong> Ensures clean contact details (+94 LK numbers, valid emails) reach HR teams efficiently.</li>
            </ul>

            <div style={{ marginTop: '2rem', padding: '1rem', background: '#0f172a', borderRadius: '8px', borderLeft: '4px solid #3b82f6' }}>
              <strong>SE3090 Alignment:</strong> Built strictly according to SE3090 Mini Hackathon guidelines, featuring responsive layouts, Next.js serverless API routes, client-side input validation, and OpenRouter / AIML AI integration.
            </div>
          </div>
        )}

      </main>

    </div>
  );
}
