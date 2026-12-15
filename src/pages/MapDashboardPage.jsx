import React, { useState, useMemo } from 'react';
import {
  AlertTriangle,
  Users,
  GraduationCap,
  ChevronRight,
  Eye,
  ShieldAlert,
  Building2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import SouthernLeyteMap from '../components/SouthernLeyteMap';
import VolunteerDetailModal from '../components/VolunteerDetailModal';
import { getVolunteerCourseAlert } from '../utils/helpers';

export default function MapDashboardPage({
  selectedMuniPsgc,
  onSelectMuniPsgc,
  onOpenVolunteersFiltered,
  onEditVolunteer,
}) {
  const { db, geoIndex, divisions, activeVolunteers, archiveVolunteer } = useApp();
  const [mapMode, setMapMode] = useState('barangay'); // 'barangay' | 'school'
  const [selectedDistrict, setSelectedDistrict] = useState('District 4');
  const [selectedBarangay, setSelectedBarangay] = useState(null);
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [highlightGaps, setHighlightGaps] = useState(false);
  const [drillModal, setDrillModal] = useState(null); // { title, subtitle, list }
  const [inspectVol, setInspectVol] = useState(null);

  const selectedMuni = useMemo(
    () => geoIndex.municipalities.find((m) => m.psgc === selectedMuniPsgc) || null,
    [geoIndex.municipalities, selectedMuniPsgc]
  );

  const scopedVolunteers = useMemo(
    () =>
      selectedMuniPsgc
        ? activeVolunteers.filter((v) => v.muniPsgc === selectedMuniPsgc)
        : activeVolunteers,
    [activeVolunteers, selectedMuniPsgc]
  );

  const scopedSchools = useMemo(
    () =>
      selectedMuniPsgc
        ? db.schools.filter((s) => s.muniPsgc === selectedMuniPsgc)
        : db.schools,
    [db.schools, selectedMuniPsgc]
  );

  const stats = useMemo(() => {
    const total = scopedVolunteers.length;
    const schoolBased = scopedVolunteers.filter((v) => v.basis === 'School-Based').length;
    const commBased = scopedVolunteers.filter((v) => v.basis === 'Community-Based').length;
    const active = scopedVolunteers.filter((v) => v.status === 'Active').length;
    const inactive = total - active;

    const warningDays = db.settings?.expiryWarningDays || 60;
    let expiringCount = 0;
    let expiredCount = 0;
    for (const v of scopedVolunteers) {
      const al = getVolunteerCourseAlert(v, warningDays);
      if (al === 'expired') expiredCount++;
      else if (al === 'expiring') expiringCount++;
    }

    const activeCouncils = scopedSchools.filter((s) => s.rcyCouncilStatus === 'Active Council').length;
    const inactiveCouncils = scopedSchools.filter((s) => s.rcyCouncilStatus === 'Inactive').length;
    const targetCouncils = scopedSchools.filter((s) => s.rcyCouncilStatus === 'Target / No Council').length;

    return {
      total,
      schoolBased,
      commBased,
      active,
      inactive,
      expiringCount,
      expiredCount,
      activeCouncils,
      inactiveCouncils,
      targetCouncils,
    };
  }, [scopedVolunteers, scopedSchools, db.settings]);

  // Municipality barangay & district analytics
  const muniBarangays = useMemo(
    () => (selectedMuniPsgc ? geoIndex.barangays.filter((b) => b.muniPsgc === selectedMuniPsgc) : []),
    [geoIndex.barangays, selectedMuniPsgc]
  );

  const muniDistricts = useMemo(() => {
    const set = new Set(muniBarangays.map((b) => b.district));
    return Array.from(set).sort((a, b) => {
      const na = parseInt(a.replace(/\D/g, ''), 10) || 0;
      const nb = parseInt(b.replace(/\D/g, ''), 10) || 0;
      return na - nb;
    });
  }, [muniBarangays]);

  const effectiveDistrict = useMemo(() => {
    if (!selectedMuniPsgc) return null;
    if (muniDistricts.includes(selectedDistrict)) return selectedDistrict;
    return muniDistricts[0] || null;
  }, [selectedMuniPsgc, muniDistricts, selectedDistrict]);

  const districtSummary = useMemo(() => {
    if (!effectiveDistrict) return null;
    const bgys = muniBarangays.filter((b) => b.district === effectiveDistrict);
    const vols = scopedVolunteers.filter((v) => v.district === effectiveDistrict);
    const schoolCount = vols.filter((v) => v.basis === 'School-Based').length;
    const commCount = vols.filter((v) => v.basis === 'Community-Based').length;

    const bgyRows = bgys
      .map((b) => {
        const bVols = vols.filter((v) => v.barangayName === b.name);
        return { name: b.name, count: bVols.length, vols: bVols };
      })
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

    const maxBgy = Math.max(1, ...bgyRows.map((r) => r.count));
    const withVols = bgyRows.filter((r) => r.count > 0).length;

    return {
      district: effectiveDistrict,
      totalBgys: bgys.length,
      withVols,
      zeroVols: bgys.length - withVols,
      total: vols.length,
      pctOfMuni: stats.total ? Math.round((vols.length / stats.total) * 100) : 0,
      schoolCount,
      schoolPct: vols.length ? Math.round((schoolCount / vols.length) * 100) : 0,
      commCount,
      commPct: vols.length ? Math.round((commCount / vols.length) * 100) : 0,
      bgyRows,
      maxBgy,
      vols,
    };
  }, [effectiveDistrict, muniBarangays, scopedVolunteers, stats.total]);

  const volCountsBySchool = useMemo(() => {
    const map = {};
    for (const v of activeVolunteers) {
      if (v.schoolId) map[v.schoolId] = (map[v.schoolId] || 0) + 1;
    }
    return map;
  }, [activeVolunteers]);

  const categoryCounts = useMemo(() => {
    const counts = {};
    for (const v of scopedVolunteers) {
      for (const c of v.categories || []) {
        counts[c] = (counts[c] || 0) + 1;
      }
    }
    return db.categories.map((cat) => ({ ...cat, count: counts[cat.name] || 0 }));
  }, [db.categories, scopedVolunteers]);

  const divisionSummary = useMemo(() => {
    const byDiv = {};
    for (const s of db.schools) {
      if (!byDiv[s.divisionId]) byDiv[s.divisionId] = { total: 0, active: 0 };
      byDiv[s.divisionId].total++;
      if (s.rcyCouncilStatus === 'Active Council') byDiv[s.divisionId].active++;
    }
    return divisions.map((div) => ({
      ...div,
      total: byDiv[div.id]?.total || 0,
      active: byDiv[div.id]?.active || 0,
    }));
  }, [divisions, db.schools]);

  const muniLeaderboard = useMemo(() => {
    const volCounts = {};
    for (const v of activeVolunteers) volCounts[v.muniPsgc] = (volCounts[v.muniPsgc] || 0) + 1;
    const schCounts = {};
    for (const s of db.schools) schCounts[s.muniPsgc] = (schCounts[s.muniPsgc] || 0) + 1;
    return geoIndex.municipalities
      .map((m) => ({
        ...m,
        volCount: volCounts[m.psgc] || 0,
        schoolCount: schCounts[m.psgc] || 0,
      }))
      .sort((a, b) => b.volCount - a.volCount);
  }, [geoIndex.municipalities, activeVolunteers, db.schools]);

  const handleSelectMuni = (psgc) => {
    onSelectMuniPsgc(psgc);
    setSelectedBarangay(null);
    setSelectedSchool(null);
    setSelectedDistrict(psgc === '806407000' ? 'District 4' : 'District 1');
  };

  const openSchoolVolunteers = (sch) => {
    const list = activeVolunteers.filter((v) => v.schoolId === sch.id);
    setSelectedSchool(sch);
    setDrillModal({
      title: sch.name,
      subtitle: `${sch.divisionName} · ${sch.schoolDistrict} · ${sch.rcyCouncilStatus}`,
      list,
    });
  };

  return (
    <>
      <div className="map-dashboard-grid">
        {/* Left Interactive Map */}
        <SouthernLeyteMap
          selectedMuniPsgc={selectedMuniPsgc}
          selectedDistrict={effectiveDistrict}
          selectedBarangay={selectedBarangay}
          selectedSchoolId={selectedSchool?.id}
          mapMode={mapMode}
          highlightGaps={highlightGaps}
          onChangeMode={setMapMode}
          onSelectMuni={handleSelectMuni}
          onBackToProvince={() => {
            onSelectMuniPsgc(null);
            setSelectedBarangay(null);
            setSelectedSchool(null);
          }}
          onSelectDistrict={(d) => setSelectedDistrict(d)}
          onSelectBarangay={(bName) => {
            setSelectedBarangay(bName);
            const list = scopedVolunteers.filter((v) => v.barangayName === bName);
            setDrillModal({
              title: `Brgy. ${bName}, ${selectedMuni?.name}`,
              subtitle: `${effectiveDistrict} · ${list.length} volunteer${list.length === 1 ? '' : 's'}`,
              list,
            });
          }}
          onSelectSchool={openSchoolVolunteers}
          municipalities={geoIndex.municipalities}
          barangays={geoIndex.barangays}
          volunteers={activeVolunteers}
          schools={db.schools}
        />

        {/* Right Analytics Panel */}
        <div className="map-right-panel">
          {/* Header & Manpower Card */}
          <div className="card card-pad">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
                  {selectedMuni ? `Municipality · ${selectedMuni.provincialDistrict}` : 'Province Overview'}
                </div>
                <h2 style={{ margin: '2px 0 2px', fontSize: 20, fontWeight: 800 }}>
                  {selectedMuni ? selectedMuni.name : 'Southern Leyte'}
                </h2>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {selectedMuni
                    ? `${selectedMuni.barangayCount} barangays · ${selectedMuni.districtCount} districts · ${scopedSchools.length} schools`
                    : `19 LGUs · 500 barangays · ${db.schools.length} schools`}
                </div>
              </div>
              {selectedMuni && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onOpenVolunteersFiltered({ muniPsgc: selectedMuni.psgc })}
                >
                  List <ChevronRight size={13} />
                </button>
              )}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 12,
                marginTop: 14,
                paddingTop: 12,
                borderTop: '1px solid var(--border)',
              }}
            >
              <div>
                <div style={{ fontSize: 32, fontWeight: 800, lineHeight: 1, color: 'var(--prc-red)' }}>
                  {stats.total}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                  {selectedMuni ? 'LGU manpower' : 'total volunteers'}
                </div>
              </div>
              <div style={{ fontSize: 12.5, display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>School-Based</span>
                  <strong>{stats.schoolBased}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Community-Based</span>
                  <strong>{stats.commBased}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Active / Inactive</span>
                  <strong>
                    <span style={{ color: 'var(--success)' }}>{stats.active}</span> / {stats.inactive}
                  </strong>
                </div>
              </div>
            </div>

            {/* Training & Gap Alerts */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
              {(stats.expiredCount > 0 || stats.expiringCount > 0) && (
                <button
                  type="button"
                  className="badge badge-amber"
                  style={{ border: 'none', cursor: 'pointer', padding: '4px 9px' }}
                  onClick={() =>
                    onOpenVolunteersFiltered({
                      muniPsgc: selectedMuniPsgc || '',
                      certAlert: 'needs-renewal',
                    })
                  }
                >
                  <ShieldAlert size={12} /> {stats.expiredCount} expired · {stats.expiringCount} expiring soon
                </button>
              )}
              {selectedMuni && mapMode === 'barangay' && (
                <button
                  type="button"
                  className={`badge ${highlightGaps ? 'badge-red' : 'badge-gray'}`}
                  style={{ border: 'none', cursor: 'pointer', padding: '4px 9px' }}
                  onClick={() => setHighlightGaps((g) => !g)}
                >
                  <AlertTriangle size={12} /> {highlightGaps ? 'Showing 0-Vol Gaps' : 'Highlight 0-Vol Gaps'}
                </button>
              )}
            </div>
          </div>

          {/* PROVINCE MODE: Divisions & 423 Schools + LGU Breakdown */}
          {!selectedMuni && (
            <>
              <div className="card card-pad">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <GraduationCap size={16} color="#c8102e" /> Schools & Divisions ({db.schools.length})
                  </div>
                  <span className="badge badge-green">{stats.activeCouncils} Active RCY</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {divisionSummary.map((d) => (
                    <div key={d.id} style={{ fontSize: 12.5 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                        <span style={{ fontWeight: 600 }}>{d.shortName}</span>
                        <span style={{ color: 'var(--text-muted)' }}>
                          <strong style={{ color: 'var(--text-primary)' }}>{d.active}</strong> / {d.total} schools
                        </span>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{ width: `${d.total ? Math.round((d.active / d.total) * 100) : 0}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card card-pad">
                <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Building2 size={16} color="#1d4ed8" /> Municipalities (Click to Drill In)
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, maxHeight: 230, overflowY: 'auto' }}>
                  {muniLeaderboard.map((m) => (
                    <button
                      key={m.psgc}
                      type="button"
                      onClick={() => handleSelectMuni(m.psgc)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '6px 8px',
                        borderRadius: 7,
                        border: '1px solid #f1f5f9',
                        background: '#fafafa',
                        cursor: 'pointer',
                        fontSize: 12.5,
                        textAlign: 'left',
                      }}
                    >
                      <span style={{ fontWeight: 600 }}>{m.name}</span>
                      <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                        <strong style={{ color: 'var(--prc-red)' }}>{m.volCount}</strong> vol · {m.schoolCount} sch
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* MUNICIPALITY MODE + BARANGAY VIEW: Selected District Breakdown */}
          {selectedMuni && mapMode === 'barangay' && districtSummary && (
            <div className="card card-pad">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800 }}>{districtSummary.district}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {districtSummary.totalBgys} barangays · {districtSummary.withVols} with volunteers
                  </div>
                </div>
                <span className="badge badge-gray">{districtSummary.pctOfMuni}% of LGU</span>
              </div>

              {/* District Selector Pills */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 10 }}>
                {muniDistricts.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setSelectedDistrict(d)}
                    style={{
                      border: '1px solid',
                      borderColor: d === effectiveDistrict ? 'var(--prc-red)' : 'var(--border)',
                      background: d === effectiveDistrict ? 'var(--prc-red-soft)' : '#fff',
                      color: d === effectiveDistrict ? 'var(--prc-red)' : 'var(--text-secondary)',
                      borderRadius: 6,
                      padding: '3px 7px',
                      fontSize: 11,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    {d.replace('District ', 'D')}
                  </button>
                ))}
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 8,
                  marginTop: 12,
                  padding: 10,
                  background: 'var(--bg-muted)',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                }}
              >
                <div>
                  <div style={{ fontSize: 18, fontWeight: 800 }}>{districtSummary.total}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Total</div>
                </div>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 800 }}>{districtSummary.schoolCount}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    School ({districtSummary.schoolPct}%)
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 18, fontWeight: 800 }}>{districtSummary.commCount}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    Comm. ({districtSummary.commPct}%)
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, marginBottom: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                  Barangays in {districtSummary.district}
                </span>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ height: 24, padding: '0 6px', fontSize: 11.5, color: 'var(--prc-red)' }}
                  onClick={() =>
                    setDrillModal({
                      title: `${selectedMuni.name} · ${districtSummary.district}`,
                      subtitle: `${districtSummary.total} total volunteers across ${districtSummary.totalBgys} barangays`,
                      list: districtSummary.vols,
                    })
                  }
                >
                  <Eye size={12} /> View {districtSummary.total}
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 205, overflowY: 'auto' }}>
                {districtSummary.bgyRows.map((row) => (
                  <button
                    key={row.name}
                    type="button"
                    onClick={() => {
                      setSelectedBarangay(row.name);
                      setDrillModal({
                        title: `Brgy. ${row.name}, ${selectedMuni.name}`,
                        subtitle: `${districtSummary.district} · ${row.count} volunteer${row.count === 1 ? '' : 's'}`,
                        list: row.vols,
                      });
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      border: 'none',
                      background: selectedBarangay === row.name ? 'var(--prc-red-soft)' : 'transparent',
                      padding: '3px 5px',
                      borderRadius: 6,
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ width: 105, fontSize: 12.5, fontWeight: row.count === 0 ? 500 : 600, color: row.count === 0 ? '#dc2626' : 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {row.name}
                    </span>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${(row.count / districtSummary.maxBgy) * 100}%`,
                          background: row.count === 0 ? '#fca5a5' : '#16a34a',
                        }}
                      />
                    </div>
                    <span style={{ width: 22, textAlign: 'right', fontSize: 12, fontWeight: 700, color: row.count === 0 ? '#dc2626' : 'var(--text-primary)' }}>
                      {row.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* MUNICIPALITY MODE + SCHOOL VIEW */}
          {selectedMuni && mapMode === 'school' && (
            <div className="card card-pad">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800 }}>Schools in {selectedMuni.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    {stats.activeCouncils} Active · {stats.inactiveCouncils} Inactive · {stats.targetCouncils} No Council
                  </div>
                </div>
                <span className="badge badge-blue">{scopedSchools.length} total</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 260, overflowY: 'auto' }}>
                {scopedSchools.map((sch) => {
                  const vCount = volCountsBySchool[sch.id] || 0;
                  return (
                    <button
                      key={sch.id}
                      type="button"
                      onClick={() => openSchoolVolunteers(sch)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        padding: '7px 9px',
                        borderRadius: 8,
                        border: '1px solid',
                        borderColor: selectedSchool?.id === sch.id ? 'var(--prc-red)' : '#f1f5f9',
                        background: selectedSchool?.id === sch.id ? 'var(--prc-red-soft)' : '#fafafa',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 12.5, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {sch.name}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                          {sch.schoolDistrict} · Brgy. {sch.barangayName}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                        <span
                          className={`badge ${
                            sch.rcyCouncilStatus === 'Active Council'
                              ? 'badge-green'
                              : sch.rcyCouncilStatus === 'Inactive'
                                ? 'badge-amber'
                                : 'badge-red'
                          }`}
                        >
                          {vCount} RCY
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Volunteer Categories Card */}
          <div className="card card-pad">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
              <div style={{ fontSize: 13.5, fontWeight: 700 }}>
                Volunteer Categories · {selectedMuni ? 'LGU' : 'Province'}
              </div>
              <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>can exceed {stats.total}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '7px 10px', fontSize: 12 }}>
              {categoryCounts.map((c) => (
                <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                  <span style={{ color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {c.name.replace(' Volunteers', '')}
                  </span>
                  <strong>{c.count}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Drill-down Volunteer List Modal */}
      {drillModal && (
        <div className="modal-backdrop" onClick={() => setDrillModal(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{drillModal.title}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{drillModal.subtitle}</div>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setDrillModal(null)}>
                Close
              </button>
            </div>
            <div className="modal-body">
              {drillModal.list.length === 0 ? (
                <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)' }}>
                  <Users size={28} style={{ opacity: 0.4, marginBottom: 8 }} />
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>No volunteers assigned here yet</div>
                  <div style={{ fontSize: 12.5, marginTop: 4 }}>
                    Coverage gap identified — prioritize RCY recruitment or barangay orientation here.
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {drillModal.list.map((v) => (
                    <div
                      key={v.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        padding: '9px 12px',
                        border: '1px solid var(--border)',
                        borderRadius: 9,
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13.5 }}>{v.fullName}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {v.prcId} · {v.basis} {v.schoolName ? `(${v.schoolName})` : ''} · {(v.categories || []).join(', ')}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setInspectVol(v)}
                      >
                        Inspect
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <VolunteerDetailModal
        volunteer={inspectVol}
        onClose={() => setInspectVol(null)}
        onEdit={(v) => {
          setDrillModal(null);
          onEditVolunteer(v);
        }}
        onArchive={(v) => archiveVolunteer(v.id, 'Archived from Map Inspection')}
      />
    </>
  );
}
