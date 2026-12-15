import React, { useState, Suspense, lazy } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import LoginPage from './pages/LoginPage';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import MapDashboardPage from './pages/MapDashboardPage';
import VolunteerDetailModal from './components/VolunteerDetailModal';

const VolunteersPage = lazy(() => import('./pages/VolunteersPage'));
const RegisterVolunteerPage = lazy(() => import('./pages/RegisterVolunteerPage'));
const ReportsPage = lazy(() => import('./pages/ReportsPage'));
const LocationsPage = lazy(() => import('./pages/LocationsPage'));
const CategoriesCoursesPage = lazy(() => import('./pages/CategoriesCoursesPage'));
const SchoolsPage = lazy(() => import('./pages/SchoolsPage'));
const ArchivedVolunteersPage = lazy(() => import('./pages/ArchivedVolunteersPage'));
const ExcelImportPage = lazy(() => import('./pages/ExcelImportPage'));
const UsersPage = lazy(() => import('./pages/UsersPage'));
const ActivityLogPage = lazy(() => import('./pages/ActivityLogPage'));
const BackupsPage = lazy(() => import('./pages/BackupsPage'));
const SettingsPermissionsPage = lazy(() => import('./pages/SettingsPermissionsPage'));

function PageLoader() {
  return (
    <div className="card card-pad" style={{ color: 'var(--text-muted)', fontSize: 13 }}>
      Loading module...
    </div>
  );
}

function Shell() {
  const { currentUser, geoIndex, archiveVolunteer } = useApp();
  const [activePage, setActivePage] = useState('map');
  const [selectedMuniPsgc, setSelectedMuniPsgc] = useState('806407000'); // Default Maasin City
  const [volFilterState, setVolFilterState] = useState({ preset: null, key: 0 });
  const [editingVolunteer, setEditingVolunteer] = useState(null);
  const [quickInspectVol, setQuickInspectVol] = useState(null);

  if (!currentUser) {
    return <LoginPage />;
  }

  const selectedMuniObj = geoIndex.municipalities.find((m) => m.psgc === selectedMuniPsgc);

  const handleNavigate = (pageId) => {
    if (pageId === 'register') setEditingVolunteer(null);
    if (pageId === 'volunteers') setVolFilterState((prev) => ({ preset: null, key: prev.key + 1 }));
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
                setVolFilterState((prev) => ({ preset, key: prev.key + 1 }));
                setActivePage('volunteers');
              }}
              onEditVolunteer={handleEditVolunteer}
            />
          )}
          <Suspense fallback={<PageLoader />}>
            {activePage === 'volunteers' && (
              <VolunteersPage
                key={volFilterState.key}
                initialFilter={volFilterState.preset}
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
          </Suspense>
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
