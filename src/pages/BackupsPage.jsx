import React, { useState } from 'react';
import { Download, Upload, RotateCcw, CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function BackupsPage() {
  const { db, restoreBackupJson, resetToDemoData } = useApp();
  const [notice, setNotice] = useState(null);

  const handleDownloadBackup = () => {
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prc-southern-leyte-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice({ type: 'success', text: 'Full JSON snapshot downloaded.' });
  };

  const handleRestoreFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const res = restoreBackupJson(parsed);
      if (res.ok) setNotice({ type: 'success', text: 'Database restored from backup successfully!' });
      else setNotice({ type: 'error', text: res.error });
    } catch {
      setNotice({ type: 'error', text: 'Invalid JSON backup file.' });
    }
  };

  return (
    <div style={{ maxWidth: 820 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Database Backups & Recovery</h1>
          <p className="page-subtitle">Export a full snapshot of volunteers, 423 schools, users, and settings, or restore anytime.</p>
        </div>
      </div>

      {notice && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 14px',
            borderRadius: 10,
            marginBottom: 14,
            background: notice.type === 'success' ? '#dcfce7' : '#fee2e2',
            color: notice.type === 'success' ? '#166534' : '#b91c1c',
            fontWeight: 600,
            fontSize: 13.5,
          }}
        >
          {notice.type === 'success' ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
          {notice.text}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
        <div className="card card-pad">
          <h3 style={{ margin: '0 0 6px', fontSize: 15, fontWeight: 700 }}>Export Snapshot</h3>
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', margin: '0 0 14px' }}>
            Download `{db.volunteers.length}` volunteers, `{db.schools.length}` schools, categories, and audit logs as `.json`.
          </p>
          <button type="button" className="btn btn-primary" onClick={handleDownloadBackup}>
            <Download size={15} /> Download Backup (.json)
          </button>
        </div>

        <div className="card card-pad">
          <h3 style={{ margin: '0 0 6px', fontSize: 15, fontWeight: 700 }}>Restore Snapshot</h3>
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', margin: '0 0 14px' }}>
            Upload a previously exported `.json` backup file to restore the chapter database.
          </p>
          <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
            <Upload size={15} /> Upload JSON Backup
            <input type="file" accept=".json" style={{ display: 'none' }} onChange={handleRestoreFile} />
          </label>
        </div>

        <div className="card card-pad">
          <h3 style={{ margin: '0 0 6px', fontSize: 15, fontWeight: 700 }}>Reset Demo Dataset</h3>
          <p style={{ fontSize: 12.5, color: 'var(--text-muted)', margin: '0 0 14px' }}>
            Restore the initial pre-seeded Southern Leyte 19-LGU, 500-barangay, 423-school demo data.
          </p>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              resetToDemoData();
              setNotice({ type: 'success', text: 'Demo dataset restored.' });
            }}
          >
            <RotateCcw size={15} /> Reset to Seed Data
          </button>
        </div>
      </div>
    </div>
  );
}
