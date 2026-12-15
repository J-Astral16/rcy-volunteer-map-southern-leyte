import React, { useState, useMemo } from 'react';
import { CheckCircle2, ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function RegisterVolunteerPage({ editingVolunteer, onDone }) {
  const { db, geoIndex, addVolunteer, updateVolunteer } = useApp();

  const initialMuni = editingVolunteer?.muniPsgc || '806407000';
  const muniBgysInitial = geoIndex.barangays.filter((b) => b.muniPsgc === initialMuni);

  const [form, setForm] = useState({
    fullName: editingVolunteer?.fullName || '',
    gender: editingVolunteer?.gender || 'Female',
    bloodType: editingVolunteer?.bloodType || 'O+',
    contact: editingVolunteer?.contact || '',
    email: editingVolunteer?.email || '',
    emergencyContact: editingVolunteer?.emergencyContact || '',
    muniPsgc: initialMuni,
    barangayName: editingVolunteer?.barangayName || muniBgysInitial[0]?.name || '',
    basis: editingVolunteer?.basis || 'School-Based',
    schoolId: editingVolunteer?.schoolId || '',
    status: editingVolunteer?.status || 'Active',
    joinedDate: editingVolunteer?.joinedDate || '2026-12-15',
    categories: editingVolunteer?.categories || ['RCY Volunteers'],
    courses: editingVolunteer?.courses || [
      { courseId: 'crs-sfa', name: 'Standard First Aid (SFA)', issuedDate: '2026-06-01', expiryDate: '2028-06-01' },
    ],
  });

  const [savedNotice, setSavedNotice] = useState('');

  const muniObj = useMemo(
    () => geoIndex.municipalities.find((m) => m.psgc === form.muniPsgc),
    [geoIndex.municipalities, form.muniPsgc]
  );

  const muniBarangays = useMemo(
    () =>
      geoIndex.barangays
        .filter((b) => b.muniPsgc === form.muniPsgc)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [geoIndex.barangays, form.muniPsgc]
  );

  const selectedBgyObj = useMemo(
    () => muniBarangays.find((b) => b.name === form.barangayName) || muniBarangays[0],
    [muniBarangays, form.barangayName]
  );

  const muniSchools = useMemo(
    () =>
      db.schools
        .filter((s) => s.muniPsgc === form.muniPsgc)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [db.schools, form.muniPsgc]
  );

  const toggleCategory = (catName) => {
    setForm((prev) => {
      const exists = prev.categories.includes(catName);
      const next = exists
        ? prev.categories.filter((c) => c !== catName)
        : [...prev.categories, catName];
      return { ...prev, categories: next.length ? next : [catName] };
    });
  };

  const addCourseRow = () => {
    const crs = db.courses[0];
    setForm((prev) => ({
      ...prev,
      courses: [
        ...prev.courses,
        { courseId: crs.id, name: crs.name, issuedDate: '2026-12-15', expiryDate: '2028-12-15' },
      ],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const school = form.basis === 'School-Based' ? db.schools.find((s) => s.id === form.schoolId) : null;
    const payload = {
      ...form,
      muniName: muniObj?.name || 'Maasin City',
      provincialDistrict: muniObj?.provincialDistrict || '1st District',
      district: selectedBgyObj?.district || 'District 1',
      schoolId: school?.id || null,
      schoolName: school?.name || '',
      divisionId: school?.divisionId || '',
      divisionName: school?.divisionName || '',
      schoolDistrict: school?.schoolDistrict || '',
    };

    if (editingVolunteer) {
      updateVolunteer(editingVolunteer.id, payload);
      onDone();
    } else {
      const created = addVolunteer(payload);
      setSavedNotice(`Registered ${created.fullName} (${created.prcId}) successfully!`);
      setForm((prev) => ({
        ...prev,
        fullName: '',
        contact: '',
        email: '',
        emergencyContact: '',
      }));
    }
  };

  return (
    <div style={{ maxWidth: 880 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">{editingVolunteer ? 'Edit Volunteer Profile' : 'Register New Volunteer'}</h1>
          <p className="page-subtitle">
            Assign volunteer to a Southern Leyte municipality, barangay district, school/division, and Red Cross trainings.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onDone}>
          <ArrowLeft size={15} /> Back to Directory
        </button>
      </div>

      {savedNotice && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: '#dcfce7',
            border: '1px solid #86efac',
            color: '#166534',
            borderRadius: 10,
            padding: '10px 14px',
            fontSize: 13.5,
            fontWeight: 600,
            marginBottom: 14,
          }}
        >
          <CheckCircle2 size={17} /> {savedNotice}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        {/* Personal */}
        <div>
          <h3 style={{ margin: '0 0 10px', fontSize: 14.5, fontWeight: 700 }}>1. Personal & Contact Details</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
            <div>
              <label className="field-label">Full Name *</label>
              <input
                type="text"
                className="input"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="e.g., Angelica Dela Cruz"
              />
            </div>
            <div>
              <label className="field-label">Gender</label>
              <select className="select" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
              </select>
            </div>
            <div>
              <label className="field-label">Blood Type</label>
              <select className="select" value={form.bloodType} onChange={(e) => setForm({ ...form, bloodType: e.target.value })}>
                {['O+', 'A+', 'B+', 'AB+', 'O-', 'A-', 'B-', 'AB-'].map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Contact Number *</label>
              <input
                type="text"
                className="input"
                required
                value={form.contact}
                onChange={(e) => setForm({ ...form, contact: e.target.value })}
                placeholder="0917-000-0000"
              />
            </div>
            <div>
              <label className="field-label">Email</label>
              <input
                type="email"
                className="input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="volunteer@rcy-sl.ph"
              />
            </div>
            <div>
              <label className="field-label">Emergency Contact</label>
              <input
                type="text"
                className="input"
                value={form.emergencyContact}
                onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
                placeholder="Name · Contact Number"
              />
            </div>
          </div>
        </div>

        {/* Location & School */}
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
          <h3 style={{ margin: '0 0 10px', fontSize: 14.5, fontWeight: 700 }}>2. Geographic & School Assignment</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
            <div>
              <label className="field-label">Municipality / City *</label>
              <select
                className="select"
                value={form.muniPsgc}
                onChange={(e) => {
                  const psgc = e.target.value;
                  const firstBgy = geoIndex.barangays.find((b) => b.muniPsgc === psgc)?.name || '';
                  setForm({ ...form, muniPsgc: psgc, barangayName: firstBgy, schoolId: '' });
                }}
              >
                {geoIndex.municipalities.map((m) => (
                  <option key={m.psgc} value={m.psgc}>{m.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Barangay (Auto-assigns District)</label>
              <select
                className="select"
                value={form.barangayName}
                onChange={(e) => setForm({ ...form, barangayName: e.target.value })}
              >
                {muniBarangays.map((b) => (
                  <option key={b.psgc} value={b.name}>
                    {b.name} ({b.district})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label">Volunteer Basis</label>
              <select
                className="select"
                value={form.basis}
                onChange={(e) => setForm({ ...form, basis: e.target.value })}
              >
                <option value="School-Based">School-Based (RCY)</option>
                <option value="Community-Based">Community-Based</option>
              </select>
            </div>
            <div>
              <label className="field-label">Status</label>
              <select
                className="select"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          {form.basis === 'School-Based' && (
            <div style={{ marginTop: 12 }}>
              <label className="field-label">School / Council (Links Division & School District automatically)</label>
              <select
                className="select"
                value={form.schoolId}
                onChange={(e) => setForm({ ...form, schoolId: e.target.value })}
              >
                <option value="">— Select School in {muniObj?.name} ({muniSchools.length} schools) —</option>
                {muniSchools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} · {s.schoolDistrict} ({s.divisionName})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Categories */}
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
          <h3 style={{ margin: '0 0 8px', fontSize: 14.5, fontWeight: 700 }}>3. Volunteer Categories (Multi-select)</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {db.categories.map((cat) => {
              const checked = form.categories.includes(cat.name);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => toggleCategory(cat.name)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 999,
                    border: '1px solid',
                    borderColor: checked ? 'var(--prc-red)' : 'var(--border-strong)',
                    background: checked ? 'var(--prc-red-soft)' : '#fff',
                    color: checked ? 'var(--prc-red)' : 'var(--text-secondary)',
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {checked ? '✓ ' : ''}{cat.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Courses */}
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 700 }}>4. Red Cross Training & Expiry Tracking</h3>
            <button type="button" className="btn btn-secondary btn-sm" onClick={addCourseRow}>
              <Plus size={14} /> Add Course
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {form.courses.map((row, idx) => (
              <div
                key={idx}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '2fr 1fr 1fr auto',
                  gap: 8,
                  alignItems: 'center',
                }}
              >
                <select
                  className="select"
                  value={row.courseId}
                  onChange={(e) => {
                    const crs = db.courses.find((c) => c.id === e.target.value);
                    const next = [...form.courses];
                    next[idx] = { ...next[idx], courseId: crs.id, name: crs.name };
                    setForm({ ...form, courses: next });
                  }}
                >
                  {db.courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <input
                  type="date"
                  className="input"
                  value={row.issuedDate}
                  onChange={(e) => {
                    const next = [...form.courses];
                    next[idx] = { ...next[idx], issuedDate: e.target.value };
                    setForm({ ...form, courses: next });
                  }}
                />
                <input
                  type="date"
                  className="input"
                  value={row.expiryDate}
                  onChange={(e) => {
                    const next = [...form.courses];
                    next[idx] = { ...next[idx], expiryDate: e.target.value };
                    setForm({ ...form, courses: next });
                  }}
                />
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ color: '#b91c1c' }}
                  onClick={() =>
                    setForm({ ...form, courses: form.courses.filter((_, i) => i !== idx) })
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, borderTop: '1px solid var(--border)', paddingTop: 14 }}>
          <button type="button" className="btn btn-secondary" onClick={onDone}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            {editingVolunteer ? 'Save Changes' : 'Register Volunteer'}
          </button>
        </div>
      </form>
    </div>
  );
}
