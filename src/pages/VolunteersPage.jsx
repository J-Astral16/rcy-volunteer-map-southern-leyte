import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Download,
  UserPlus,
  Eye,
  Edit3,
  Archive,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import VolunteerDetailModal from '../components/VolunteerDetailModal';
import { exportRowsToXlsx, getVolunteerCourseAlert } from '../utils/helpers';

export default function VolunteersPage({
  initialFilter,
  onClearInitialFilter,
  onNavigateRegister,
  onEditVolunteer,
}) {
  const { db, geoIndex, activeVolunteers, archiveVolunteer, can } = useApp();
  const [search, setSearch] = useState('');
  const [muniFilter, setMuniFilter] = useState(initialFilter?.muniPsgc || '');
  const [basisFilter, setBasisFilter] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [certFilter, setCertFilter] = useState(initialFilter?.certAlert || '');
  const [page, setPage] = useState(1);
  const [selectedVol, setSelectedVol] = useState(null);
  const [archiveTarget, setArchiveTarget] = useState(null);
  const [archiveReason, setArchiveReason] = useState('Relocated / Graduated');

  const PAGE_SIZE = 15;
  const warningDays = db.settings?.expiryWarningDays || 60;

  useEffect(() => {
    if (initialFilter) {
      if (initialFilter.muniPsgc !== undefined) setMuniFilter(initialFilter.muniPsgc);
      if (initialFilter.certAlert !== undefined) setCertFilter(initialFilter.certAlert);
      setPage(1);
      onClearInitialFilter?.();
    }
  }, [initialFilter, onClearInitialFilter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeVolunteers.filter((v) => {
      if (muniFilter && v.muniPsgc !== muniFilter) return false;
      if (basisFilter && v.basis !== basisFilter) return false;
      if (statusFilter && v.status !== statusFilter) return false;
      if (catFilter && !(v.categories || []).includes(catFilter)) return false;
      if (certFilter === 'needs-renewal') {
        const alert = getVolunteerCourseAlert(v, warningDays);
        if (alert === 'valid') return false;
      }
      if (q) {
        const hay = `${v.fullName} ${v.prcId} ${v.contact} ${v.barangayName} ${v.muniName} ${v.schoolName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeVolunteers, search, muniFilter, basisFilter, catFilter, statusFilter, certFilter, warningDays]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleExport = () => {
    const rows = filtered.map((v) => ({
      'PRC ID': v.prcId,
      'Full Name': v.fullName,
      Gender: v.gender,
      'Blood Type': v.bloodType,
      Contact: v.contact,
      Municipality: v.muniName,
      District: v.district,
      Barangay: v.barangayName,
      Basis: v.basis,
      School: v.schoolName || '-',
      Division: v.divisionName || '-',
      Categories: (v.categories || []).join(', '),
      Courses: (v.courses || []).map((c) => `${c.name} (exp ${c.expiryDate})`).join('; '),
      Status: v.status,
    }));
    exportRowsToXlsx(rows, 'southern-leyte-volunteers.xlsx', 'Volunteers');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Volunteers Directory</h1>
          <p className="page-subtitle">
            Showing {filtered.length} of {activeVolunteers.length} active volunteers across Southern Leyte
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {can('exportReports') && (
            <button type="button" className="btn btn-secondary" onClick={handleExport}>
              <Download size={15} /> Export Excel
            </button>
          )}
          {can('registerVolunteer') && (
            <button type="button" className="btn btn-primary" onClick={onNavigateRegister}>
              <UserPlus size={15} /> Register Volunteer
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="card card-pad" style={{ marginBottom: 14 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))',
            gap: 10,
          }}
        >
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 11, color: '#9ca3af' }} />
            <input
              type="text"
              className="input"
              style={{ paddingLeft: 30 }}
              placeholder="Name, PRC ID, Brgy, School..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <select
            className="select"
            value={muniFilter}
            onChange={(e) => {
              setMuniFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Municipalities (19)</option>
            {geoIndex.municipalities.map((m) => (
              <option key={m.psgc} value={m.psgc}>
                {m.name}
              </option>
            ))}
          </select>

          <select
            className="select"
            value={basisFilter}
            onChange={(e) => {
              setBasisFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Bases (School & Comm.)</option>
            <option value="School-Based">School-Based</option>
            <option value="Community-Based">Community-Based</option>
          </select>

          <select
            className="select"
            value={catFilter}
            onChange={(e) => {
              setCatFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Categories</option>
            {db.categories.map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            className="select"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>

          <select
            className="select"
            value={certFilter}
            onChange={(e) => {
              setCertFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Course Statuses</option>
            <option value="needs-renewal">Needs Renewal (Expiring/Expired)</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Volunteer</th>
                <th>Location</th>
                <th>Basis / School</th>
                <th>Categories</th>
                <th>Courses & Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>
                    No volunteers match your filters.
                  </td>
                </tr>
              ) : (
                pageRows.map((v) => {
                  const certAlert = getVolunteerCourseAlert(v, warningDays);
                  return (
                    <tr key={v.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{v.fullName}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                          {v.prcId} · {v.bloodType} · {v.contact}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{v.muniName}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                          Brgy. {v.barangayName} ({v.district})
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${v.basis === 'School-Based' ? 'badge-blue' : 'badge-amber'}`}>
                          {v.basis}
                        </span>
                        {v.schoolName && (
                          <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 3, maxWidth: 210, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {v.schoolName}
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, maxWidth: 200 }}>
                          {(v.categories || []).map((c) => (
                            <span key={c} className="badge badge-gray" style={{ fontSize: 11 }}>
                              {c}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span className={`badge ${v.status === 'Active' ? 'badge-green' : 'badge-gray'}`}>
                            {v.status}
                          </span>
                          {certAlert === 'expired' && (
                            <span className="badge badge-red">
                              <ShieldAlert size={11} /> Cert Expired
                            </span>
                          )}
                          {certAlert === 'expiring' && (
                            <span className="badge badge-amber">Expiring Soon</span>
                          )}
                        </div>
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => setSelectedVol(v)}
                          title="Inspect profile"
                        >
                          <Eye size={14} />
                        </button>
                        {can('editVolunteer') && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => onEditVolunteer(v)}
                            title="Edit volunteer"
                          >
                            <Edit3 size={14} />
                          </button>
                        )}
                        {can('archiveVolunteer') && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ color: '#b91c1c' }}
                            onClick={() => setArchiveTarget(v)}
                            title="Archive volunteer"
                          >
                            <Archive size={14} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 14px',
            borderTop: '1px solid var(--border)',
            fontSize: 12.5,
            color: 'var(--text-muted)',
          }}
        >
          <span>
            Page {safePage} of {totalPages}
          </span>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft size={14} /> Prev
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      <VolunteerDetailModal
        volunteer={selectedVol}
        onClose={() => setSelectedVol(null)}
        onEdit={onEditVolunteer}
        onArchive={(v) => setArchiveTarget(v)}
      />

      {archiveTarget && (
        <div className="modal-backdrop" onClick={() => setArchiveTarget(null)}>
          <div className="modal-card" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ fontWeight: 700 }}>Archive Volunteer</div>
            </div>
            <div className="modal-body">
              <p style={{ fontSize: 13.5, margin: '0 0 12px' }}>
                Archive <strong>{archiveTarget.fullName}</strong> ({archiveTarget.prcId})? They can be restored anytime under Archived Volunteers.
              </p>
              <label className="field-label">Reason</label>
              <input
                type="text"
                className="input"
                value={archiveReason}
                onChange={(e) => setArchiveReason(e.target.value)}
              />
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setArchiveTarget(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  archiveVolunteer(archiveTarget.id, archiveReason);
                  setArchiveTarget(null);
                }}
              >
                Confirm Archive
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
