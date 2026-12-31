import React, { useState } from 'react';
import { Turbine } from '../../types/Turbine';
import { Mast } from '../../types/WindRose';
import { calculateWithoutWake } from '../../utils/CalculateWithoutWake';
import { calculateWithWake } from '../../utils/CalculateWithWake'; // 👈 wichtig
import '../styles/CalculatePower.css';
import { AreaFeature } from '../../types/GroundArea';
import PopupMessage from '../parts/PopupMessage';

interface CalculatePowerProps {
  turbines: Turbine[];
  setTurbines: React.Dispatch<React.SetStateAction<Turbine[]>>;
  masts: Mast[];
  groundAreas: AreaFeature[];
}

const CalculatePower: React.FC<CalculatePowerProps> = ({
  turbines,
  setTurbines,
  masts,
  groundAreas
}) => {
  const [messageVisible, setMessageVisible] = useState<boolean>(false);
  const [message, setMessage] = useState<string>('');

  const [energyWinRaw, setEnergyWinRaw] = useState(0);
  const [energyWinWake, setEnergyWinWake] = useState(0);
  const [maxWakeDistance, setMaxWakeDistance] = useState<number>(50);
  const [timeInHr, setTimeInHr] = useState<number>(1);

  const checkForTurbines = () => {
    if (turbines.length <= 0) {
      setMessage('Keine Turbinen vorhanden');
      setMessageVisible(true);
      return false;
    }
    return true;
  }
  const checkForMasts = () => {
    if (masts.length <= 0) {
      setMessage('Keine Masten vorhanden');
      setMessageVisible(true);
      return false;
    }
    return true;
  }
  const checkForGroundAreas = () => {
    if (turbines.filter(t => t.groundAreaID === undefined).length > 0)
    {
      setMessage('Manche Turbinen haben keine GroundArea');
      setMessageVisible(true);
      return false;
    }

    return true;
  }

  const handleCalculation = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!checkForTurbines()) return;
    if (!checkForMasts()) return;
    if (!checkForGroundAreas()) return;

    const withoutWake = calculateWithoutWake({ turbines, groundAreas, masts });
    const withWake = calculateWithWake({
      masts,
      turbines,
      groundAreas,
      maxWakeDistance,
    });

    setEnergyWinRaw(withoutWake.totalPower);
    setEnergyWinWake(withWake.totalPower);

    const wakeResults = new Map(withWake.turbines.map((turbine) => [turbine.id, turbine]));
    setTurbines(
      withoutWake.turbines.map((turbine) => ({
        ...turbine,
        powerWithoutWake: turbine.powerWithoutWake ?? 0,
        powerWithWake: wakeResults.get(turbine.id)?.powerWithWake ?? 0,
      }))
    );
  }

  return (
    <div className="calc-container">

      {/* Berechnung mit Wake */}
      <div className="wake-section">
        <h3>Berechnung mit Wake-Effekten</h3>
        <form onSubmit={handleCalculation} className="parameter-form">
          <div className="form-group">
            <label>
              MaxWakeDistance als Vielfaches des Rotorradius
              <input
                type="number"
                min="0"
                step="0.5"
                value={maxWakeDistance}
                onChange={(e) => setMaxWakeDistance(e.target.valueAsNumber)}
                required
              />
            </label>
            <label>
              Zeitraum der Energiegewinnung
              <input
                type="number"
                min="0"
                step="0.5"
                value={timeInHr}
                onChange={(e) => setTimeInHr(e.target.valueAsNumber)}
                required
              />
            </label>
          </div>
          <button type="submit" className="calculate-btn" style={{position: 'relative'}}>
            Energiegewinn berechnen <PopupMessage message={message} visible={messageVisible} setVisible={setMessageVisible} />
          </button>
        </form>
      </div>

      {/* Ergebnisanzeige */}
      <div className="results-container">
        <div className="result-card total-energy">
          Gesamtenergiegewinn: <br />
          Ohne Wake: {(Math.round(energyWinRaw * 100) / 100).toFixed(2)} kW<br />
          Mit Wake: {(Math.round(energyWinWake * 100) / 100).toFixed(2)} kW<br />
          Im Zeitraum von {timeInHr} Std.: {(energyWinWake * timeInHr).toFixed(2)} kWh<br />
          <span style={{ color: 'red' }}>Verlust von {(Math.round((1 - energyWinWake / energyWinRaw) * 100)).toFixed(2)} %</span>
        </div>

        <div className="result-wrapper">
          {turbines.map((turbine) => (
            <div className="result-card" key={turbine.id}>
              <span className={turbine.available ? "result-name" : "result-name unavailable"}>{turbine.name}</span>
              {'powerWithoutWake' in turbine && turbine.powerWithoutWake !== undefined && (
                <span className={turbine.available ? "result-power" : "result-power unavailable"}>
                  {turbine.powerWithoutWake.toFixed(2)} kW (ohne Wake)
                </span>
              )}
              {'powerWithWake' in turbine && turbine.powerWithWake !== undefined && (
                <span className={turbine.available ? "result-power" : "result-power unavailable"} style={{ marginLeft: '1rem' }}>
                  {turbine.powerWithWake.toFixed(2)} kW (mit Wake)
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>

  );
};

export default CalculatePower;

