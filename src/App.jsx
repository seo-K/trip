import { SettingsProvider } from './context/SettingsContext.jsx';
import { TripProvider } from './context/TripContext.jsx';
import { MapControlProvider } from './context/MapContext.jsx';
import { PlannerProvider } from './context/PlannerContext.jsx';
import AppLayout from './components/layout/AppLayout.jsx';

export default function App() {
  return (
    <SettingsProvider>
      <TripProvider>
        <MapControlProvider>
          <PlannerProvider>
            <AppLayout />
          </PlannerProvider>
        </MapControlProvider>
      </TripProvider>
    </SettingsProvider>
  );
}
