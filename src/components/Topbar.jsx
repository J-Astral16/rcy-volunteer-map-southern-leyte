import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, ChevronRight, User, GraduationCap, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';

const PAGE_LABELS = {
  map: 'Map & Dashboard',
  volunteers: 'Volunteers Directory',
  register: 'Register Volunteer',
  reports: 'Reports & Exports',
  locations: 'Locations & Districts',
  categories: 'Categories & Courses',
  schools: 'Schools Directory',
  archived: 'Archived Volunteers',
  import: 'Excel Import',
  users: 'Users',
  logs: 'Activity Log',
  backups: 'Backups',
  settings: 'Settings & Permissions',
};

export default function Topbar({
  activePage,
  selectedMuniName,
  onClearMuni,
  onNavigate,
  onSelectSearchResult,
}) {
  const { activeVolunteers, db, geoIndex, currentUser } = useApp();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    const volMatches = activeVolunteers
      .filter(
        (v) =>
          v.fullName.toLowerCase().includes(q) ||
          v.prcId.toLowerCase().includes(q) ||
          v.contact.toLowerCase().includes(q) ||
          v.barangayName.toLowerCase().includes(q)
      )
      .slice(0, 5)
      .map((v) => ({
        type: 'volunteer',
        id: v.id,
        title: v.fullName,
        sub: `${v.prcId} · ${v.muniName}, ${v.barangayName}`,
        data: v,
      }));

    const schoolMatches = db.schools
      .filter((s) => s.name.toLowerCase().includes(q) || s.schoolDistrict.toLowerCase().includes(q))
      .slice(0, 3)
      .map((s) => ({
        type: 'school',
        id: s.id,
        title: s.name,
        sub: `${s.divisionName} · ${s.muniName}`,
        data: s,
      }));

    const muniMatches = geoIndex.municipalities
      .filter((m) => m.name.toLowerCase().includes(q))
      .slice(0, 3)
      .map((m) => ({
        type: 'muni',
        id: m.psgc,
        title: m.name,
        sub: `${m.provincialDistrict} · ${m.barangayCount} barangays`,
        data: m,
      }));

    return [...volMatches, ...schoolMatches, ...muniMatches];
  }, [query, activeVolunteers, db.schools, geoIndex.municipalities]);

  return (
    <header className="topbar">
      <div className="topbar-breadcrumbs">
        <button
          type="button"
          className="breadcrumb-link"
          onClick={() => {
            onClearMuni();
            onNavigate('map');
          }}
        >
          Southern Leyte
        </button>

        {activePage === 'map' && selectedMuniName ? (
          <>
            <ChevronRight size={14} />
            <span className="breadcrumb-current">{selectedMuniName}</span>
          </>
        ) : activePage !== 'map' ? (
          <>
            <ChevronRight size={14} />
            <span className="breadcrumb-current">{PAGE_LABELS[activePage] || activePage}</span>
          </>
        ) : (
          <>
            <ChevronRight size={14} />
            <span className="breadcrumb-current">Province Overview</span>
          </>
        )}
      </div>

      <div className="topbar-right">
        <div className="global-search-wrap" ref={wrapRef}>
          <Search size={15} className="global-search-icon" />
          <input
            type="text"
            className="global-search-input"
            placeholder="Search volunteer, ID, contact or school..."
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
          />
          {open && query.trim().length >= 2 && (
            <div className="search-dropdown">
              {results.length === 0 ? (
                <div style={{ padding: '12px 14px', fontSize: 12.5, color: 'var(--text-muted)' }}>
                  No matching volunteers, schools, or municipalities.
                </div>
              ) : (
                results.map((item) => (
                  <button
                    key={`${item.type}-${item.id}`}
                    type="button"
                    className="search-result-item"
                    onClick={() => {
                      onSelectSearchResult(item);
                      setOpen(false);
                      setQuery('');
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                      {item.type === 'volunteer' && <User size={15} color="#c8102e" />}
                      {item.type === 'school' && <GraduationCap size={15} color="#1d4ed8" />}
                      {item.type === 'muni' && <MapPin size={15} color="#15803d" />}
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {item.title}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {item.sub}
                        </div>
                      </div>
                    </div>
                    <span className="badge badge-gray" style={{ textTransform: 'capitalize' }}>
                      {item.type === 'muni' ? 'LGU' : item.type}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {currentUser && (
          <div className="user-pill">
            <div className="user-avatar">{currentUser.initials}</div>
            <div>
              <div className="user-meta-name">{currentUser.name}</div>
              <div className="user-meta-role">{currentUser.role}</div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
