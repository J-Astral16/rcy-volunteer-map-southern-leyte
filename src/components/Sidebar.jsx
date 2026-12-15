import React from 'react';
import {
  Map,
  Users,
  UserPlus,
  FileBarChart2,
  MapPin,
  Tags,
  GraduationCap,
  Archive,
  FileSpreadsheet,
  UserCog,
  History,
  DatabaseBackup,
  Settings,
  LogOut,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Sidebar({ activePage, onNavigate }) {
  const { db, activeVolunteers, archivedVolunteers, can, logout } = useApp();
  const { settings } = db;

  const monitoringItems = [
    { id: 'map', label: 'Map & Dashboard', icon: Map, show: can('viewMap') },
    { id: 'volunteers', label: 'Volunteers', icon: Users, badge: activeVolunteers.length, show: true },
    { id: 'register', label: 'Register Volunteer', icon: UserPlus, show: can('registerVolunteer') },
    { id: 'reports', label: 'Reports', icon: FileBarChart2, show: can('exportReports') },
  ];

  const adminItems = [
    { id: 'locations', label: 'Locations', icon: MapPin, show: true },
    { id: 'categories', label: 'Categories & Courses', icon: Tags, show: true },
    { id: 'schools', label: 'Schools', icon: GraduationCap, badge: db.schools.length, show: true },
    { id: 'archived', label: 'Archived Volunteers', icon: Archive, badge: archivedVolunteers.length, show: can('archiveVolunteer') },
    { id: 'import', label: 'Excel Import', icon: FileSpreadsheet, show: can('excelImport') },
    { id: 'users', label: 'Users', icon: UserCog, show: can('manageUsers') },
    { id: 'logs', label: 'Activity Log', icon: History, show: can('viewAuditLog') },
    { id: 'backups', label: 'Backups', icon: DatabaseBackup, show: can('manageBackups') },
    { id: 'settings', label: 'Settings & Permissions', icon: Settings, show: can('manageUsers') },
  ];

  const renderItem = (item) => {
    if (!item.show) return null;
    const Icon = item.icon;
    const active = activePage === item.id;
    return (
      <button
        key={item.id}
        type="button"
        className={`nav-item ${active ? 'active' : ''}`}
        onClick={() => onNavigate(item.id)}
      >
        <span className="nav-item-left">
          <Icon size={16} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {item.label}
          </span>
        </span>
        {item.badge !== undefined && <span className="nav-badge">{item.badge}</span>}
      </button>
    );
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-logo">
          {settings.logoDataUrl ? (
            <img src={settings.logoDataUrl} alt="Chapter Logo" />
          ) : (
            <span style={{ fontSize: 22, fontWeight: 900, lineHeight: 1 }}>+</span>
          )}
        </div>
        <div style={{ minWidth: 0 }}>
          <div className="brand-title">{settings.chapterTitle}</div>
          <div className="brand-subtitle">{settings.chapterSubtitle}</div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Monitoring</div>
        {monitoringItems.map(renderItem)}

        <div className="nav-section-label" style={{ marginTop: 10 }}>
          Administration
        </div>
        {adminItems.map(renderItem)}
      </nav>

      <div className="sidebar-footer">
        <button type="button" className="nav-item" onClick={logout} style={{ color: '#b91c1c' }}>
          <span className="nav-item-left">
            <LogOut size={16} />
            <span>Sign out</span>
          </span>
        </button>
        <div className="sidebar-version">v2.0 · {settings.boundaryNote}</div>
      </div>
    </aside>
  );
}
