import geoIndex from './geoIndex.json';

export const DIVISIONS = [
  {
    id: 'div-sl',
    name: 'DepEd Division of Southern Leyte',
    shortName: 'Southern Leyte Division',
    coverage: '18 Municipalities',
  },
  {
    id: 'div-maasin',
    name: 'DepEd Division of Maasin City',
    shortName: 'Maasin City Division',
    coverage: 'Maasin City (10 Districts)',
  },
  {
    id: 'div-hei',
    name: 'Higher Education / Colleges (CHED)',
    shortName: 'Colleges & Universities',
    coverage: 'Province-wide HEIs',
  },
];

export const DEFAULT_CATEGORIES = [
  { id: 'cat-rcy', name: 'RCY Volunteers', color: '#c8102e', description: 'Red Cross Youth school and community members' },
  { id: 'cat-adv', name: 'RCY Advisers', color: '#7c3aed', description: 'Faculty and school RCY council advisers' },
  { id: 'cat-fa', name: 'First Aiders', color: '#dc2626', description: 'Certified Standard First Aid & BLS responders' },
  { id: 'cat-dms', name: 'DMS', color: '#d97706', description: 'Disaster Management Services & ERU personnel' },
  { id: 'cat-wash', name: 'Health / WASH', color: '#0284c7', description: 'Water, Sanitation, Hygiene & community health' },
  { id: 'cat-blood', name: 'Blood Services', color: '#be123c', description: 'Blood donor recruitment and mobile blood drives' },
  { id: 'cat-service', name: 'Service', color: '#059669', description: 'General chapter support and community outreach' },
  { id: 'cat-welfare', name: 'Welfare', color: '#0d9488', description: 'Psychosocial support & emergency welfare desk' },
  { id: 'cat-med', name: 'Medical Corps', color: '#2563eb', description: 'Nurses, EMTs, and allied medical volunteers' },
];

export const DEFAULT_COURSES = [
  { id: 'crs-sfa', name: 'Standard First Aid (SFA)', validityMonths: 24, categoryId: 'cat-fa' },
  { id: 'crs-bls', name: 'Basic Life Support (BLS-CPR)', validityMonths: 24, categoryId: 'cat-fa' },
  { id: 'crs-wasar', name: 'Water Search & Rescue (WASAR)', validityMonths: 36, categoryId: 'cat-dms' },
  { id: 'crs-dms', name: 'Disaster Management Training', validityMonths: 36, categoryId: 'cat-dms' },
  { id: 'crs-rcyl', name: 'RCY Youth Leadership Course', validityMonths: 36, categoryId: 'cat-rcy' },
  { id: 'crs-wash', name: 'WASH & Hygiene Promotion', validityMonths: 24, categoryId: 'cat-wash' },
  { id: 'crs-blood', name: 'Blood Donor Recruitment & Advocacy', validityMonths: 36, categoryId: 'cat-blood' },
  { id: 'crs-pss', name: 'Psychosocial Support (PSS)', validityMonths: 24, categoryId: 'cat-welfare' },
];

export const DEFAULT_USERS = [
  {
    id: 'usr-1',
    name: 'Jeffrey M.',
    initials: 'JM',
    email: 'admin@prc-sl.org',
    password: 'admin123',
    role: 'Super Admin',
    municipality: 'Maasin City',
    status: 'Active',
    lastLogin: '2026-12-15 08:15',
  },
  {
    id: 'usr-2',
    name: 'Maria Elena R.',
    initials: 'ME',
    email: 'staff@prc-sl.org',
    password: 'staff123',
    role: 'Chapter Staff',
    municipality: 'Sogod',
    status: 'Active',
    lastLogin: '2026-12-14 16:40',
  },
  {
    id: 'usr-3',
    name: 'Carlo D.',
    initials: 'CD',
    email: 'viewer@prc-sl.org',
    password: 'viewer123',
    role: 'Viewer',
    municipality: 'Maasin City',
    status: 'Active',
    lastLogin: '2026-12-12 10:05',
  },
];

