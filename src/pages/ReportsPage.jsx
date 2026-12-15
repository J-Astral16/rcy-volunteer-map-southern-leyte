import React, { useState, useMemo } from 'react';
import { Printer, Download, AlertTriangle, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { exportRowsToXlsx, getVolunteerCourseAlert } from '../utils/helpers';

export default function ReportsPage() {
  const { db, divisions, geoIndex, activeVolunteers } = useApp();
  const [tab, setTab] = useState('municipality');
  const warningDays = db.settings?.expiryWarningDays || 60;

  const muniRows = useMemo(() => {
    return geoIndex.municipalities.map((m) => {
      const vols = activeVolunteers.filter((v) => v.muniPsgc === m.psgc);
      const schs = db.schools.filter((s) => s.muniPsgc === m.psgc);
      const activeCouncils = schs.filter((s) => s.rcyCouncilStatus === 'Active Council').length;
      const bgysWithVol = new Set(vols.map((v) => v.barangayName)).size;
      return {
        municipality: m.name,
        provincialDistrict: m.provincialDistrict,
        totalVolunteers: vols.length,
        schoolBased: vols.filter((v) => v.basis === 'School-Based').length,
        commBased: vols.filter((v) => v.basis === 'Community-Based').length,
        active: vols.filter((v) => v.status === 'Active').length,
        inactive: vols.filter((v) => v.status === 'Inactive').length,
        barangayCoverage: `${bgysWithVol} / ${m.barangayCount}`,
        schools: schs.length,
        activeCouncils,
      };
    });
  }, [geoIndex.municipalities, activeVolunteers, db.schools]);

  const districtRows = useMemo(() => {
    return db.schoolDistricts.map((sd) => {
      const div = divisions.find((d) => d.id === sd.divisionId);
      const schs = db.schools.filter((s) => s.schoolDistrictId === sd.id);
      const activeC = schs.filter((s) => s.rcyCouncilStatus === 'Active Council').length;
      const vols = activeVolunteers.filter((v) => v.schoolDistrict === sd.name).length;
      return {
        district: sd.name,
        division: div?.shortName || '',
        totalSchools: schs.length,
        activeCouncils: activeC,
        targetSchools: schs.filter((s) => s.rcyCouncilStatus === 'Target / No Council').length,
        coveragePct: schs.length ? Math.round((activeC / schs.length) * 100) : 0,
        rcyVolunteers: vols,
      };
    });
  }, [db.schoolDistricts, db.schools, divisions, activeVolunteers]);

  const categoryRows = useMemo(() => {
    return db.categories.map((c) => {
      const vols = activeVolunteers.filter((v) => (v.categories || []).includes(c.name));
      return {
        category: c.name,
        description: c.description,
        total: vols.length,
        active: vols.filter((v) => v.status === 'Active').length,
        schoolBased: vols.filter((v) => v.basis === 'School-Based').length,
        commBased: vols.filter((v) => v.basis === 'Community-Based').length,
      };
    });
  }, [db.categories, activeVolunteers]);

  const complianceList = useMemo(() => {
    return activeVolunteers
      .map((v) => ({ ...v, alert: getVolunteerCourseAlert(v, warningDays) }))
      .filter((v) => v.alert !== 'valid');
  }, [activeVolunteers, warningDays]);

  const zeroVolBarangays = useMemo(() => {
    const counts = {};
    for (const v of activeVolunteers) {
      counts[`${v.muniPsgc}:${v.barangayName}`] = true;
    }
    return geoIndex.barangays.filter((b) => !counts[`${b.muniPsgc}:${b.name}`]);
  }, [activeVolunteers, geoIndex.barangays]);

  const handleExport = () => {
    if (tab === 'municipality') exportRowsToXlsx(muniRows, 'prc-sl-municipality-report.xlsx', 'By Municipality');
    else if (tab === 'districts') exportRowsToXlsx(districtRows, 'prc-sl-school-district-report.xlsx', 'School Districts');
    else if (tab === 'categories') exportRowsToXlsx(categoryRows, 'prc-sl-category-report.xlsx', 'Categories');
    else {
      const rows = complianceList.map((v) => ({
        'PRC ID': v.prcId,
        Name: v.fullName,
        Municipality: v.muniName,
        Barangay: v.barangayName,
        Alert: v.alert.toUpperCase(),
        Courses: (v.courses || []).map((c) => `${c.name} (${c.expiryDate})`).join('; '),
      }));
      exportRowsToXlsx(rows, 'prc-sl-cert-alerts.xlsx', 'Compliance Alerts');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Chapter Reports & Readiness Analytics</h1>
          <p className="page-subtitle">
            Official Southern Leyte Red Cross summaries ready for Excel export or printing.
          </p>
        </div>
        <div className="no-print" style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-secondary" onClick={handleExport}>
            <Download size={15} /> Export Excel
          </button>
          <button type="button" className="btn btn-primary" onClick={() => window.print()}>
            <Printer size={15} /> Print Report
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="no-print" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
        {[
          { id: 'municipality', label: 'By Municipality (19 LGUs)' },
          { id: 'districts', label: 'By Division & School District' },
          { id: 'categories', label: 'By Volunteer Category' },
          { id: 'alerts', label: `Readiness & Gap Alerts (${complianceList.length + zeroVolBarangays.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            className={`btn ${tab === t.id ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'municipality' && (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Municipality / City</th>
                  <th>Congressional</th>
                  <th>Volunteers</th>
                  <th>School-Based</th>
                  <th>Community</th>
                  <th>Active / Inactive</th>
                  <th>Barangay Coverage</th>
                  <th>Schools (Active RCY)</th>
                </tr>
              </thead>
              <tbody>
                {muniRows.map((r) => (
                  <tr key={r.municipality}>
                    <td style={{ fontWeight: 600 }}>{r.municipality}</td>
                    <td>{r.provincialDistrict}</td>
                    <td><strong>{r.totalVolunteers}</strong></td>
                    <td>{r.schoolBased}</td>
                    <td>{r.commBased}</td>
                    <td>{r.active} / {r.inactive}</td>
                    <td>{r.barangayCoverage}</td>
                    <td>{r.schools} ({r.activeCouncils} active)</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'districts' && (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>School District</th>
                  <th>Division</th>
                  <th>Total Schools</th>
                  <th>Active RCY Councils</th>
                  <th>Target / No Council</th>
                  <th>Coverage %</th>
                  <th>RCY Volunteers</th>
                </tr>
              </thead>
              <tbody>
                {districtRows.map((r) => (
                  <tr key={r.district}>
                    <td style={{ fontWeight: 600 }}>{r.district}</td>
                    <td>{r.division}</td>
                    <td>{r.totalSchools}</td>
                    <td style={{ color: 'var(--success)', fontWeight: 700 }}>{r.activeCouncils}</td>
                    <td style={{ color: 'var(--prc-red)' }}>{r.targetSchools}</td>
                    <td>{r.coveragePct}%</td>
                    <td><strong>{r.rcyVolunteers}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'categories' && (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Description</th>
                  <th>Total Assigned</th>
                  <th>Active</th>
                  <th>School-Based</th>
                  <th>Community-Based</th>
                </tr>
              </thead>
              <tbody>
                {categoryRows.map((r) => (
                  <tr key={r.category}>
                    <td style={{ fontWeight: 600 }}>{r.category}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{r.description}</td>
                    <td><strong>{r.total}</strong></td>
                    <td>{r.active}</td>
                    <td>{r.schoolBased}</td>
                    <td>{r.commBased}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'alerts' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16 }}>
          <div className="card card-pad">
            <h3 style={{ margin: '0 0 10px', fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 7 }}>
              <ShieldAlert size={17} color="#b45309" /> Training Renewal Alerts ({complianceList.length})
            </h3>
            <div style={{ maxHeight: 380, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {complianceList.map((v) => (
                <div key={v.id} style={{ padding: '8px 10px', border: '1px solid var(--border)', borderRadius: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{v.fullName}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      {v.muniName} · Brgy. {v.barangayName}
                    </div>
                  </div>
                  <span className={`badge ${v.alert === 'expired' ? 'badge-red' : 'badge-amber'}`}>
                    {v.alert === 'expired' ? 'Expired' : 'Expiring Soon'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="card card-pad">
            <h3 style={{ margin: '0 0 10px', fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 7 }}>
              <AlertTriangle size={17} color="#c8102e" /> Zero-Volunteer Barangays ({zeroVolBarangays.length} of 500)
            </h3>
            <div style={{ maxHeight: 380, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {zeroVolBarangays.slice(0, 80).map((b) => (
                <div key={b.psgc} style={{ padding: '6px 10px', background: '#fef2f2', borderRadius: 7, fontSize: 12.5, display: 'flex', justifyContent: 'space-between' }}>
                  <span><strong>Brgy. {b.name}</strong> · {b.muniName}</span>
                  <span style={{ color: '#b91c1c', fontWeight: 600 }}>{b.district}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
