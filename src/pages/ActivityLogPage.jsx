import React, { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ActivityLogPage() {
  const { db } = useApp();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return db.activityLogs || [];
    return (db.activityLogs || []).filter((l) =>
      `${l.user} ${l.role} ${l.action} ${l.target} ${l.details}`.toLowerCase().includes(q)
    );
  }, [db.activityLogs, search]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">System Activity & Audit Log</h1>
          <p className="page-subtitle">Tracks sign-ins, volunteer registrations, school updates, imports, and backups.</p>
        </div>
        <div style={{ position: 'relative', width: 280 }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: 11, color: '#9ca3af' }} />
          <input
            type="text"
            className="input"
            style={{ paddingLeft: 30 }}
            placeholder="Filter audit log..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>User</th>
                <th>Action</th>
                <th>Target</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((log) => (
                <tr key={log.id}>
                  <td style={{ whiteSpace: 'nowrap', fontSize: 12, color: 'var(--text-muted)' }}>{log.timestamp}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{log.user}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{log.role}</div>
                  </td>
                  <td>
                    <span className="badge badge-blue">{log.action}</span>
                  </td>
                  <td style={{ fontWeight: 500 }}>{log.target}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