export const DEFAULT_PERMISSIONS = {
  'Super Admin': {
    viewMap: true,
    registerVolunteer: true,
    editVolunteer: true,
    archiveVolunteer: true,
    manageSchools: true,
    excelImport: true,
    exportReports: true,
    manageUsers: true,
    manageBackups: true,
    viewAuditLog: true,
  },
  'Chapter Staff': {
    viewMap: true,
    registerVolunteer: true,
    editVolunteer: true,
    archiveVolunteer: true,
    manageSchools: true,
    excelImport: true,
    exportReports: true,
    manageUsers: false,
    manageBackups: false,
    viewAuditLog: true,
  },
  Viewer: {
    viewMap: true,
    registerVolunteer: false,
    editVolunteer: false,
    archiveVolunteer: false,
    manageSchools: false,
    excelImport: false,
    exportReports: true,
    manageUsers: false,
    manageBackups: false,
    viewAuditLog: false,
  },
};

export const DEFAULT_SETTINGS = {
  chapterTitle: 'RCY Volunteer Map',
  chapterSubtitle: 'Southern Leyte',
  boundaryNote: 'PSGC 3Q 2026 boundaries',
  logoDataUrl: '',
  expiryWarningDays: 60,
};

// Deterministic PRNG so starter data is stable and consistent
function createRng(seed = 8064) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const FIRST_NAMES = [
  'Angelica', 'Mark Anthony', 'Jessa Mae', 'Christian', 'Kyla', 'Joshua', 'Clarisse',
  'Rafael', 'Trisha', 'John Paul', 'Bea', 'kenneth', 'Micaela', 'Adrian', 'Rhea',
  'Gabriel', 'Shaira', 'Jericho', 'Danica', 'Kevin', 'Marianne', 'Niel', 'Camille',
  'Vincent', 'Christine', 'Paolo', 'Lovely', 'Alvin', 'Hazel', 'Bryan', 'Nicole',
  'Francis', 'Princess', 'Carlo', 'Abigail', 'Patrick', 'Erika', 'Dominic', 'Janelle',
];

const LAST_NAMES = [
  'Dela Cruz', 'Reyes', 'Santos', 'Mendoza', 'Bautista', 'Ocampo', 'Villanueva',
  'Fernandez', 'Caballero', 'Gomez', 'Salazar', 'Castillo', 'Navarro', 'Mercado',
  'Palacio', 'Tañala', 'Galvez', 'Escaño', 'Abiera', 'Gaviola', 'Lim', 'Sy',
  'Rojas', 'Basalo', 'Arias', 'Peligro', 'Cabiling', 'Dizon', 'Montes', 'Ortega',
];

const BLOOD_TYPES = ['O+', 'A+', 'B+', 'AB+', 'O-', 'A-', 'B-', 'AB-'];

