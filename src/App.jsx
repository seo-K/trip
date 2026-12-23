import { SettingsProvider, useSettings } from './context/SettingsContext.jsx';
import { TripProvider } from './context/TripContext.jsx';
import { MapControlProvider } from './context/MapContext.jsx';
import { PlannerProvider } from './context/PlannerContext.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import SettingsModal from './components/settings/SettingsModal.jsx';

function AppShell() {
  const { isSettingsOpen } = useSettings();
  return (
    <>
      <AppLayout />
      {isSettingsOpen && <SettingsModal />}
    </>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <TripProvider>
        <MapControlProvider>
          <PlannerProvider>
            <AppShell />
          </PlannerProvider>
        </MapControlProvider>
      </TripProvider>
    </SettingsProvider>
  );
}
