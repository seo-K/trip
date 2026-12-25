import { SettingsProvider } from './context/SettingsContext.jsx';
import { TripProvider } from './context/TripContext.jsx';
import { MapControlProvider } from './context/MapContext.jsx';
import { PlannerProvider } from './context/PlannerContext.jsx';
import AppLayout from './components/layout/AppLayout.jsx';
import ErrorBoundary from './components/ui/ErrorBoundary.jsx';
import ErrorScreen from './components/ui/ErrorScreen.jsx';

export default function App() {
  return (
    <ErrorBoundary fallback={<ErrorScreen />}>
      <SettingsProvider>
        <TripProvider>
          <MapControlProvider>
            <PlannerProvider>
              <AppLayout />
            </PlannerProvider>
          </MapControlProvider>
        </TripProvider>
      </SettingsProvider>
    </ErrorBoundary>
  );
}