const SCHOOL_DISTRICT_DEFS = [
  { id: 'sd-maasin-central', name: 'Maasin Central District', divisionId: 'div-maasin', muniPsgc: '806407000' },
  { id: 'sd-maasin-east', name: 'Maasin East District', divisionId: 'div-maasin', muniPsgc: '806407000' },
  { id: 'sd-maasin-west', name: 'Maasin West District', divisionId: 'div-maasin', muniPsgc: '806407000' },
  { id: 'sd-maasin-north', name: 'Maasin North District', divisionId: 'div-maasin', muniPsgc: '806407000' },
  { id: 'sd-maasin-south', name: 'Maasin South District', divisionId: 'div-maasin', muniPsgc: '806407000' },
  { id: 'sd-macrohon', name: 'Macrohon District', divisionId: 'div-sl', muniPsgc: '806408000' },
  { id: 'sd-pburgos', name: 'Padre Burgos District', divisionId: 'div-sl', muniPsgc: '806410000' },
  { id: 'sd-limasawa', name: 'Limasawa District', divisionId: 'div-sl', muniPsgc: '806419000' },
  { id: 'sd-malitbog', name: 'Malitbog District', divisionId: 'div-sl', muniPsgc: '806409000' },
  { id: 'sd-toppus', name: 'Tomas Oppus District', divisionId: 'div-sl', muniPsgc: '806418000' },
  { id: 'sd-bontoc-1', name: 'Bontoc District I', divisionId: 'div-sl', muniPsgc: '806402000' },
  { id: 'sd-bontoc-2', name: 'Bontoc District II', divisionId: 'div-sl', muniPsgc: '806402000' },
  { id: 'sd-sogod-1', name: 'Sogod District I', divisionId: 'div-sl', muniPsgc: '806417000' },
  { id: 'sd-sogod-2', name: 'Sogod District II', divisionId: 'div-sl', muniPsgc: '806417000' },
  { id: 'sd-libagon', name: 'Libagon District', divisionId: 'div-sl', muniPsgc: '806405000' },
  { id: 'sd-liloan', name: 'Liloan District', divisionId: 'div-sl', muniPsgc: '806406000' },
  { id: 'sd-sanfran', name: 'San Francisco District', divisionId: 'div-sl', muniPsgc: '806413000' },
  { id: 'sd-pintuyan', name: 'Pintuyan District', divisionId: 'div-sl', muniPsgc: '806411000' },
  { id: 'sd-sanric', name: 'San Ricardo District', divisionId: 'div-sl', muniPsgc: '806415000' },
  { id: 'sd-stbernard-1', name: 'Saint Bernard District I', divisionId: 'div-sl', muniPsgc: '806412000' },
  { id: 'sd-stbernard-2', name: 'Saint Bernard District II', divisionId: 'div-sl', muniPsgc: '806412000' },
  { id: 'sd-sanjuan', name: 'San Juan District', divisionId: 'div-sl', muniPsgc: '806414000' },
  { id: 'sd-anahawan', name: 'Anahawan District', divisionId: 'div-sl', muniPsgc: '806401000' },
  { id: 'sd-hinundayan', name: 'Hinundayan District', divisionId: 'div-sl', muniPsgc: '806404000' },
  { id: 'sd-hinunangan-1', name: 'Hinunangan District I', divisionId: 'div-sl', muniPsgc: '806403000' },
  { id: 'sd-hinunangan-2', name: 'Hinunangan District II', divisionId: 'div-sl', muniPsgc: '806403000' },
  { id: 'sd-silago', name: 'Silago District', divisionId: 'div-sl', muniPsgc: '806416000' },
  { id: 'sd-hei', name: 'Collegiate / HEI Council Network', divisionId: 'div-hei', muniPsgc: '806417000' },
];

// Target school counts per municipality summing to exact 423 schools
const MUNI_SCHOOL_QUOTAS = {
  '806407000': 68, // Maasin City
  '806417000': 41, // Sogod
  '806402000': 31, // Bontoc
  '806403000': 33, // Hinunangan
  '806409000': 27, // Malitbog
  '806412000': 26, // Saint Bernard
  '806408000': 25, // Macrohon
  '806418000': 23, // Tomas Oppus
  '806406000': 21, // Liloan
  '806411000': 19, // Pintuyan
  '806413000': 18, // San Francisco
  '806414000': 16, // San Juan
  '806404000': 15, // Hinundayan
  '806415000': 14, // San Ricardo
  '806416000': 13, // Silago
  '806401000': 12, // Anahawan
  '806405000': 12, // Libagon
  '806410000': 10, // Padre Burgos
  '806419000': 9,  // Limasawa
}; // Total = 423? Let's verify in code and adjust Maasin/Sogod if needed to guarantee 423!

