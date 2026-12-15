import React, { useState } from 'react';
import { ShieldCheck, Eye, EyeOff, MapPin, GraduationCap, Users, Lock, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function LoginPage() {
  const { login, db } = useApp();
  const [email, setEmail] = useState('admin@prc-sl.org');
  const [password, setPassword] = useState('admin123');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const res = login(email, password);
    if (!res.ok) setError(res.error);
  };

  const quickFill = (u) => {
    setEmail(u.email);
    setPassword(u.password);
    setError('');
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
        background: '#f5f6f8',
      }}
    >
      {/* Left Hero */}
      <div
        style={{
          background: 'linear-gradient(145deg, #9e0b23 0%, #c8102e 55%, #dc2626 100%)',
          color: '#fff',
          padding: '48px 44px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 36 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 12,
                background: '#fff',
                color: '#c8102e',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 900,
                fontSize: 28,
                boxShadow: '0 6px 18px rgba(0,0,0,0.18)',
              }}
            >
              +
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, opacity: 0.9, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                Philippine Red Cross
              </div>
              <div style={{ fontSize: 20, fontWeight: 800 }}>Southern Leyte Chapter</div>
            </div>
          </div>

          <h1 style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.15, margin: '0 0 14px' }}>
            RCY Volunteer Map & Chapter Monitoring
          </h1>
          <p style={{ fontSize: 15, lineHeight: 1.6, opacity: 0.92, maxWidth: 480, margin: '0 0 32px' }}>
            Unified geographic command console for mapping School-Based and Community-Based Red Cross
            volunteers across Southern Leyte’s municipalities, districts, barangays, DepEd divisions, and schools.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, maxWidth: 480 }}>
            <div style={{ background: 'rgba(255,255,255,0.13)', borderRadius: 12, padding: 14 }}>
              <MapPin size={18} />
              <div style={{ fontSize: 22, fontWeight: 800, marginTop: 6 }}>19 LGUs · 500 Brgys</div>
              <div style={{ fontSize: 12, opacity: 0.88 }}>PSGC 2026 polygon boundaries</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.13)', borderRadius: 12, padding: 14 }}>
              <GraduationCap size={18} />
              <div style={{ fontSize: 22, fontWeight: 800, marginTop: 6 }}>{db.schools.length} Schools</div>
              <div style={{ fontSize: 12, opacity: 0.88 }}>3 Divisions · 28 School Districts</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.13)', borderRadius: 12, padding: 14 }}>
              <Users size={18} />
              <div style={{ fontSize: 22, fontWeight: 800, marginTop: 6 }}>
                {db.volunteers.filter((v) => !v.archived).length} Volunteers
              </div>
              <div style={{ fontSize: 12, opacity: 0.88 }}>Course expiry & gap alerts</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.13)', borderRadius: 12, padding: 14 }}>
              <ShieldCheck size={18} />
              <div style={{ fontSize: 22, fontWeight: 800, marginTop: 6 }}>RBAC & Audit</div>
              <div style={{ fontSize: 12, opacity: 0.88 }}>Excel import, reports & backups</div>
            </div>
          </div>
        </div>

        <div style={{ fontSize: 12, opacity: 0.82, marginTop: 32 }}>
          Philippine Red Cross — Southern Leyte Chapter • Maasin City HQ
        </div>
      </div>

      {/* Right Login Card */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 32,
        }}
      >
        <div
          className="card"
          style={{
            width: '100%',
            maxWidth: 420,
            padding: 30,
            boxShadow: '0 12px 32px rgba(15, 23, 42, 0.08)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 8,
                background: 'var(--prc-red-soft)',
                color: 'var(--prc-red)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Lock size={18} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Admin & Staff Sign In</h2>
            </div>
          </div>
          <p style={{ margin: '4px 0 22px', fontSize: 13, color: 'var(--text-muted)' }}>
            Sign in with your authorized Philippine Red Cross account to access the monitoring map.
          </p>

          {error && (
            <div
              style={{
                background: '#fee2e2',
                border: '1px solid #fecaca',
                color: '#b91c1c',
                borderRadius: 8,
                padding: '9px 12px',
                fontSize: 13,
                marginBottom: 16,
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 14 }}>
              <label className="field-label">Email Address</label>
              <input
                type="email"
                className="input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@prc-sl.org"
                required
              />
            </div>

            <div style={{ marginBottom: 18 }}>
              <label className="field-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPass ? 'text' : 'password'}
                  className="input"
                  style={{ paddingRight: 38 }}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  style={{
                    position: 'absolute',
                    right: 8,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#6b7280',
                    cursor: 'pointer',
                    padding: 4,
                  }}
                  title={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', height: 42, fontSize: 14 }}
            >
              Sign In to Console <ArrowRight size={16} />
            </button>
          </form>

          <div
            style={{
              marginTop: 22,
              paddingTop: 16,
              borderTop: '1px solid var(--border)',
            }}
          >
            <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 8 }}>
              Quick Demo Credentials (Click to Fill)
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {db.users.slice(0, 3).map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => quickFill(u)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '7px 10px',
                    borderRadius: 8,
                    border: '1px solid var(--border)',
                    background: email === u.email ? 'var(--prc-red-soft)' : '#fafafa',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontSize: 12,
                  }}
                >
                  <span>
                    <strong style={{ color: 'var(--text-primary)' }}>{u.role}</strong>{' '}
                    <span style={{ color: 'var(--text-muted)' }}>({u.email})</span>
                  </span>
                  <code style={{ fontSize: 11, color: 'var(--prc-red)', fontWeight: 700 }}>{u.password}</code>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
