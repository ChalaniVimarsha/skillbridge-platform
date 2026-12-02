'use client';

import { useState } from 'react';
import { X, Send, AlertTriangle, CheckCircle } from 'lucide-react';

export default function JobApplyModal({ job, onClose }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [experience, setExperience] = useState('1-2 Years');
  const [cvSummary, setCvSummary] = useState('');
  
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validateForm = () => {
    let errs = {};
    if (!name.trim() || name.trim().length < 3) {
      errs.name = 'Full name must be at least 3 characters.';
    }
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      errs.email = 'Please enter a valid email address.';
    }
    // Sri Lanka phone number format validation (+94 7X XXX XXXX or 07X XXX XXXX)
    if (!phone.trim() || !/^(?:\+94|0)?7[0-9]{8}$/.test(phone.replace(/\s+/g, ''))) {
      errs.phone = 'Enter valid Sri Lanka phone number (e.g. 0771234567 or +94771234567).';
    }
    if (!cvSummary.trim() || cvSummary.trim().length < 15) {
      errs.cvSummary = 'Please provide a brief bio/summary (min 15 characters).';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);

    try {
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId: job?.id || job?._id || 'JOB-LK-001',
          applicantName: name,
          email,
          phone,
          cvText: cvSummary,
          aiMatchScore: 85
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Submission failed');

      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 2500);

    } catch (err) {
      setErrors({ server: err.message });
    } finally {
      setLoading(false);
    }
  };

  if (!job) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.75)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '1rem'
    }}>
      <div style={{
        background: '#1e293b',
        borderRadius: '12px',
        width: '100%',
        maxWidth: '500px',
        border: '1px solid #334155',
        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
        padding: '1.5rem',
        position: 'relative',
        color: '#f8fafc'
      }}>
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            background: 'none',
            border: 'none',
            color: '#94a3b8',
            cursor: 'pointer'
          }}
        >
          <X size={20} />
        </button>

        <h3 style={{ margin: '0 0 0.25rem 0', color: '#38bdf8' }}>Apply for {job.title}</h3>
        <p style={{ color: '#94a3b8', fontSize: '0.875rem', margin: '0 0 1.25rem 0' }}>Company: {job.company} | {job.location}</p>

        {success ? (
          <div style={{ textAlign: 'center', padding: '2rem 0' }}>
            <CheckCircle size={48} style={{ color: '#10b981', margin: '0 auto 1rem auto' }} />
            <h4 style={{ margin: '0 0 0.5rem 0', color: '#10b981' }}>Application Submitted!</h4>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Your profile & AI match score have been forwarded to {job.company} recruiters.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {errors.server && (
              <div style={{ color: '#ef4444', background: '#450a0a', padding: '0.5rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.85rem' }}>
                {errors.server}
              </div>
            )}

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '0.25rem' }}>Full Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Kasun Perera"
                style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: errors.name ? '1px solid #ef4444' : '1px solid #475569', color: '#fff', boxSizing: 'border-box' }}
              />
              {errors.name && <span style={{ color: '#ef4444', fontSize: '0.75rem' }}>{errors.name}</span>}
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '0.25rem' }}>Email Address *</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="kasun@example.lk"
                style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: errors.email ? '1px solid #ef4444' : '1px solid #475569', color: '#fff', boxSizing: 'border-box' }}
              />
              {errors.email && <span style={{ color: '#ef4444', fontSize: '0.75rem' }}>{errors.email}</span>}
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '0.25rem' }}>Sri Lanka Mobile Number *</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="077 123 4567"
                style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: errors.phone ? '1px solid #ef4444' : '1px solid #475569', color: '#fff', boxSizing: 'border-box' }}
              />
              {errors.phone && <span style={{ color: '#ef4444', fontSize: '0.75rem' }}>{errors.phone}</span>}
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '0.25rem' }}>Short Bio / Key Skills Summary *</label>
              <textarea
                rows={3}
                value={cvSummary}
                onChange={(e) => setCvSummary(e.target.value)}
                placeholder="Briefly state your top skills, degree, or project highlights..."
                style={{ width: '100%', padding: '0.6rem', borderRadius: '6px', background: '#0f172a', border: errors.cvSummary ? '1px solid #ef4444' : '1px solid #475569', color: '#fff', boxSizing: 'border-box' }}
              />
              {errors.cvSummary && <span style={{ color: '#ef4444', fontSize: '0.75rem' }}>{errors.cvSummary}</span>}
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '0.75rem',
                background: '#10b981',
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
              <Send size={16} /> Submit Application
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
