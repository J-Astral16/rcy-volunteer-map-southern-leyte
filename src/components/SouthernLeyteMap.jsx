import React, { useEffect, useState, useMemo, useRef } from 'react';
import { ArrowLeft, Building2, GraduationCap, Plus, Minus, RotateCcw } from 'lucide-react';

const DISTRICT_COLORS = {
  'District 1': '#c7d2fe',
  'District 2': '#ddd6fe',
  'District 3': '#d6cbb9',
  'District 4': '#bbf7d0',
  'District 5': '#c4b5fd',
  'District 6': '#fecdd3',
  'District 7': '#e7d3b4',
  'District 8': '#f5d0c5',
  'District 9': '#fed7aa',
  'District 10': '#bae6fd',
};

const DISTRICT_DOT_COLORS = {
  'District 1': '#4f46e5',
  'District 2': '#7c3aed',
  'District 3': '#854d0e',
  'District 4': '#16a34a',
  'District 5': '#6d28d9',
  'District 6': '#e11d48',
  'District 7': '#b45309',
  'District 8': '#c2410c',
  'District 9': '#ea580c',
  'District 10': '#0284c7',
};

const geoCache = {};

function getBbox(features) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const scanRing = (ring) => {
    for (const [x, y] of ring) {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  };
  for (const f of features) {
    const g = f.geometry;
    if (!g) continue;
    if (g.type === 'Polygon') {
      g.coordinates.forEach(scanRing);
    } else if (g.type === 'MultiPolygon') {
      g.coordinates.forEach((poly) => poly.forEach(scanRing));
    }
  }
  return { minX, minY, maxX, maxY };
}

function makeProjector(bbox, width, height, pad = 34) {
  const cosLat = Math.cos((((bbox.minY + bbox.maxY) / 2) * Math.PI) / 180);
  const spanX = (bbox.maxX - bbox.minX) * cosLat || 0.01;
  const spanY = bbox.maxY - bbox.minY || 0.01;
  const scale = Math.min((width - pad * 2) / spanX, (height - pad * 2) / spanY);
  const offsetX = (width - spanX * scale) / 2;
  const offsetY = (height - spanY * scale) / 2;

  return ([lng, lat]) => {
    const x = offsetX + (lng - bbox.minX) * cosLat * scale;
    const y = offsetY + (bbox.maxY - lat) * scale;
    return [x, y];
  };
}

