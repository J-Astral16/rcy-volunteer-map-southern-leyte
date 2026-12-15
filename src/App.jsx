import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import LoginPage from './pages/LoginPage';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import MapDashboardPage from './pages/MapDashboardPage';
import VolunteersPage from './pages/VolunteersPage';
import RegisterVolunteerPage from './pages/RegisterVolunteerPage';
import ReportsPage from './pages/ReportsPage';
import LocationsPage from './pages/LocationsPage';
import CategoriesCoursesPage from './pages/CategoriesCoursesPage';
import SchoolsPage from './pages/SchoolsPage';
import ArchivedVolunteersPage from './pages/ArchivedVolunteersPage';
import ExcelImportPage from './pages/ExcelImportPage';
import UsersPage from './pages/UsersPage';
import ActivityLogPage from './pages/ActivityLogPage';
import BackupsPage from './pages/BackupsPage';
import SettingsPermissionsPage from './pages/SettingsPermissionsPage';
import VolunteerDetailModal from './components/VolunteerDetailModal';

function Shell() {
  const { currentUser, geoIndex, archiveVolunteer } = useApp();
  const [activePage, setActivePage] = useState('map');
  const [selectedMuniPsgc, setSelectedMuniPsgc] = useState('806407000'); // Default Maasin City
  const [volFilterPreset, setVolFilterPreset] = useState(null);
  const [editingVolunteer, setEditingVolunteer] = useState(null);
  const [quickInspectVol, setQuickInspectVol] = useState(null);

  if (!currentUser) {
    return <LoginPage />;
  }

  const selectedMuniObj = geoIndex.municipalities.find((m) => m.psgc === selectedMuniPsgc);

  const handleNavigate = (pageId) => {
    if (pageId === 'register') setEditingVolunteer(null);
    setActivePage(pageId);
  };

  const handleEditVolunteer = (vol) => {
    setEditingVolunteer(vol);
    setActivePage('register');
  };

  const handleSearchSelect = (item) => {
    if (item.type === 'volunteer') {
      setQuickInspectVol(item.data);
    } else if (item.type === 'muni') {
      setSelectedMuniPsgc(item.data.psgc);
      setActivePage('map');
    } else if (item.type === 'school') {
      setSelectedMuniPsgc(item.data.muniPsgc);
      setActivePage('map');
    }
  };

  return (
    <div className="app-shell">
      <Sidebar activePage={activePage} onNavigate={handleNavigate} />

      <div className="main-column">
        <Topbar
          activePage={activePage}
          selectedMuniName={selectedMuniObj?.name}
          onClearMuni={() => setSelectedMuniPsgc(null)}
          onNavigate={handleNavigate}
          onSelectSearchResult={handleSearchSelect}
        />

        <main className="page-scroll">
          {activePage === 'map' && (
            <MapDashboardPage
              selectedMuniPsgc={selectedMuniPsgc}
              onSelectMuniPsgc={setSelectedMuniPsgc}
              onOpenVolunteersFiltered={(preset) => {
                setVolFilterPreset(preset);
                setActivePage('volunteers');
              }}
              onEditVolunteer={handleEditVolunteer}
            />
          )}
          {activePage === 'volunteers' && (
            <VolunteersPage
              initialFilter={volFilterPreset}
              onClearInitialFilter={() => setVolFilterPreset(null)}
              onNavigateRegister={() => handleNavigate('register')}
              onEditVolunteer={handleEditVolunteer}
            />
          )}
          {activePage === 'register' && (
            <RegisterVolunteerPage
              editingVolunteer={editingVolunteer}
              onDone={() => {
                setEditingVolunteer(null);
                setActivePage('volunteers');
              }}
            />
          )}
          {activePage === 'reports' && <ReportsPage />}
          {activePage === 'locations' && <LocationsPage />}
          {activePage === 'categories' && <CategoriesCoursesPage />}
          {activePage === 'schools' && <SchoolsPage onNavigateImport={() => setActivePage('import')} />}
          {activePage === 'archived' && <ArchivedVolunteersPage />}
          {activePage === 'import' && <ExcelImportPage />}
          {activePage === 'users' && <UsersPage />}
          {activePage === 'logs' && <ActivityLogPage />}
          {activePage === 'backups' && <BackupsPage />}
          {activePage === 'settings' && <SettingsPermissionsPage />}
        </main>
      </div>

      <VolunteerDetailModal
        volunteer={quickInspectVol}
        onClose={() => setQuickInspectVol(null)}
        onEdit={handleEditVolunteer}
        onArchive={(v) => archiveVolunteer(v.id, 'Archived from Global Search')}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