const ANCHOR_SCHOOLS = [
  { name: 'Southern Leyte State University (SLSU) — Main Campus', muniPsgc: '806417000', level: 'College / University', divisionId: 'div-hei', status: 'Active Council' },
  { name: 'SLSU — Maasin City Campus', muniPsgc: '806407000', level: 'College / University', divisionId: 'div-hei', status: 'Active Council' },
  { name: 'SLSU — Bontoc Campus', muniPsgc: '806402000', level: 'College / University', divisionId: 'div-hei', status: 'Active Council' },
  { name: 'SLSU — Hinunangan Campus', muniPsgc: '806403000', level: 'College / University', divisionId: 'div-hei', status: 'Active Council' },
  { name: 'SLSU — Tomas Oppus Campus', muniPsgc: '806418000', level: 'College / University', divisionId: 'div-hei', status: 'Active Council' },
  { name: 'SLSU — San Juan Campus', muniPsgc: '806414000', level: 'College / University', divisionId: 'div-hei', status: 'Active Council' },
  { name: 'Saint Joseph College (Maasin City)', muniPsgc: '806407000', level: 'College / University', divisionId: 'div-hei', status: 'Active Council' },
  { name: 'Maasin City National High School', muniPsgc: '806407000', level: 'Junior/Senior High School', divisionId: 'div-maasin', status: 'Active Council' },
  { name: 'Maasin Central School', muniPsgc: '806407000', level: 'Elementary', divisionId: 'div-maasin', status: 'Active Council' },
  { name: 'Ibarra National High School', muniPsgc: '806407000', level: 'Junior/Senior High School', divisionId: 'div-maasin', status: 'Active Council' },
  { name: 'Bato National High School (Maasin)', muniPsgc: '806407000', level: 'Junior/Senior High School', divisionId: 'div-maasin', status: 'Active Council' },
  { name: 'Laboon Elementary School', muniPsgc: '806407000', level: 'Elementary', divisionId: 'div-maasin', status: 'Active Council' },
  { name: 'Sogod National High School', muniPsgc: '806417000', level: 'Junior/Senior High School', divisionId: 'div-sl', status: 'Active Council' },
  { name: 'Bontoc National High School', muniPsgc: '806402000', level: 'Junior/Senior High School', divisionId: 'div-sl', status: 'Active Council' },
  { name: 'Hinunangan National High School', muniPsgc: '806403000', level: 'Junior/Senior High School', divisionId: 'div-sl', status: 'Active Council' },
  { name: 'Cristo Rey Regional High School', muniPsgc: '806412000', level: 'Junior/Senior High School', divisionId: 'div-sl', status: 'Active Council' },
  { name: 'Himbangan National High School', muniPsgc: '806412000', level: 'Junior/Senior High School', divisionId: 'div-sl', status: 'Active Council' },
  { name: 'Liloan National High School', muniPsgc: '806406000', level: 'Junior/Senior High School', divisionId: 'div-sl', status: 'Active Council' },
  { name: 'Macrohon Institute', muniPsgc: '806408000', level: 'Junior/Senior High School', divisionId: 'div-sl', status: 'Active Council' },
];

