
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
    azOffset, elOffset, rOffset,
    constrainToFeasible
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
    }),
    'Constraints': folder({
      constrainToFeasible: true
    })
  });

  // Ensure min is always <= max seamlessly, though Leva doesn't auto-constrain ranges we use Math.min/max later or pass as-is
  const validAzMin = Math.min(azimuthMin, azimuthMax);
  const validAzMax = Math.max(azimuthMin, azimuthMax);
  const validElMin = Math.min(elevationMin, elevationMax);
  const validElMax = Math.max(elevationMin, elevationMax);
  const validRMin = Math.min(rangeMin, rangeMax);
  const validRMax = Math.max(rangeMin, rangeMax);

  let finalAzMin = validAzMin + azOffset;
  let finalAzMax = validAzMax + azOffset;
  let finalElMin = validElMin + elOffset;
  let finalElMax = validElMax + elOffset;
  let finalRMin = validRMin + rOffset;
  let finalRMax = validRMax + rOffset;

  if (constrainToFeasible) {
    // Clamp to feasible polar space
    finalAzMin = Math.max(-180, Math.min(180, finalAzMin));
    finalAzMax = Math.max(-180, Math.min(180, finalAzMax));
    finalElMin = Math.max(-90, Math.min(90, finalElMin));
    finalElMax = Math.max(-90, Math.min(90, finalElMax));
    finalRMin = Math.max(0, Math.min(1, finalRMin));
    finalRMax = Math.max(0, Math.min(1, finalRMax));
  }

  // Ensure that max >= min always (if the entire block is outside the domain, it collapses to 0-width geometry)
  finalAzMax = Math.max(finalAzMin, finalAzMax);
  finalElMax = Math.max(finalElMin, finalElMax);
  finalRMax = Math.max(finalRMin, finalRMax);

  const bounds = {
    azMin: finalAzMin, azMax: finalAzMax,
    elMin: finalElMin, elMax: finalElMax,
    rMin: finalRMin, rMax: finalRMax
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
