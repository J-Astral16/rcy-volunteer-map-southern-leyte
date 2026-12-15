import React, { useState, useMemo } from 'react';
import { MapPin, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function LocationsPage() {
  const { db, divisions, geoIndex, activeVolunteers, addSchoolDistrict, can } = useApp();
  const [selectedMuni, setSelectedMuni] = useState('806407000');
  const [newDistName, setNewDistName] = useState('');
  const [newDistDiv, setNewDistDiv] = useState('div-sl');

  const muniBgys = useMemo(
    () => geoIndex.barangays.filter((b) => b.muniPsgc === selectedMuni),
    [geoIndex.barangays, selectedMuni]
  );

  const schCountByDistrict = useMemo(() => {
    const map = {};
    for (const s of db.schools) map[s.schoolDistrictId] = (map[s.schoolDistrictId] || 0) + 1;
    return map;
  }, [db.schools]);

  const volCountByBgy = useMemo(() => {
    const map = {};
    for (const v of activeVolunteers) {
      if (v.muniPsgc === selectedMuni) map[v.barangayName] = (map[v.barangayName] || 0) + 1;
    }
    return map;
  }, [activeVolunteers, selectedMuni]);

  const handleAddSchoolDistrict = (e) => {
    e.preventDefault();
    if (!newDistName.trim()) return;
    addSchoolDistrict({
      name: newDistName.trim(),
      divisionId: newDistDiv,
      muniPsgc: selectedMuni,
    });
    setNewDistName('');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Locations, Divisions & Districts</h1>
          <p className="page-subtitle">
            PSGC 2026 administrative hierarchy: 19 Municipalities/Cities, 500 Barangays, 3 Divisions, and {db.schoolDistricts.length} School Districts.
          </p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
        {/* Left: Divisions & School Districts */}
        <div className="card card-pad">
          <h3 style={{ margin: '0 0 12px', fontSize: 15, fontWeight: 700 }}>
            DepEd Divisions & School Districts ({db.schoolDistricts.length})
          </h3>
          {can('manageSchools') && (
            <form onSubmit={handleAddSchoolDistrict} style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              <input
                type="text"
                className="input"
                placeholder="New School District name..."
                value={newDistName}
                onChange={(e) => setNewDistName(e.target.value)}
              />
              <select className="select" style={{ width: 170 }} value={newDistDiv} onChange={(e) => setNewDistDiv(e.target.value)}>
                {divisions.map((d) => (
                  <option key={d.id} value={d.id}>{d.shortName}</option>
                ))}
              </select>
              <button type="submit" className="btn btn-primary btn-sm" style={{ height: 38 }}>
                <Plus size={14} /> Add
              </button>
            </form>
          )}
          <div style={{ maxHeight: 440, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {db.schoolDistricts.map((sd) => {
              const div = divisions.find((d) => d.id === sd.divisionId);
              const schCount = schCountByDistrict[sd.id] || 0;
              return (
                <div
                  key={sd.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 10px',
                    borderRadius: 8,
                    border: '1px solid var(--border)',
                    fontSize: 13,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{sd.name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{div?.name}</div>
                  </div>
                  <span className="badge badge-blue">{schCount} schools</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Municipality & Barangay Directory */}
        <div className="card card-pad">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
              <MapPin size={16} color="#c8102e" /> Barangays by LGU ({muniBgys.length})
            </h3>
            <select
              className="select"
              style={{ width: 200 }}
              value={selectedMuni}
              onChange={(e) => setSelectedMuni(e.target.value)}
            >
              {geoIndex.municipalities.map((m) => (
                <option key={m.psgc} value={m.psgc}>
                  {m.name} ({m.barangayCount})
                </option>
              ))}
            </select>
          </div>
          <div style={{ maxHeight: 440, overflowY: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>PSGC</th>
                  <th>Barangay</th>
                  <th>District</th>
                  <th>Volunteers</th>
                </tr>
              </thead>
              <tbody>
                {muniBgys.map((b) => {
                  const vCount = volCountByBgy[b.name] || 0;
                  return (
                    <tr key={b.psgc}>
                      <td style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>{b.psgc}</td>
                      <td style={{ fontWeight: 600 }}>{b.name}</td>
                      <td>{b.district}</td>
                      <td>
                        <span className={`badge ${vCount === 0 ? 'badge-red' : 'badge-green'}`}>
                          {vCount}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
