export const REF_DATE_ISO = '2026-12-15';

export function getCourseComplianceStatus(expiryDate, warningDays = 60) {
  if (!expiryDate) return 'valid';
  const now = new Date(REF_DATE_ISO);
  const exp = new Date(expiryDate);
  const diffDays = Math.ceil((exp - now) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return 'expired';
  if (diffDays <= warningDays) return 'expiring';
  return 'valid';
}

export function getVolunteerCourseAlert(volunteer, warningDays = 60) {
  const courses = volunteer.courses || [];
  let hasExpired = false;
  let hasExpiring = false;
  for (const c of courses) {
    const st = getCourseComplianceStatus(c.expiryDate, warningDays);
    if (st === 'expired') hasExpired = true;
    else if (st === 'expiring') hasExpiring = true;
  }
  if (hasExpired) return 'expired';
  if (hasExpiring) return 'expiring';
  return 'valid';
}

export function formatTimestampNow() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'RC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export async function exportRowsToXlsx(rows, filename = 'rcy-export.xlsx', sheetName = 'Data') {
  const XLSX = await import('xlsx');
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
  XLSX.writeFile(wb, filename);
}
