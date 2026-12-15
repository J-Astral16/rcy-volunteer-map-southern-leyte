import React, { useState } from 'react';
import { Upload, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

const PERM_LABELS = {
  viewMap: 'View Map & Dashboard',
  registerVolunteer: 'Register Volunteers',
  editVolunteer: 'Edit Volunteer Profiles',
  archiveVolunteer: 'Archive / Restore Volunteers',
  manageSchools: 'Manage Schools & Districts',
  excelImport: 'Run Excel Masterlist Import',
  exportReports: 'Export Reports & Excel',
  manageUsers: 'Manage Users & Settings',
  manageBackups: 'Download / Restore Backups',
  viewAuditLog: 'View System Activity Log',
};

export default function SettingsPermissionsPage() {
  const { db, updateSettings, updatePermissions } = useApp();
  const [form, setForm] = useState(db.settings);
  const [saved, setSaved] = useState(false);

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setForm((prev) => ({ ...prev, logoDataUrl: dataUrl }));
      updateSettings({ logoDataUrl: dataUrl });
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const roles = ['Super Admin', 'Chapter Staff', 'Viewer'];

  return (
    <div style={{ maxWidth: 960, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="page-header" style={{ marginBottom: 0 }}>
        <div>
          <h1 className="page-title">Settings & Role Permissions</h1>
          <p className="page-subtitle">Customize chapter branding, official logo, expiry alerts, and role access matrix.</p>
        </div>
      </div>

      {saved && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: '#dcfce7', color: '#166534', padding: '10px 14px', borderRadius: 10, fontWeight: 600, fontSize: 13 }}>
          <CheckCircle2 size={16} /> Chapter settings saved!
        </div>
      )}

      <form onSubmit={handleSave} className="card card-pad">
        <h3 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 700 }}>Chapter Identity & Official Logo</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
          <div>
            <label className="field-label">System Title</label>
            <input type="text" className="input" value={form.chapterTitle} onChange={(e) => setForm({ ...form, chapterTitle: e.target.value })} />
          </div>
          <div>
            <label className="field-label">Chapter Subtitle</label>
            <input type="text" className="input" value={form.chapterSubtitle} onChange={(e) => setForm({ ...form, chapterSubtitle: e.target.value })} />
          </div>
          <div>
            <label className="field-label">Course Expiry Warning (Days)</label>
            <input type="number" className="input" value={form.expiryWarningDays} onChange={(e) => setForm({ ...form, expiryWarningDays: Number(e.target.value) || 60 })} />
          </div>
          <div>
            <label className="field-label">Official Chapter Logo</label>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} /> Upload Logo
                <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleLogoUpload} />
              </label>
              {form.logoDataUrl && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setForm({ ...form, logoDataUrl: '' });
                    updateSettings({ logoDataUrl: '' });
                  }}
                >
                  Reset Logo
                </button>
              )}
            </div>
          </div>
        </div>
        <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary">Save Configuration</button>
        </div>
      </form>

      <div className="card">
        <div className="card-pad" style={{ borderBottom: '1px solid var(--border)' }}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Role Permissions Matrix</h3>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Capability</th>
                {roles.map((r) => (
                  <th key={r} style={{ textAlign: 'center' }}>{r}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Object.entries(PERM_LABELS).map(([key, label]) => (
                <tr key={key}>
                  <td style={{ fontWeight: 500 }}>{label}</td>
                  {roles.map((role) => (
                    <td key={role} style={{ textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        disabled={role === 'Super Admin' && key === 'manageUsers'}
                        checked={Boolean(db.permissions?.[role]?.[key])}
                        onChange={(e) => updatePermissions(role, key, e.target.checked)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
