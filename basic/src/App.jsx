import { SettingsProvider, useSettings } from './context/SettingsContext.jsx';
import { TripProvider } from './context/TripContext.jsx';
import { MapControlProvider } from './context/MapContext.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import SettingsModal from './components/settings/SettingsModal.jsx';

/**
 * The settings modal is rendered over the app rather than instead of it: with no
 * keys the map can't load, but the itinerary sidebar still works, so the modal is
 * only forced (non-dismissible) on the very first visit.
 */
function AppShell() {
  const { hasKeys, isSettingsOpen } = useSettings();
  const showSettings = isSettingsOpen || !hasKeys;

  return (
    <>
      <AppLayout />
      {showSettings && <SettingsModal dismissible={hasKeys} />}
    </>
  );
}

export default function App() {
  return (
    <SettingsProvider>
      <TripProvider>
        <MapControlProvider>
          <AppShell />
        </MapControlProvider>
      </TripProvider>
    </SettingsProvider>
  );
}
