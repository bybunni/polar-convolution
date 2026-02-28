
import { useControls, folder } from 'leva';
import './App.css';
import CartesianView from './components/CartesianView';
import SphericalView from './components/SphericalView';

function App() {
  // Setup Leva UI controls
  const {
    azimuthMin, azimuthMax,
    elevationMin, elevationMax,
    rangeMin, rangeMax,
    azOffset, elOffset, rOffset
  } = useControls({
    'Azimuth (deg)': folder({
      azimuthMin: { value: -45, min: -180, max: 180, step: 1 },
      azimuthMax: { value: 45, min: -180, max: 180, step: 1 },
    }),
    'Elevation (deg)': folder({
      elevationMin: { value: -30, min: -90, max: 90, step: 1 },
      elevationMax: { value: 30, min: -90, max: 90, step: 1 },
    }),
    'Range (units)': folder({
      rangeMin: { value: 0.2, min: 0, max: 1, step: 0.01 },
      rangeMax: { value: 1.0, min: 0, max: 1, step: 0.01 },
    }),
    'Sliding Offsets': folder({
      azOffset: { value: 0, min: -180, max: 180, step: 1 },
      elOffset: { value: 0, min: -90, max: 90, step: 1 },
      rOffset: { value: 0, min: -1, max: 1, step: 0.01 },
    })
  });

  // Ensure min is always <= max seamlessly, though Leva doesn't auto-constrain ranges we use Math.min/max later or pass as-is
  const validAzMin = Math.min(azimuthMin, azimuthMax);
  const validAzMax = Math.max(azimuthMin, azimuthMax);
  const validElMin = Math.min(elevationMin, elevationMax);
  const validElMax = Math.max(elevationMin, elevationMax);
  const validRMin = Math.min(rangeMin, rangeMax);
  const validRMax = Math.max(rangeMin, rangeMax);

  const bounds = {
    azMin: validAzMin, azMax: validAzMax,
    elMin: validElMin, elMax: validElMax,
    rMin: validRMin, rMax: validRMax,
    azOffset, elOffset, rOffset
  };

  return (
    <div className="app-container">
      <div className="views-container">
        
        <div className="view-pane">
          <div className="pane-title">Cartesian View (X=Az, Y=El, Z=Range)</div>
          <CartesianView bounds={bounds} />
        </div>

        <div className="view-pane">
          <div className="pane-title">Spherical View (Physical Domain)</div>
          <SphericalView bounds={bounds} />
        </div>

      </div>
    </div>
  );
}

export default App;
