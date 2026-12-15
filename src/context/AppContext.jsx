import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import geoIndex from '../data/geoIndex.json';
import { buildSeedDatabase, DIVISIONS } from '../data/seedData';
import { formatTimestampNow, getInitials } from '../utils/helpers';

const STORAGE_KEY = 'prc_sl_rcy_map_v1';
const SESSION_KEY = 'prc_sl_rcy_session_v1';

const AppContext = createContext(null);

function loadDatabase() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.volunteers) && Array.isArray(parsed.schools)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to seed
  }
  return buildSeedDatabase();
}

export function AppProvider({ children }) {
  const [db, setDb] = useState(() => loadDatabase());
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [barangayGeoOverrides, setBarangayGeoOverrides] = useState({});

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (e) {
      console.error('Failed saving DB to localStorage:', e);
    }
  }, [db]);

  useEffect(() => {
    try {
      if (currentUser) localStorage.setItem(SESSION_KEY, JSON.stringify(currentUser));
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore storage failure
    }
  }, [currentUser]);

  const appendLog = useCallback((prevDb, action, target, details, actorOverride) => {
    const actor = actorOverride || currentUser;
    const entry = {
      id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: formatTimestampNow(),
      user: actor ? actor.name : 'System',
      role: actor ? actor.role : 'System',
      action,
      target,
      details,
    };
    return [entry, ...(prevDb.activityLogs || [])].slice(0, 300);
  }, [currentUser]);

  const login = (email, password) => {
    const user = db.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!user) return { ok: false, error: 'Invalid email or password.' };
    if (user.status !== 'Active') return { ok: false, error: 'This account is inactive. Contact Super Admin.' };
    const updatedUser = { ...user, lastLogin: formatTimestampNow() };
    setCurrentUser(updatedUser);
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === user.id ? updatedUser : u)),
      activityLogs: appendLog(prev, 'Signed in', `${user.role} Session`, `${user.name} logged into the console`, updatedUser),
    }));
    return { ok: true, user: updatedUser };
  };

  const logout = () => {
    if (currentUser) {
      setDb((prev) => ({
        ...prev,
        activityLogs: appendLog(prev, 'Signed out', 'Session Ended', `${currentUser.name} signed out`),
      }));
    }
    setCurrentUser(null);
  };

  const can = useCallback(
    (permKey) => {
      if (!currentUser) return false;
      const rolePerms = db.permissions?.[currentUser.role];
      return Boolean(rolePerms?.[permKey]);
    },
    [currentUser, db.permissions]
  );

  // Volunteer operations
  const addVolunteer = (data) => {
    const nextNum = db.volunteers.length + 1;
    const newVol = {
      ...data,
      id: `vol-${Date.now()}`,
      prcId: data.prcId || `PRC-SL-2026-${String(nextNum).padStart(4, '0')}`,
      archived: false,
      archivedAt: null,
      archivedReason: '',
    };
    setDb((prev) => ({
      ...prev,
      volunteers: [newVol, ...prev.volunteers],
      activityLogs: appendLog(prev, 'Registered Volunteer', newVol.fullName, `${newVol.muniName} • ${newVol.barangayName} (${newVol.basis})`),
    }));
    return newVol;
  };

  const updateVolunteer = (id, patch) => {
    setDb((prev) => {
      const existing = prev.volunteers.find((v) => v.id === id);
      return {
        ...prev,
        volunteers: prev.volunteers.map((v) => (v.id === id ? { ...v, ...patch } : v)),
        activityLogs: appendLog(prev, 'Updated Volunteer', existing?.fullName || id, 'Modified volunteer profile or assignments'),
      };
    });
  };

  const archiveVolunteer = (id, reason = 'Inactive / Moved') => {
    setDb((prev) => {
      const existing = prev.volunteers.find((v) => v.id === id);
      return {
        ...prev,
        volunteers: prev.volunteers.map((v) =>
          v.id === id ? { ...v, archived: true, archivedAt: formatTimestampNow(), archivedReason: reason } : v
        ),
        activityLogs: appendLog(prev, 'Archived Volunteer', existing?.fullName || id, `Reason: ${reason}`),
      };
    });
  };

  const restoreVolunteer = (id) => {
    setDb((prev) => {
      const existing = prev.volunteers.find((v) => v.id === id);
      return {
        ...prev,
        volunteers: prev.volunteers.map((v) =>
          v.id === id ? { ...v, archived: false, archivedAt: null, archivedReason: '' } : v
        ),
        activityLogs: appendLog(prev, 'Restored Volunteer', existing?.fullName || id, 'Restored from archive'),
      };
    });
  };

  const deleteVolunteerPermanent = (id) => {
    setDb((prev) => {
      const existing = prev.volunteers.find((v) => v.id === id);
      return {
        ...prev,
        volunteers: prev.volunteers.filter((v) => v.id !== id),
        activityLogs: appendLog(prev, 'Deleted Volunteer', existing?.fullName || id, 'Permanently removed from records'),
      };
    });
  };

  const bulkImportVolunteers = (rows) => {
    setDb((prev) => ({
      ...prev,
      volunteers: [...rows, ...prev.volunteers],
      activityLogs: appendLog(prev, 'Excel Import (Volunteers)', `${rows.length} records`, 'Imported volunteer roster via Excel/CSV'),
    }));
  };

  // School operations
  const addSchool = (school) => {
    const newSch = {
      ...school,
      id: `sch-${Date.now()}`,
    };
    setDb((prev) => ({
      ...prev,
      schools: [newSch, ...prev.schools],
      activityLogs: appendLog(prev, 'Added School', newSch.name, `${newSch.divisionName} • ${newSch.schoolDistrict}`),
    }));
    return newSch;
  };

  const updateSchool = (id, patch) => {
    setDb((prev) => {
      const existing = prev.schools.find((s) => s.id === id);
      return {
        ...prev,
        schools: prev.schools.map((s) => (s.id === id ? { ...s, ...patch } : s)),
        activityLogs: appendLog(prev, 'Updated School', existing?.name || id, `Council Status: ${patch.rcyCouncilStatus || existing?.rcyCouncilStatus}`),
      };
    });
  };

  const deleteSchool = (id) => {
    setDb((prev) => {
      const existing = prev.schools.find((s) => s.id === id);
      return {
        ...prev,
        schools: prev.schools.filter((s) => s.id !== id),
        activityLogs: appendLog(prev, 'Deleted School', existing?.name || id, 'Removed school from directory'),
      };
    });
  };

  const bulkImportSchools = (rows, replaceExisting = false) => {
    setDb((prev) => ({
      ...prev,
      schools: replaceExisting ? rows : [...rows, ...prev.schools],
      activityLogs: appendLog(
        prev,
        'Excel Import (Schools)',
        `${rows.length} schools`,
        replaceExisting ? 'Replaced master school directory via Excel/CSV' : 'Appended schools via Excel/CSV'
      ),
    }));
  };

  // Categories & Courses & School Districts
  const addCategory = (cat) => {
    const item = { ...cat, id: `cat-${Date.now()}` };
    setDb((prev) => ({
      ...prev,
      categories: [...prev.categories, item],
      activityLogs: appendLog(prev, 'Added Category', item.name, 'Created new volunteer category'),
    }));
  };

  const addCourse = (crs) => {
    const item = { ...crs, id: `crs-${Date.now()}` };
    setDb((prev) => ({
      ...prev,
      courses: [...prev.courses, item],
      activityLogs: appendLog(prev, 'Added Course', item.name, `Validity: ${item.validityMonths} months`),
    }));
  };

  const addSchoolDistrict = (sd) => {
    const item = { ...sd, id: `sd-${Date.now()}` };
    setDb((prev) => ({
      ...prev,
      schoolDistricts: [...prev.schoolDistricts, item],
      activityLogs: appendLog(prev, 'Added School District', item.name, 'Added district to location hierarchy'),
    }));
  };

  // Users & Permissions & Settings
  const addUser = (u) => {
    const newUser = {
      ...u,
      id: `usr-${Date.now()}`,
      initials: getInitials(u.name),
      lastLogin: 'Never',
    };
    setDb((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      activityLogs: appendLog(prev, 'Created User', newUser.name, `Role: ${newUser.role}`),
    }));
  };

  const updateUser = (id, patch) => {
    setDb((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === id ? { ...u, ...patch, initials: getInitials(patch.name || u.name) } : u
      ),
      activityLogs: appendLog(prev, 'Updated User', patch.name || id, `Updated user account / role`),
    }));
    if (currentUser?.id === id) {
      setCurrentUser((prev) => ({ ...prev, ...patch, initials: getInitials(patch.name || prev.name) }));
    }
  };

  const updatePermissions = (role, key, value) => {
    setDb((prev) => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [role]: { ...prev.permissions[role], [key]: value },
      },
      activityLogs: appendLog(prev, 'Updated Permissions', role, `Set ${key} = ${value}`),
    }));
  };

  const updateSettings = (patch) => {
    setDb((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
      activityLogs: appendLog(prev, 'Updated Settings', 'Chapter Configuration', 'Modified chapter settings / branding'),
    }));
  };

  const restoreBackupJson = (parsedBackup) => {
    if (!parsedBackup || !Array.isArray(parsedBackup.volunteers) || !Array.isArray(parsedBackup.schools)) {
      return { ok: false, error: 'Invalid backup file structure.' };
    }
    setDb({
      ...parsedBackup,
      activityLogs: appendLog(parsedBackup, 'Restored Backup', 'Full System Snapshot', 'Restored system database from JSON backup'),
    });
    return { ok: true };
  };

  const resetToDemoData = () => {
    const fresh = buildSeedDatabase();
    setDb({
      ...fresh,
      activityLogs: appendLog(fresh, 'Reset Demo Data', 'Seed Database', 'Restored initial Southern Leyte 423-school starter dataset'),
    });
  };

  const activeVolunteers = db.volunteers.filter((v) => !v.archived);
  const archivedVolunteers = db.volunteers.filter((v) => v.archived);

  return (
    <AppContext.Provider
      value={{
        db,
        geoIndex,
        divisions: DIVISIONS,
        currentUser,
        activeVolunteers,
        archivedVolunteers,
        barangayGeoOverrides,
        setBarangayGeoOverrides,
        login,
        logout,
        can,
        addVolunteer,
        updateVolunteer,
        archiveVolunteer,
        restoreVolunteer,
        deleteVolunteerPermanent,
        bulkImportVolunteers,
        addSchool,
        updateSchool,
        deleteSchool,
        bulkImportSchools,
        addCategory,
        addCourse,
        addSchoolDistrict,
        addUser,
        updateUser,
        updatePermissions,
        updateSettings,
        restoreBackupJson,
        resetToDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
