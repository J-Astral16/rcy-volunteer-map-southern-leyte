import React, { useState } from 'react';
import { Plus, Tags, Award } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function CategoriesCoursesPage() {
  const { db, activeVolunteers, addCategory, addCourse, can } = useApp();
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [crsName, setCrsName] = useState('');
  const [crsMonths, setCrsMonths] = useState(24);

  const handleAddCat = (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    addCategory({ name: catName.trim(), color: '#c8102e', description: catDesc.trim() || 'Red Cross volunteer service unit' });
    setCatName('');
    setCatDesc('');
  };

  const handleAddCourse = (e) => {
    e.preventDefault();
    if (!crsName.trim()) return;
    addCourse({ name: crsName.trim(), validityMonths: Number(crsMonths) || 24, categoryId: db.categories[0]?.id });
    setCrsName('');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Volunteer Categories & Training Courses</h1>
          <p className="page-subtitle">
            Manage Red Cross service categories and certification validity periods for expiry alerts.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
        <div className="card card-pad">
          <h3 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 7 }}>
            <Tags size={16} color="#c8102e" /> Volunteer Categories ({db.categories.length})
          </h3>
          {can('manageSchools') && (
            <form onSubmit={handleAddCat} style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <input
                type="text"
                className="input"
                placeholder="Category name..."
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
              />
              <input
                type="text"
                className="input"
                placeholder="Description..."
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm" style={{ height: 38 }}>
                <Plus size={14} /> Add
              </button>
            </form>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {db.categories.map((c) => {
              const count = activeVolunteers.filter((v) => (v.categories || []).includes(c.name)).length;
              return (
                <div key={c.id} style={{ padding: '9px 12px', border: '1px solid var(--border)', borderRadius: 9, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{c.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{c.description}</div>
                  </div>
                  <span className="badge badge-blue">{count} vol</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card card-pad">
          <h3 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 7 }}>
            <Award size={16} color="#15803d" /> Red Cross Training Courses ({db.courses.length})
          </h3>
          {can('manageSchools') && (
            <form onSubmit={handleAddCourse} style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <input
                type="text"
                className="input"
                placeholder="Course name..."
                value={crsName}
                onChange={(e) => setCrsName(e.target.value)}
              />
              <input
                type="number"
                className="input"
                style={{ width: 110 }}
                min={6}
                max={60}
                value={crsMonths}
                onChange={(e) => setCrsMonths(e.target.value)}
                title="Validity in months"
              />
              <button type="submit" className="btn btn-primary btn-sm" style={{ height: 38 }}>
                <Plus size={14} /> Add
              </button>
            </form>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {db.courses.map((crs) => {
              const holders = activeVolunteers.filter((v) =>
                (v.courses || []).some((x) => x.courseId === crs.id || x.name === crs.name)
              ).length;
              return (
                <div key={crs.id} style={{ padding: '9px 12px', border: '1px solid var(--border)', borderRadius: 9, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{crs.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Validity: {crs.validityMonths} months</div>
                  </div>
                  <span className="badge badge-green">{holders} certified</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
