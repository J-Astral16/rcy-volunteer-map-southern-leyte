import React, { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Download,
  Edit3,
  Trash2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { exportRowsToXlsx } from '../utils/helpers';

export default function SchoolsPage({ onNavigateImport }) {
  const { db, divisions, geoIndex, activeVolunteers, addSchool, updateSchool, deleteSchool, can } = useApp();
  const [search, setSearch] = useState('');
  const [divFilter, setDivFilter] = useState('');
  const [distFilter, setDistFilter] = useState('');
  const [muniFilter, setMuniFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [levelFilter, setLevelFilter] = useState('');
  const [page, setPage] = useState(1);
  const [modalSchool, setModalSchool] = useState(null); // null | {} | existing

  const PAGE_SIZE = 15;

  const volCountsBySchool = useMemo(() => {
    const map = {};
    for (const v of activeVolunteers) {
      if (v.schoolId) map[v.schoolId] = (map[v.schoolId] || 0) + 1;
    }
    return map;
  }, [activeVolunteers]);

  const districtOptions = useMemo(() => {
    return db.schoolDistricts.filter((sd) => !divFilter || sd.divisionId === divFilter);
  }, [db.schoolDistricts, divFilter]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db.schools.filter((s) => {
      if (divFilter && s.divisionId !== divFilter) return false;
      if (distFilter && s.schoolDistrictId !== distFilter) return false;
      if (muniFilter && s.muniPsgc !== muniFilter) return false;
      if (statusFilter && s.rcyCouncilStatus !== statusFilter) return false;
      if (levelFilter && s.level !== levelFilter) return false;
      if (q) {
        const hay = `${s.name} ${s.schoolIdCode} ${s.schoolDistrict} ${s.muniName} ${s.barangayName} ${s.adviserName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [db.schools, search, divFilter, distFilter, muniFilter, statusFilter, levelFilter]);

  const activeCouncils = db.schools.filter((s) => s.rcyCouncilStatus === 'Active Council').length;
  const targetCouncils = db.schools.filter((s) => s.rcyCouncilStatus === 'Target / No Council').length;
  const totalSchoolVols = activeVolunteers.filter((v) => v.basis === 'School-Based').length;

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleExport = () => {
    const rows = filtered.map((s) => ({
      'School ID': s.schoolIdCode,
      'School Name': s.name,
      Level: s.level,
      Division: s.divisionName,
      'School District': s.schoolDistrict,
      Municipality: s.muniName,
      Barangay: s.barangayName,
      'RCY Council Status': s.rcyCouncilStatus,
      'RCY Volunteers': volCountsBySchool[s.id] || 0,
      Adviser: s.adviserName || '-',
      'Last DRRM Drill': s.lastDrillDate || '-',
    }));
    exportRowsToXlsx(rows, 'southern-leyte-schools.xlsx', 'Schools');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Schools, Divisions & Districts Directory</h1>
          <p className="page-subtitle">
            Tracking all {db.schools.length} schools across {divisions.length} divisions and {db.schoolDistricts.length} school districts in Southern Leyte.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {can('excelImport') && (
            <button type="button" className="btn btn-secondary" onClick={onNavigateImport}>
              Import Official Masterlist
            </button>
          )}
          {can('exportReports') && (
            <button type="button" className="btn btn-secondary" onClick={handleExport}>
              <Download size={15} /> Export Excel
            </button>
          )}
          {can('manageSchools') && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                setModalSchool({
                  isNew: true,
                  schoolIdCode: String(122500 + db.schools.length),
                  name: '',
                  level: 'Elementary',
                  divisionId: 'div-sl',
                  schoolDistrictId: db.schoolDistricts[5]?.id || db.schoolDistricts[0].id,
                  muniPsgc: '806407000',
                  barangayName: 'Abgao',
                  rcyCouncilStatus: 'Active Council',
                  adviserName: '',
                  evacuationCapable: true,
                })
              }
            >
              <Plus size={15} /> Add School
            </button>
          )}
        </div>
      </div>

      {/* KPIs */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Schools</div>
          <div className="kpi-value">{db.schools.length}</div>
          <div className="kpi-foot">{divisions.length} Divisions · {db.schoolDistricts.length} School Districts</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Active RCY Councils</div>
          <div className="kpi-value" style={{ color: 'var(--success)' }}>{activeCouncils}</div>
          <div className="kpi-foot">
            {db.schools.length ? Math.round((activeCouncils / db.schools.length) * 100) : 0}% chapter coverage
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Target / No Council Yet</div>
          <div className="kpi-value" style={{ color: 'var(--prc-red)' }}>{targetCouncils}</div>
          <div className="kpi-foot">Priority schools for RCY organization</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">School-Based RCY Manpower</div>
          <div className="kpi-value">{totalSchoolVols}</div>
          <div className="kpi-foot">Linked directly to school councils</div>
        </div>
      </div>

      {/* Filters */}
      <div className="card card-pad" style={{ marginBottom: 14 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(165px, 1fr))', gap: 10 }}>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: 11, color: '#9ca3af' }} />
            <input
              type="text"
              className="input"
              style={{ paddingLeft: 30 }}
              placeholder="School name, ID, adviser..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <select
            className="select"
            value={divFilter}
            onChange={(e) => {
              setDivFilter(e.target.value);
              setDistFilter('');
              setPage(1);
            }}
          >
            <option value="">All Divisions ({divisions.length})</option>
            {divisions.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>

          <select
            className="select"
            value={distFilter}
            onChange={(e) => {
              setDistFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All School Districts ({districtOptions.length})</option>
            {districtOptions.map((sd) => (
              <option key={sd.id} value={sd.id}>{sd.name}</option>
            ))}
          </select>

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
              <option key={m.psgc} value={m.psgc}>{m.name}</option>
            ))}
          </select>

          <select
            className="select"
            value={levelFilter}
            onChange={(e) => {
              setLevelFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All School Levels</option>
            <option value="Elementary">Elementary</option>
            <option value="Junior/Senior High School">Junior/Senior High School</option>
            <option value="Integrated School">Integrated School</option>
            <option value="College / University">College / University</option>
          </select>

          <select
            className="select"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All Council Statuses</option>
            <option value="Active Council">Active Council</option>
            <option value="Inactive">Inactive</option>
            <option value="Target / No Council">Target / No Council</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>School & DepEd ID</th>
                <th>Division & School District</th>
                <th>Municipality / Barangay</th>
                <th>RCY Council</th>
                <th>RCY Manpower</th>
                {can('manageSchools') && <th style={{ textAlign: 'right' }}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {pageRows.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <GraduationCap size={16} color="#c8102e" />
                      <div>
                        <div style={{ fontWeight: 600 }}>{s.name}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                          ID: {s.schoolIdCode} · {s.level}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{s.schoolDistrict}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{s.divisionName}</div>
                  </td>
                  <td>
                    <div>{s.muniName}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      Brgy. {s.barangayName} ({s.barangayDistrict})
                    </div>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        s.rcyCouncilStatus === 'Active Council'
                          ? 'badge-green'
                          : s.rcyCouncilStatus === 'Inactive'
                            ? 'badge-amber'
                            : 'badge-red'
                      }`}
                    >
                      {s.rcyCouncilStatus}
                    </span>
                    {s.adviserName && (
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
                        Adviser: {s.adviserName}
                      </div>
                    )}
                  </td>
                  <td>
                    <strong>{volCountsBySchool[s.id] || 0}</strong> volunteers
                  </td>
                  {can('manageSchools') && (
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setModalSchool({ ...s, isNew: false })}
                      >
                        <Edit3 size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ color: '#b91c1c' }}
                        onClick={() => deleteSchool(s.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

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
            Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} schools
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

      {/* Add/Edit School Modal */}
      {modalSchool && (
        <SchoolFormModal
          initial={modalSchool}
          divisions={divisions}
          schoolDistricts={db.schoolDistricts}
          geoIndex={geoIndex}
          onClose={() => setModalSchool(null)}
          onSave={(data) => {
            if (modalSchool.isNew) addSchool(data);
            else updateSchool(modalSchool.id, data);
            setModalSchool(null);
          }}
        />
      )}
    </div>
  );
}

function SchoolFormModal({ initial, divisions, schoolDistricts, geoIndex, onClose, onSave }) {
  const [form, setForm] = useState(initial);
  const muniBgys = geoIndex.barangays.filter((b) => b.muniPsgc === form.muniPsgc);

  const handleSubmit = (e) => {
    e.preventDefault();
    const divObj = divisions.find((d) => d.id === form.divisionId);
    const sdObj = schoolDistricts.find((sd) => sd.id === form.schoolDistrictId);
    const muniObj = geoIndex.municipalities.find((m) => m.psgc === form.muniPsgc);
    const bgyObj = muniBgys.find((b) => b.name === form.barangayName) || muniBgys[0];

    onSave({
      ...form,
      divisionName: divObj?.name || '',
      schoolDistrict: sdObj?.name || '',
      muniName: muniObj?.name || '',
      barangayDistrict: bgyObj?.district || 'District 1',
      coordinates: form.coordinates || bgyObj?.centroid || [124.84, 10.13],
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ fontWeight: 700 }}>{initial.isNew ? 'Add New School' : 'Edit School'}</div>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label className="field-label">School Name *</label>
              <input
                type="text"
                className="input"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label">DepEd / School ID</label>
              <input
                type="text"
                className="input"
                value={form.schoolIdCode}
                onChange={(e) => setForm({ ...form, schoolIdCode: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label">School Level</label>
              <select className="select" value={form.level} onChange={(e) => setForm({ ...form, level: e.target.value })}>
                <option value="Elementary">Elementary</option>
                <option value="Junior/Senior High School">Junior/Senior High School</option>
                <option value="Integrated School">Integrated School</option>
                <option value="College / University">College / University</option>
              </select>
            </div>
            <div>
              <label className="field-label">Division</label>
              <select
                className="select"
                value={form.divisionId}
                onChange={(e) => setForm({ ...form, divisionId: e.target.value })}
              >
                {divisions.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">School District</label>
              <select
                className="select"
                value={form.schoolDistrictId}
                onChange={(e) => setForm({ ...form, schoolDistrictId: e.target.value })}
              >
                {schoolDistricts.map((sd) => (
                  <option key={sd.id} value={sd.id}>{sd.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Municipality</label>
              <select
                className="select"
                value={form.muniPsgc}
                onChange={(e) => {
                  const first = geoIndex.barangays.find((b) => b.muniPsgc === e.target.value)?.name || '';
                  setForm({ ...form, muniPsgc: e.target.value, barangayName: first });
                }}
              >
                {geoIndex.municipalities.map((m) => (
                  <option key={m.psgc} value={m.psgc}>{m.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Barangay</label>
              <select
                className="select"
                value={form.barangayName}
                onChange={(e) => setForm({ ...form, barangayName: e.target.value })}
              >
                {muniBgys.map((b) => (
                  <option key={b.psgc} value={b.name}>{b.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">RCY Council Status</label>
              <select
                className="select"
                value={form.rcyCouncilStatus}
                onChange={(e) => setForm({ ...form, rcyCouncilStatus: e.target.value })}
              >
                <option value="Active Council">Active Council</option>
                <option value="Inactive">Inactive</option>
                <option value="Target / No Council">Target / No Council</option>
              </select>
            </div>
            <div>
              <label className="field-label">RCY School Adviser</label>
              <input
                type="text"
                className="input"
                value={form.adviserName}
                onChange={(e) => setForm({ ...form, adviserName: e.target.value })}
                placeholder="Teacher / Adviser Name"
              />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save School</button>
          </div>
        </form>
      </div>
    </div>
  );
}