function geomToPath(geom, project) {
  if (!geom) return '';
  const ringToD = (ring) =>
    ring
      .map((pt, idx) => {
        const [x, y] = project(pt);
        return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ') + ' Z';

  if (geom.type === 'Polygon') {
    return geom.coordinates.map(ringToD).join(' ');
  }
  if (geom.type === 'MultiPolygon') {
    return geom.coordinates.map((poly) => poly.map(ringToD).join(' ')).join(' ');
  }
  return '';
}

export default function SouthernLeyteMap({
  selectedMuniPsgc,
  selectedDistrict,
  selectedBarangay,
  selectedSchoolId,
  mapMode,
  highlightGaps,
  onChangeMode,
  onSelectMuni,
  onBackToProvince,
  onSelectDistrict,
  onSelectBarangay,
  onSelectSchool,
  municipalities,
  barangays,
  volunteers,
  schools,
}) {
  const [geoData, setGeoData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hoverInfo, setHoverInfo] = useState(null);
  const dragRef = useRef(null);

  const SVG_W = 860;
  const SVG_H = 620;

  useEffect(() => {
    let cancelled = false;
    const base = import.meta.env.BASE_URL || '/';
    const url = selectedMuniPsgc
      ? `${base}geo/municities/${selectedMuniPsgc}.json`
      : `${base}geo/southern-leyte-municipalities.json`;

    setZoom(1);
    setPan({ x: 0, y: 0 });
    setHoverInfo(null);

    if (geoCache[url]) {
      setGeoData(geoCache[url]);
      setLoading(false);
      return;
    }

    setLoading(true);
    fetch(url)
      .then((r) => r.json())
      .then((json) => {
        geoCache[url] = json;
        if (!cancelled) {
          setGeoData(json);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedMuniPsgc]);

  const volByMuni = useMemo(() => {
    const map = {};
    for (const v of volunteers) {
      map[v.muniPsgc] = (map[v.muniPsgc] || 0) + 1;
    }
    return map;
  }, [volunteers]);

  const schoolsByMuni = useMemo(() => {
    const map = {};
    for (const s of schools) {
      if (!map[s.muniPsgc]) map[s.muniPsgc] = { total: 0, active: 0 };
      map[s.muniPsgc].total++;
      if (s.rcyCouncilStatus === 'Active Council') map[s.muniPsgc].active++;
    }
    return map;
  }, [schools]);

  const volByBgy = useMemo(() => {
    const map = {};
    for (const v of volunteers) {
      if (selectedMuniPsgc && v.muniPsgc !== selectedMuniPsgc) continue;
      map[v.barangayName] = (map[v.barangayName] || 0) + 1;
    }
    return map;
  }, [volunteers, selectedMuniPsgc]);

  const bgyLookup = useMemo(() => {
    const map = {};
    for (const b of barangays) {
      if (b.muniPsgc === selectedMuniPsgc) {
        map[b.name] = b;
      }
    }
    return map;
  }, [barangays, selectedMuniPsgc]);

  const muniLookup = useMemo(
    () => Object.fromEntries(municipalities.map((m) => [m.psgc, m])),
    [municipalities]
  );

  const projection = useMemo(() => {
    if (!geoData?.features?.length) return null;
    const bbox = getBbox(geoData.features);
    return makeProjector(bbox, SVG_W, SVG_H, 36);
  }, [geoData]);

  // Compute District label positions in Municipality view
  const districtBadges = useMemo(() => {
    if (!selectedMuniPsgc || !projection) return [];
    const groups = {};
    for (const b of barangays) {
      if (b.muniPsgc !== selectedMuniPsgc) continue;
      if (!groups[b.district]) groups[b.district] = [];
      groups[b.district].push(b.centroid);
    }
    return Object.entries(groups).map(([dist, pts]) => {
      const avgLng = pts.reduce((a, p) => a + p[0], 0) / pts.length;
      const avgLat = pts.reduce((a, p) => a + p[1], 0) / pts.length;
      const [x, y] = projection([avgLng, avgLat]);
      return { district: dist, x, y };
    });
  }, [selectedMuniPsgc, barangays, projection]);

  const muniSchools = useMemo(
    () => (selectedMuniPsgc ? schools.filter((s) => s.muniPsgc === selectedMuniPsgc) : []),
    [schools, selectedMuniPsgc]
  );

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.18 : -0.18;
    setZoom((z) => Math.max(0.85, Math.min(4.2, +(z + delta).toFixed(2))));
  };

  const handleMouseDown = (e) => {
    if (e.button !== 0) return;
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX: pan.x, origY: pan.y, moved: false };
  };

  const handleMouseMove = (e) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragRef.current.moved = true;
    setPan({ x: dragRef.current.origX + dx, y: dragRef.current.origY + dy });
  };

  const handleMouseUp = () => {
    dragRef.current = null;
  };

  const getProvinceFill = (psgc) => {
    if (mapMode === 'school') {
      const info = schoolsByMuni[psgc] || { total: 0, active: 0 };
      const pct = info.total ? info.active / info.total : 0;
      if (pct >= 0.55) return '#fca5a5';
      if (pct >= 0.42) return '#fecaca';
      if (pct >= 0.30) return '#fde68a';
      return '#e5e7eb';
    }
    const count = volByMuni[psgc] || 0;
    if (count >= 40) return '#fca5a5';
    if (count >= 20) return '#fecdd3';
    if (count >= 12) return '#fde68a';
    return '#dcfce7';
  };

  return (
    <div
      className="map-canvas-card"
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Top-Left Map Controls */}
      <div className="map-overlay-top-left">
        {selectedMuniPsgc && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ background: 'rgba(255,255,255,0.96)', boxShadow: 'var(--shadow-sm)' }}
            onClick={onBackToProvince}
          >
            <ArrowLeft size={14} /> Back to Province
          </button>
        )}

        <div className="segmented-toggle">
          <button
            type="button"
            className={`segmented-btn ${mapMode === 'school' ? 'active' : ''}`}
            onClick={() => onChangeMode('school')}
          >
            <GraduationCap size={14} /> School ({schools.length})
          </button>
          <button
            type="button"
            className={`segmented-btn ${mapMode === 'barangay' ? 'active' : ''}`}
            onClick={() => onChangeMode('barangay')}
          >
            <Building2 size={14} /> Barangay
          </button>
        </div>
      </div>

      {/* Top-Right Zoom Controls */}
      <div className="map-overlay-top-right">
        <button
          type="button"
          className="zoom-btn"
          title="Zoom in"
          onClick={() => setZoom((z) => Math.min(4.2, +(z + 0.35).toFixed(2)))}
        >
          <Plus size={15} />
        </button>
        <button
          type="button"
          className="zoom-btn"
          title="Zoom out"
          onClick={() => setZoom((z) => Math.max(0.85, +(z - 0.35).toFixed(2)))}
        >
          <Minus size={15} />
        </button>
        <button
          type="button"
          className="zoom-btn"
          title="Reset view"
          onClick={() => {
            setZoom(1);
            setPan({ x: 0, y: 0 });
          }}
        >
          <RotateCcw size={14} />
        </button>
      </div>

      {/* Hover Tooltip */}
      {hoverInfo && (
        <div
          style={{
            position: 'absolute',
            top: 56,
            left: 12,
            background: 'rgba(17, 24, 39, 0.92)',
            color: '#fff',
            borderRadius: 8,
            padding: '7px 11px',
            fontSize: 12,
            zIndex: 12,
            pointerEvents: 'none',
            boxShadow: 'var(--shadow-md)',
          }}
        >
          <div style={{ fontWeight: 700 }}>{hoverInfo.title}</div>
          <div style={{ opacity: 0.88 }}>{hoverInfo.sub}</div>
        </div>
      )}

      {/* Main SVG GeoJSON Renderer */}
      <div style={{ flex: 1, position: 'relative', cursor: 'grab' }}>
        {loading || !projection ? (
          <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
            Loading Southern Leyte PSGC boundaries...
          </div>
        ) : (
          <svg
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            style={{ width: '100%', height: '100%', display: 'block', userSelect: 'none' }}
          >
            <defs>
              <pattern id="seaGrid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#e2e8f0" strokeWidth="0.7" />
              </pattern>
            </defs>
            <rect width={SVG_W} height={SVG_H} fill="url(#seaGrid)" />

            <g
              transform={`translate(${SVG_W / 2 + pan.x}, ${SVG_H / 2 + pan.y}) scale(${zoom}) translate(${-SVG_W / 2}, ${-SVG_H / 2})`}
            >
              {/* PROVINCE VIEW: 19 Municipalities */}
              {!selectedMuniPsgc &&
                geoData.features.map((feat) => {
                  const psgc = String(feat.properties.adm3_psgc);
                  const muni = muniLookup[psgc];
                  const d = geomToPath(feat.geometry, projection);
                  const count = volByMuni[psgc] || 0;
                  const schInfo = schoolsByMuni[psgc] || { total: 0, active: 0 };

                  return (
                    <path
                      key={psgc}
                      d={d}
                      fill={getProvinceFill(psgc)}
                      stroke="#475569"
                      strokeWidth={1.1 / zoom}
                      style={{ cursor: 'pointer', transition: 'fill 0.15s' }}
                      onMouseEnter={() =>
                        setHoverInfo({
                          title: muni?.name || feat.properties.adm3_en,
                          sub:
                            mapMode === 'school'
                              ? `${schInfo.total} schools (${schInfo.active} active RCY) · ${muni?.provincialDistrict}`
                              : `${count} volunteers · ${muni?.barangayCount} barangays · ${muni?.provincialDistrict}`,
                        })
                      }
                      onMouseLeave={() => setHoverInfo(null)}
                      onClick={() => {
                        if (dragRef.current?.moved) return;
                        onSelectMuni(psgc);
                      }}
                    />
                  );
                })}

              {/* PROVINCE VIEW LABELS */}
              {!selectedMuniPsgc &&
                municipalities.map((m) => {
                  const [x, y] = projection(m.centroid);
                  const val =
                    mapMode === 'school'
                      ? `${schoolsByMuni[m.psgc]?.total || 0} sch`
                      : `${volByMuni[m.psgc] || 0}`;
                  return (
                    <g
                      key={`lbl-${m.psgc}`}
                      transform={`translate(${x}, ${y})`}
                      style={{ pointerEvents: 'none' }}
                    >
                      <text
                        y={-4 / zoom}
                        textAnchor="middle"
                        fontSize={9.5 / zoom}
                        fontWeight="700"
                        fill="#1e293b"
                        stroke="#ffffff"
                        strokeWidth={2.5 / zoom}
                        paintOrder="stroke"
                      >
                        {m.name === 'Maasin City' ? 'Maasin' : m.name}
                      </text>
                      <text
                        y={8 / zoom}
                        textAnchor="middle"
                        fontSize={8.5 / zoom}
                        fontWeight="800"
                        fill="#9e0b23"
                        stroke="#ffffff"
                        strokeWidth={2.2 / zoom}
                        paintOrder="stroke"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}

              {/* MUNICIPALITY VIEW: Barangays grouped by District */}
              {selectedMuniPsgc &&
                geoData.features.map((feat) => {
                  const bName = feat.properties.adm4_en;
                  const bInfo = bgyLookup[bName];
                  const dist = bInfo?.district || 'District 1';
                  const vCount = volByBgy[bName] || 0;
                  const isDistSel = selectedDistrict === dist;
                  const isBgySel = selectedBarangay === bName;
                  const isGap = highlightGaps && vCount === 0;

                  const baseFill = isGap
                    ? '#fef2f2'
                    : DISTRICT_COLORS[dist] || '#e5e7eb';

                  const d = geomToPath(feat.geometry, projection);

                  return (
                    <path
                      key={feat.properties.adm4_psgc}
                      d={d}
                      fill={baseFill}
                      fillOpacity={selectedDistrict && !isDistSel ? 0.5 : 0.92}
                      stroke={isBgySel ? '#c8102e' : isGap ? '#ef4444' : isDistSel ? '#1e293b' : '#64748b'}
                      strokeWidth={(isBgySel ? 2.4 : isDistSel ? 1.2 : 0.7) / zoom}
                      strokeDasharray={isGap ? `${3 / zoom} ${2 / zoom}` : undefined}
                      style={{ cursor: 'pointer', transition: 'fill-opacity 0.15s' }}
                      onMouseEnter={() =>
                        setHoverInfo({
                          title: `Brgy. ${bName}`,
                          sub: `${dist} · ${vCount} volunteer${vCount === 1 ? '' : 's'}${vCount === 0 ? ' (Gap: 0 coverage)' : ''}`,
                        })
                      }
                      onMouseLeave={() => setHoverInfo(null)}
                      onClick={() => {
                        if (dragRef.current?.moved) return;
                        onSelectDistrict(dist);
                        onSelectBarangay(bName);
                      }}
                    />
                  );
                })}

              {/* BARANGAY LABELS (larger polygons or zoomed in) */}
              {selectedMuniPsgc &&
                geoData.features.map((feat) => {
                  const area = feat.properties.area_crs || 0;
                  if (zoom < 1.35 && area < 1800000) return null;
                  const bName = feat.properties.adm4_en;
                  const bInfo = bgyLookup[bName];
                  if (!bInfo) return null;
                  const [x, y] = projection(bInfo.centroid);
                  return (
                    <text
                      key={`blbl-${feat.properties.adm4_psgc}`}
                      x={x}
                      y={y}
                      textAnchor="middle"
                      fontSize={7 / zoom}
                      fontWeight="600"
                      fill="#334155"
                      stroke="#ffffff"
                      strokeWidth={1.8 / zoom}
                      paintOrder="stroke"
                      style={{ pointerEvents: 'none', textTransform: 'uppercase' }}
                    >
                      {bName}
                    </text>
                  );
                })}

              {/* SCHOOL MODE PINS inside Municipality */}
              {selectedMuniPsgc &&
                mapMode === 'school' &&
                muniSchools.map((sch) => {
                  const [sx, sy] = projection(sch.coordinates);
                  const isSel = selectedSchoolId === sch.id;
                  const color =
                    sch.rcyCouncilStatus === 'Active Council'
                      ? '#15803d'
                      : sch.rcyCouncilStatus === 'Inactive'
                        ? '#d97706'
                        : '#dc2626';
                  return (
                    <g
                      key={sch.id}
                      transform={`translate(${sx}, ${sy})`}
                      style={{ cursor: 'pointer' }}
                      onMouseEnter={() =>
                        setHoverInfo({
                          title: sch.name,
                          sub: `${sch.schoolDistrict} · ${sch.rcyCouncilStatus} · Brgy. ${sch.barangayName}`,
                        })
                      }
                      onMouseLeave={() => setHoverInfo(null)}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (dragRef.current?.moved) return;
                        onSelectSchool(sch);
                      }}
                    >
                      <circle
                        r={(isSel ? 7.5 : 4.8) / zoom}
                        fill={color}
                        stroke="#ffffff"
                        strokeWidth={(isSel ? 2.4 : 1.5) / zoom}
                      />
                    </g>
                  );
                })}

              {/* DISTRICT FLOATING PILL BADGES */}
              {selectedMuniPsgc &&
                districtBadges.map((db) => {
                  const isSel = selectedDistrict === db.district;
                  const dot = DISTRICT_DOT_COLORS[db.district] || '#c8102e';
                  const pillW = 86 / zoom;
                  const pillH = 22 / zoom;
                  return (
                    <g
                      key={db.district}
                      transform={`translate(${db.x}, ${db.y})`}
                      style={{ cursor: 'pointer' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectDistrict(db.district);
                      }}
                    >
                      <rect
                        x={-pillW / 2}
                        y={-pillH / 2}
                        width={pillW}
                        height={pillH}
                        rx={pillH / 2}
                        fill={isSel ? '#111827' : 'rgba(255,255,255,0.95)'}
                        stroke={isSel ? '#111827' : '#cbd5e1'}
                        strokeWidth={1 / zoom}
                      />
                      <circle
                        cx={-pillW / 2 + 12 / zoom}
                        cy={0}
                        r={4 / zoom}
                        fill={dot}
                      />
                      <text
                        x={5 / zoom}
                        y={3.2 / zoom}
                        textAnchor="middle"
                        fontSize={9 / zoom}
                        fontWeight="800"
                        fill={isSel ? '#ffffff' : '#111827'}
                      >
                        {db.district.toUpperCase()}
                      </text>
                    </g>
                  );
                })}
            </g>
          </svg>
        )}
      </div>

      {/* Bottom Hint Bar */}
      <div className="map-overlay-bottom">
        <div className="map-hint-pill">
          {!selectedMuniPsgc
            ? 'Click any municipality on the Southern Leyte map to drill into its districts, barangays, and schools.'
            : mapMode === 'school'
              ? 'Showing schools (Green = Active RCY Council, Amber = Inactive, Red = No Council). Click a pin or district.'
              : 'Click a district pill or barangay to view volunteers. Zoom in for all barangay labels.'}
        </div>
        {selectedMuniPsgc && mapMode === 'school' && (
          <div className="map-hint-pill" style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 8, height: 8, borderRadius: 99, background: '#15803d', display: 'inline-block' }} /> Active
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 8, height: 8, borderRadius: 99, background: '#d97706', display: 'inline-block' }} /> Inactive
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 8, height: 8, borderRadius: 99, background: '#dc2626', display: 'inline-block' }} /> No Council
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
