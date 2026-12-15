import React from 'react';
import { RotateCcw, Trash2, Archive } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function ArchivedVolunteersPage() {
  const { archivedVolunteers, restoreVolunteer, deleteVolunteerPermanent, can } = useApp();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Archived Volunteers</h1>
          <p className="page-subtitle">
            Soft-deleted or inactive historical records ({archivedVolunteers.length} archived). Restore anytime.
          </p>
        </div>
      </div>

      <div className="card">
        {archivedVolunteers.length === 0 ? (
          <div style={{ padding: 36, textAlign: 'center', color: 'var(--text-muted)' }}>
            <Archive size={28} style={{ opacity: 0.45, marginBottom: 8 }} />
            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>No archived volunteers</div>
            <div style={{ fontSize: 12.5, marginTop: 4 }}>
              Volunteers archived from the directory will appear here for safe keeping or restoration.
            </div>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Volunteer</th>
                  <th>Location</th>
                  <th>Archived Date</th>
                  <th>Reason</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {archivedVolunteers.map((v) => (
                  <tr key={v.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{v.fullName}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{v.prcId}</div>
                    </td>
                    <td>
                      {v.muniName}, Brgy. {v.barangayName}
                    </td>
                    <td>{v.archivedAt || '—'}</td>
                    <td>{v.archivedReason || '—'}</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ marginRight: 6 }}
                        onClick={() => restoreVolunteer(v.id)}
                      >
                        <RotateCcw size={13} /> Restore
                      </button>
                      {can('manageUsers') && (
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => deleteVolunteerPermanent(v.id)}
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