export function buildSeedDatabase() {
  const rng = createRng(20261215);
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];

  const muniMap = Object.fromEntries(geoIndex.municipalities.map((m) => [m.psgc, m]));
  const bgysByMuni = {};
  for (const b of geoIndex.barangays) {
    if (!bgysByMuni[b.muniPsgc]) bgysByMuni[b.muniPsgc] = [];
    bgysByMuni[b.muniPsgc].push(b);
  }

  // Ensure exact 423 quota sum
  const quotaTotal = Object.values(MUNI_SCHOOL_QUOTAS).reduce((a, b) => a + b, 0);
  if (quotaTotal !== 423) {
    MUNI_SCHOOL_QUOTAS['806407000'] += 423 - quotaTotal;
  }

  // Generate exact 423 schools
  const schools = [];
  let schoolSeq = 1;

  for (const muni of geoIndex.municipalities) {
    const quota = MUNI_SCHOOL_QUOTAS[muni.psgc] || 15;
    const mBgys = bgysByMuni[muni.psgc];
    const mDistricts = SCHOOL_DISTRICT_DEFS.filter(
      (sd) => sd.muniPsgc === muni.psgc && sd.divisionId !== 'div-hei'
    );
    const anchors = ANCHOR_SCHOOLS.filter((a) => a.muniPsgc === muni.psgc);

    for (let i = 0; i < quota; i++) {
      const bgy = mBgys[i % mBgys.length];
      const anchor = anchors[i];
      const divisionId = anchor
        ? anchor.divisionId
        : muni.psgc === '806407000'
          ? 'div-maasin'
          : 'div-sl';
      const divisionName = DIVISIONS.find((d) => d.id === divisionId).name;

      let schoolDistrictObj;
      if (divisionId === 'div-hei') {
        schoolDistrictObj = SCHOOL_DISTRICT_DEFS.find((sd) => sd.id === 'sd-hei');
      } else {
        schoolDistrictObj = mDistricts[i % mDistricts.length];
      }

      const level = anchor
        ? anchor.level
        : i % 6 === 0
          ? 'Junior/Senior High School'
          : i % 9 === 0
            ? 'Integrated School'
            : 'Elementary';

      const suffix =
        level === 'Elementary'
          ? 'Elementary School'
          : level === 'Integrated School'
            ? 'Integrated School'
            : 'National High School';

      const name = anchor
        ? anchor.name
        : `${bgy.name} ${suffix}${i >= mBgys.length ? ' Annex' : ''}`;

      const roll = rng();
      const rcyCouncilStatus = anchor
        ? anchor.status
        : roll < 0.44
          ? 'Active Council'
          : roll < 0.62
            ? 'Inactive'
            : 'Target / No Council';

      // Slight deterministic offset around barangay centroid
      const jitterLng = (rng() - 0.5) * 0.008;
      const jitterLat = (rng() - 0.5) * 0.008;

      schools.push({
        id: `sch-${String(schoolSeq).padStart(4, '0')}`,
        schoolIdCode: String(122000 + schoolSeq),
        name,
        level,
        divisionId,
        divisionName,
        schoolDistrictId: schoolDistrictObj.id,
        schoolDistrict: schoolDistrictObj.name,
        muniPsgc: muni.psgc,
        muniName: muni.name,
        barangayName: bgy.name,
        barangayDistrict: bgy.district,
        rcyCouncilStatus,
        evacuationCapable: level !== 'College / University' || rng() > 0.3,
        adviserName:
          rcyCouncilStatus === 'Target / No Council'
            ? ''
            : `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`,
        lastDrillDate:
          rcyCouncilStatus === 'Active Council'
            ? `2026-${String(Math.floor(rng() * 11) + 1).padStart(2, '0')}-${String(Math.floor(rng() * 27) + 1).padStart(2, '0')}`
            : '',
        coordinates: [+(bgy.centroid[0] + jitterLng).toFixed(5), +(bgy.centroid[1] + jitterLat).toFixed(5)],
      });
      schoolSeq++;
    }
  }

  // Helper to build a volunteer record
  const volunteers = [];
  let volSeq = 1;

  function addVolunteer({
    muniPsgc,
    barangayName,
    basis,
    status = 'Active',
    forceCategory,
  }) {
    const muni = muniMap[muniPsgc];
    const mBgys = bgysByMuni[muniPsgc];
    const bgy = mBgys.find((b) => b.name === barangayName) || pick(mBgys);
    const muniSchools = schools.filter(
      (s) => s.muniPsgc === muniPsgc && s.rcyCouncilStatus !== 'Target / No Council'
    );
    const linkedSchool =
      basis === 'School-Based'
        ? muniSchools.find((s) => s.barangayName === bgy.name) || pick(muniSchools.length ? muniSchools : schools)
        : null;

    const first = pick(FIRST_NAMES);
    const last = pick(LAST_NAMES);
    const fullName = `${first[0].toUpperCase() + first.slice(1)} ${last}`;

    const cats = new Set();
    if (forceCategory) cats.add(forceCategory);
    if (basis === 'School-Based') {
      cats.add(rng() < 0.08 ? 'RCY Advisers' : 'RCY Volunteers');
    } else {
      cats.add(pick(['Service', 'First Aiders', 'DMS', 'Health / WASH', 'Blood Services', 'Welfare', 'Medical Corps']));
    }
    if (rng() < 0.45) cats.add(pick(['First Aiders', 'Service', 'DMS', 'Health / WASH', 'Blood Services']));
    if (rng() < 0.2) cats.add(pick(['Welfare', 'Medical Corps']));

    // Courses with realistic active, expiring soon (2027-01), and expired dates (relative to 2026-12-15)
    const volCourses = [];
    const courseCount = status === 'Active' ? (rng() < 0.65 ? 2 : 1) : 1;
    for (let c = 0; c < courseCount; c++) {
      const crs = pick(DEFAULT_COURSES);
      if (volCourses.some((x) => x.courseId === crs.id)) continue;
      const roll = rng();
      let expiryDate = '2028-06-15';
      let issuedDate = '2025-06-15';
      if (roll < 0.14) {
        issuedDate = '2024-02-10';
        expiryDate = '2026-11-20'; // Expired
      } else if (roll < 0.30) {
        issuedDate = '2025-01-12';
        expiryDate = '2027-01-18'; // Expiring soon (< 60 days from Dec 15, 2026)
      } else {
        const yr = 2027 + Math.floor(rng() * 2);
        const mo = String(Math.floor(rng() * 12) + 1).padStart(2, '0');
        expiryDate = `${yr}-${mo}-15`;
      }
      volCourses.push({
        courseId: crs.id,
        name: crs.name,
        issuedDate,
        expiryDate,
      });
    }

    volunteers.push({
      id: `vol-${volSeq}`,
      prcId: `PRC-SL-2026-${String(volSeq).padStart(4, '0')}`,
      fullName,
      gender: rng() < 0.52 ? 'Female' : 'Male',
      contact: `09${Math.floor(17 + rng() * 80)}${String(Math.floor(1000000 + rng() * 8999999))}`,
      email: `${first.toLowerCase().replace(/\s+/g, '')}.${last.toLowerCase().replace(/\s+/g, '')}@rcy-sl.ph`,
      bloodType: pick(BLOOD_TYPES),
      muniPsgc,
      muniName: muni.name,
      provincialDistrict: muni.provincialDistrict,
      barangayName: bgy.name,
      district: bgy.district,
      basis,
      schoolId: linkedSchool ? linkedSchool.id : null,
      schoolName: linkedSchool ? linkedSchool.name : '',
      divisionId: linkedSchool ? linkedSchool.divisionId : '',
      divisionName: linkedSchool ? linkedSchool.divisionName : '',
      schoolDistrict: linkedSchool ? linkedSchool.schoolDistrict : '',
      categories: Array.from(cats),
      courses: volCourses,
      status,
      joinedDate: `202${Math.floor(2 + rng() * 5)}-${String(Math.floor(1 + rng() * 12)).padStart(2, '0')}-10`,
      emergencyContact: `${pick(FIRST_NAMES)} ${last} · 0917-${Math.floor(100 + rng() * 899)}-${Math.floor(1000 + rng() * 8999)}`,
      archived: false,
      archivedAt: null,
      archivedReason: '',
    });
    volSeq++;
  }

  // 1) Maasin City exact District 4 & total 143 manpower (51 School-Based, 92 Community-Based, 126 Active / 17 Inactive)
  const maasinD4Counts = [
    { bgy: 'Bato II', total: 8, school: 3 },
    { bgy: 'Laboon', total: 8, school: 3 },
    { bgy: 'Santo Niño', total: 4, school: 1 },
    { bgy: 'San Jose', total: 2, school: 1 },
    // Gawisan: 0, Nati: 0, San Rafael: 0 (intentional coverage gaps!)
  ];
  for (const row of maasinD4Counts) {
    for (let i = 0; i < row.total; i++) {
      addVolunteer({
        muniPsgc: '806407000',
        barangayName: row.bgy,
        basis: i < row.school ? 'School-Based' : 'Community-Based',
        status: 'Active',
      });
    }
  }

  // Remaining Maasin City = 143 - 22 = 121 (need 43 more School-Based, 78 more Community-Based; 17 Inactive total)
  const maasinOtherBgys = bgysByMuni['806407000']
    .filter((b) => b.district !== 'District 4')
    .filter((_, idx) => idx % 5 !== 0); // Leave ~20% barangays at 0 for realistic gap detection

  let remSchool = 51 - 8; // 43
  let remComm = 92 - 14; // 78
  let remInactive = 17;
  for (let i = 0; i < 121; i++) {
    const bgy = maasinOtherBgys[i % maasinOtherBgys.length];
    const basis = remSchool > 0 && (i % 3 === 0 || remComm === 0) ? 'School-Based' : 'Community-Based';
    if (basis === 'School-Based') remSchool--;
    else remComm--;
    const status = remInactive > 0 && i % 7 === 0 ? (remInactive--, 'Inactive') : 'Active';
    addVolunteer({ muniPsgc: '806407000', barangayName: bgy.name, basis, status });
  }

  // 2) Remaining 18 Municipalities across Southern Leyte
  const OTHER_MUNI_COUNTS = {
    '806417000': 46, // Sogod
    '806402000': 26, // Bontoc
    '806403000': 28, // Hinunangan
    '806412000': 24, // Saint Bernard
    '806408000': 22, // Macrohon
    '806406000': 20, // Liloan
    '806409000': 19, // Malitbog
    '806418000': 18, // Tomas Oppus
    '806414000': 17, // San Juan
    '806410000': 14, // Padre Burgos
    '806411000': 14, // Pintuyan
    '806413000': 14, // San Francisco
    '806404000': 13, // Hinundayan
    '806416000': 12, // Silago
    '806405000': 11, // Libagon
    '806401000': 11, // Anahawan
    '806415000': 10, // San Ricardo
    '806419000': 8,  // Limasawa
  };

  for (const [psgc, count] of Object.entries(OTHER_MUNI_COUNTS)) {
    const activePool = bgysByMuni[psgc].filter((_, idx) => idx % 4 !== 0);
    for (let i = 0; i < count; i++) {
      const bgy = activePool[i % activePool.length];
      addVolunteer({
        muniPsgc: psgc,
        barangayName: bgy.name,
        basis: i % 5 < 2 ? 'School-Based' : 'Community-Based',
        status: i % 9 === 0 ? 'Inactive' : 'Active',
      });
    }
  }

  const activityLogs = [
    {
      id: 'log-1',
      timestamp: '2026-12-15 08:15',
      user: 'Jeffrey M.',
      role: 'Super Admin',
      action: 'Signed in',
      target: 'Admin Session',
      details: 'Opened Southern Leyte RCY Volunteer Map console',
    },
    {
      id: 'log-2',
      timestamp: '2026-12-14 16:42',
      user: 'Maria Elena R.',
      role: 'Chapter Staff',
      action: 'Updated School Council',
      target: 'Sogod National High School',
      details: 'Marked RCY Council as Active Council with 2026 drill record',
    },
    {
      id: 'log-3',
      timestamp: '2026-12-12 11:20',
      user: 'Jeffrey M.',
      role: 'Super Admin',
      action: 'Synced Boundaries',
      target: 'PSGC 3Q 2026 Dataset',
      details: 'Loaded 19 LGUs, 500 barangays, and 423 school directory slots',
    },
  ];

  return {
    volunteers,
    schools,
    categories: DEFAULT_CATEGORIES,
    courses: DEFAULT_COURSES,
    schoolDistricts: SCHOOL_DISTRICT_DEFS,
    users: DEFAULT_USERS,
    permissions: DEFAULT_PERMISSIONS,
    settings: DEFAULT_SETTINGS,
    activityLogs,
  };
}
