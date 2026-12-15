import React from 'react';
import { X, Phone, Mail, Droplets, MapPin, GraduationCap, Award, ShieldAlert, Printer } from 'lucide-react';
import { getCourseComplianceStatus } from '../utils/helpers';
import { useApp } from '../context/AppContext';

export default function VolunteerDetailModal({ volunteer, onClose, onEdit, onArchive }) {
  const { db, can } = useApp();
  if (!volunteer) return null;

  const warningDays = db.settings?.expiryWarningDays || 60;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                background: 'var(--prc-red)',
                color: '#fff',
                fontWeight: 800,
                fontSize: 16,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {volunteer.fullName
                .split(' ')
                .slice(0, 2)
                .map((s) => s[0])
                .join('')
                .toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{volunteer.fullName}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {volunteer.prcId} · Joined {volunteer.joinedDate}
              </div>
            </div>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <span className={`badge ${volunteer.status === 'Active' ? 'badge-green' : 'badge-gray'}`}>
              {volunteer.status}
            </span>
            <span className={`badge ${volunteer.basis === 'School-Based' ? 'badge-blue' : 'badge-amber'}`}>
              {volunteer.basis}
            </span>
            <span className="badge badge-red">
              <Droplets size={12} /> Blood Type: {volunteer.bloodType}
            </span>
            {volunteer.archived && <span className="badge badge-gray">Archived</span>}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 12,
              background: 'var(--bg-muted)',
              borderRadius: 10,
              padding: 12,
              border: '1px solid var(--border)',
              fontSize: 13,
            }}
          >
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <MapPin size={15} color="#c8102e" style={{ marginTop: 2, flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 600 }}>{volunteer.muniName}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                  Brgy. {volunteer.barangayName} ({volunteer.district}) · {volunteer.provincialDistrict}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <Phone size={15} color="#4b5563" style={{ marginTop: 2, flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 600 }}>{volunteer.contact}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                  Emergency: {volunteer.emergencyContact || 'N/A'}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <Mail size={15} color="#4b5563" style={{ marginTop: 2, flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 600, wordBreak: 'break-all' }}>{volunteer.email || '—'}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>Gender: {volunteer.gender}</div>
              </div>
            </div>
            {volunteer.schoolName && (
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <GraduationCap size={15} color="#1d4ed8" style={{ marginTop: 2, flexShrink: 0 }} />
                <div>
                  <div style={{ fontWeight: 600 }}>{volunteer.schoolName}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                    {volunteer.divisionName} · {volunteer.schoolDistrict}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 6 }}>
              Assigned Volunteer Categories
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {(volunteer.categories || []).map((c) => (
                <span key={c} className="badge badge-gray" style={{ padding: '4px 10px' }}>
                  {c}
                </span>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 6 }}>
              Red Cross Trainings & Certifications
            </div>
            {(!volunteer.courses || volunteer.courses.length === 0) ? (
              <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>No training courses recorded yet.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {volunteer.courses.map((crs, idx) => {
                  const st = getCourseComplianceStatus(crs.expiryDate, warningDays);
                  return (
                    <div
                      key={`${crs.courseId}-${idx}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 10,
                        padding: '9px 12px',
                        borderRadius: 8,
                        border: '1px solid var(--border)',
                        background: '#fff',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Award size={16} color={st === 'expired' ? '#b91c1c' : st === 'expiring' ? '#b45309' : '#15803d'} />
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>{crs.name}</div>
                          <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                            Issued: {crs.issuedDate || '—'} · Expires: {crs.expiryDate || '—'}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`badge ${
                          st === 'expired' ? 'badge-red' : st === 'expiring' ? 'badge-amber' : 'badge-green'
                        }`}
                      >
                        {st === 'expired' ? (
                          <>
                            <ShieldAlert size={11} /> Expired
                          </>
                        ) : st === 'expiring' ? (
                          'Expiring Soon'
                        ) : (
                          'Valid'
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
            <Printer size={14} /> Print Profile
          </button>
          {can('archiveVolunteer') && !volunteer.archived && onArchive && (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => {
                onArchive(volunteer);
                onClose();
              }}
            >
              Archive
            </button>
          )}
          {can('editVolunteer') && onEdit && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onClose();
                onEdit(volunteer);
              }}
            >
              Edit Volunteer
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
