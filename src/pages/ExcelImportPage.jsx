import React, { useState } from 'react';
import { FileSpreadsheet, Upload, Download, CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { exportRowsToXlsx } from '../utils/helpers';

export default function ExcelImportPage() {
  const { db, divisions, geoIndex, bulkImportVolunteers, bulkImportSchools } = useApp();
  const [importType, setImportType] = useState('schools'); // 'schools' | 'volunteers'
  const [parsedRows, setParsedRows] = useState([]);
  const [fileName, setFileName] = useState('');
  const [replaceSchools, setReplaceSchools] = useState(false);
  const [message, setMessage] = useState(null);

  const downloadTemplate = () => {
    if (importType === 'schools') {
      exportRowsToXlsx(
        [
          {
            SchoolID: '122001',
            SchoolName: 'Maasin City National High School',
            Level: 'Junior/Senior High School',
            Division: 'DepEd Division of Maasin City',
            SchoolDistrict: 'Maasin Central District',
            Municipality: 'Maasin City',
            Barangay: 'Abgao',
            RCYCouncilStatus: 'Active Council',
            Adviser: 'Maria Santos',
          },
        ],
        'template-schools-southern-leyte.xlsx',
        'Schools'
      );
    } else {
      exportRowsToXlsx(
        [
          {
            FullName: 'Juan Dela Cruz',
            Gender: 'Male',
            BloodType: 'O+',
            Contact: '09171234567',
            Email: 'juan@rcy-sl.ph',
            Municipality: 'Maasin City',
            Barangay: 'Bato II',
            Basis: 'School-Based',
            SchoolName: 'Maasin City National High School',
            Categories: 'RCY Volunteers, First Aiders',
            Status: 'Active',
          },
        ],
        'template-volunteers-southern-leyte.xlsx',
        'Volunteers'
      );
    }
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setMessage(null);
    setFileName(file.name);
    try {
      const [XLSX, buf] = await Promise.all([import('xlsx'), file.arrayBuffer()]);
      const wb = XLSX.read(buf);
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });
      setParsedRows(rows);
    } catch (err) {
      setMessage({ type: 'error', text: 'Could not read Excel/CSV file: ' + err.message });
      setParsedRows([]);
    }
  };

  const handleCommit = () => {
    if (!parsedRows.length) return;
    if (importType === 'schools') {
      const mapped = parsedRows.map((r, idx) => {
        const muniName = String(r.Municipality || r.municipality || 'Maasin City').trim();
        const muni =
          geoIndex.municipalities.find((m) => m.name.toLowerCase() === muniName.toLowerCase()) ||
          geoIndex.municipalities[0];
        const bgyName = String(r.Barangay || r.barangay || '').trim();
        const bgy =
          geoIndex.barangays.find(
            (b) => b.muniPsgc === muni.psgc && b.name.toLowerCase() === bgyName.toLowerCase()
          ) || geoIndex.barangays.find((b) => b.muniPsgc === muni.psgc);

        const divName = String(r.Division || r.division || muni.division).trim();
        const div =
          divisions.find((d) => d.name.toLowerCase().includes(divName.toLowerCase())) ||
          divisions[0];

        const sdName = String(r.SchoolDistrict || r.District || '').trim();
        const sd =
          db.schoolDistricts.find((x) => x.name.toLowerCase() === sdName.toLowerCase()) ||
          db.schoolDistricts.find((x) => x.muniPsgc === muni.psgc) ||
          db.schoolDistricts[0];

        return {
          id: `sch-imp-${Date.now()}-${idx}`,
          schoolIdCode: String(r.SchoolID || r.schoolIdCode || 123000 + idx),
          name: String(r.SchoolName || r.Name || `Imported School ${idx + 1}`).trim(),
          level: String(r.Level || 'Elementary'),
          divisionId: div.id,
          divisionName: div.name,
          schoolDistrictId: sd.id,
          schoolDistrict: sdName || sd.name,
          muniPsgc: muni.psgc,
          muniName: muni.name,
          barangayName: bgy?.name || bgyName || 'Poblacion',
          barangayDistrict: bgy?.district || 'District 1',
          rcyCouncilStatus: String(r.RCYCouncilStatus || 'Active Council'),
          evacuationCapable: true,
          adviserName: String(r.Adviser || ''),
          lastDrillDate: '',
          coordinates: bgy?.centroid || muni.centroid,
        };
      });
      bulkImportSchools(mapped, replaceSchools);
      setMessage({
        type: 'success',
        text: `Imported ${mapped.length} schools (${replaceSchools ? 'replaced master list' : 'appended'}).`,
      });
      setParsedRows([]);
    } else {
      const mapped = parsedRows.map((r, idx) => {
        const muniName = String(r.Municipality || 'Maasin City').trim();
        const muni =
          geoIndex.municipalities.find((m) => m.name.toLowerCase() === muniName.toLowerCase()) ||
          geoIndex.municipalities[0];
        const bgyName = String(r.Barangay || '').trim();
        const bgy =
          geoIndex.barangays.find(
            (b) => b.muniPsgc === muni.psgc && b.name.toLowerCase() === bgyName.toLowerCase()
          ) || geoIndex.barangays.find((b) => b.muniPsgc === muni.psgc);

        const schName = String(r.SchoolName || '').trim();
        const sch = schName
          ? db.schools.find((s) => s.name.toLowerCase() === schName.toLowerCase())
          : null;

        const cats = String(r.Categories || 'RCY Volunteers')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);

        return {
          id: `vol-imp-${Date.now()}-${idx}`,
          prcId: String(r.PRCID || `PRC-SL-IMP-${String(idx + 1).padStart(4, '0')}`),
          fullName: String(r.FullName || `Imported Volunteer ${idx + 1}`).trim(),
          gender: String(r.Gender || 'Female'),
          bloodType: String(r.BloodType || 'O+'),
          contact: String(r.Contact || '09170000000'),
          email: String(r.Email || ''),
          muniPsgc: muni.psgc,
          muniName: muni.name,
          provincialDistrict: muni.provincialDistrict,
          barangayName: bgy?.name || 'Abgao',
          district: bgy?.district || 'District 1',
          basis: String(r.Basis || (sch ? 'School-Based' : 'Community-Based')),
          schoolId: sch?.id || null,
          schoolName: sch?.name || schName,
          divisionId: sch?.divisionId || '',
          divisionName: sch?.divisionName || '',
          schoolDistrict: sch?.schoolDistrict || '',
          categories: cats.length ? cats : ['RCY Volunteers'],
          courses: [],
          status: String(r.Status || 'Active'),
          joinedDate: '2026-12-15',
          emergencyContact: '',
          archived: false,
          archivedAt: null,
          archivedReason: '',
        };
      });
      bulkImportVolunteers(mapped);
      setMessage({ type: 'success', text: `Imported ${mapped.length} volunteers successfully!` });
      setParsedRows([]);
    }
  };

  return (
    <div style={{ maxWidth: 920 }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Excel / CSV Masterlist Import</h1>
          <p className="page-subtitle">
            Upload `.xlsx` or `.csv` files to import Volunteer Rosters or replace/append the 423-School DepEd master list.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={downloadTemplate}>
          <Download size={15} /> Download {importType === 'schools' ? 'Schools' : 'Volunteers'} Template (.xlsx)
        </button>
      </div>

      {message && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 14px',
            borderRadius: 10,
            marginBottom: 14,
            background: message.type === 'success' ? '#dcfce7' : '#fee2e2',
            color: message.type === 'success' ? '#166534' : '#b91c1c',
            fontWeight: 600,
            fontSize: 13.5,
          }}
        >
          {message.type === 'success' ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
          {message.text}
        </div>
      )}

      <div className="card card-pad" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
          <button
            type="button"
            className={`btn ${importType === 'schools' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setImportType('schools');
              setParsedRows([]);
            }}
          >
            <FileSpreadsheet size={15} /> Import Schools (423 Masterlist)
          </button>
          <button
            type="button"
            className={`btn ${importType === 'volunteers' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => {
              setImportType('volunteers');
              setParsedRows([]);
            }}
          >
            <FileSpreadsheet size={15} /> Import Volunteers Roster
          </button>
        </div>

        <label
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            padding: 32,
            border: '2px dashed var(--border-strong)',
            borderRadius: 12,
            background: 'var(--bg-muted)',
            cursor: 'pointer',
          }}
        >
          <Upload size={26} color="#c8102e" />
          <div style={{ fontWeight: 700, fontSize: 14 }}>
            {fileName ? `Selected: ${fileName}` : 'Click to choose .xlsx, .xls, or .csv file'}
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Parsed locally in your browser via SheetJS — instant preview before saving.
          </div>
          <input type="file" accept=".xlsx,.xls,.csv" style={{ display: 'none' }} onChange={handleFile} />
        </label>

        {importType === 'schools' && (
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12, fontSize: 13, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={replaceSchools}
              onChange={(e) => setReplaceSchools(e.target.checked)}
            />
            Replace existing {db.schools.length} starter schools with this uploaded official master list
          </label>
        )}
      </div>

      {parsedRows.length > 0 && (
        <div className="card">
          <div className="card-pad" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)' }}>
            <div>
              <strong>Preview: {parsedRows.length} rows ready to import</strong>
            </div>
            <button type="button" className="btn btn-primary" onClick={handleCommit}>
              Confirm & Import {parsedRows.length} Records
            </button>
          </div>
          <div className="table-wrap" style={{ maxHeight: 340 }}>
            <table className="data-table">
              <thead>
                <tr>
                  {Object.keys(parsedRows[0]).map((col) => (
                    <th key={col}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {parsedRows.slice(0, 25).map((row, i) => (
                  <tr key={i}>
                    {Object.values(row).map((val, j) => (
                      <td key={j}>{String(val)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
