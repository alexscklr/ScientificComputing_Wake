import React, { useRef, useState } from 'react';
import '../styles/WindRoseComp.css';
import { SpeedUnits, NullWindrose, Windrose } from '../../types/WindRose';
import { parseCsvToWindrose, convertToWindrose2 } from '../../utils/UploadWindroseCSV';
import { convertSpeedUnits } from '../../utils/CalculationFunctions';
import ReactECharts from 'echarts-for-react';

interface WindroseInputProps {
  windrose?: Windrose;
  setWindrose: (wr: Windrose) => void;
}

const WindRoseInput: React.FC<WindroseInputProps> = ({ windrose, setWindrose }) => {
  const [fileName, setFileName] = useState<string>('');
  const [station, setStation] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [dataCount, setDataCount] = useState(0);
  const [dataErrors, setDataErrors] = useState(0);
  const dataCountRef = useRef<number>(0);
  const dataErrorsRef = useRef<number>(0);
  const frequencySum = useRef<number>(0);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (file) {
      const reader = new FileReader();

      reader.onload = (e: ProgressEvent<FileReader>) => {
        const csvString = e.target?.result as string;

        if (csvString) {
          const parsedData = parseCsvToWindrose(csvString);
          setWindrose({
            ...parsedData,
            name: file.name,
            speedUnit: parsedData.speedUnit ?? SpeedUnits.knt, // Default-Einheit setzen
          });
          setFileName(file.name);
        } else {
          console.error('Fehler beim Laden der Datei.');
        }
      };

      reader.readAsText(file);
    }
  };

  const handleApiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const start = new Date(startDate);
    const end = new Date(endDate);

    const params = new URLSearchParams({
      station,
      format: 'onlycomma',
      tz: 'UTC',
      year1: start.getFullYear().toString(),
      month1: (start.getMonth() + 1).toString(),
      day1: start.getDate().toString(),
      year2: end.getFullYear().toString(),
      month2: (end.getMonth() + 1).toString(),
      day2: end.getDate().toString(),
    });

    params.append('data', 'drct');
    params.append('data', 'sped');

    try {
      dataCountRef.current = 0;
      dataErrorsRef.current = 0;
      frequencySum.current = 0;
      const response = await fetch(
        `https://mesonet.agron.iastate.edu/cgi-bin/request/asos.py?${params.toString()}`
      );
      const text = await response.text();
      const windrose = convertToWindrose2(text, dataCountRef, dataErrorsRef, frequencySum);
      setDataCount(dataCountRef.current);
      setDataErrors(dataErrorsRef.current);

      windrose.name = `API_${station}_${startDate}_bis_${endDate}`;

      setWindrose(windrose);
      setFileName(windrose.name);
    } catch (err) {
      console.error('API-Fehler:', err);
      alert('Fehler beim Abrufen der Winddaten.');
    }
  };

  const changeSpeedUnit = (newUnit: string) => {
    if (!windrose || windrose.speedUnit === newUnit) return;

    const newSpeedBins: [number, number][] = windrose.speedBins.map(([v1, v2]) => [
      Math.round(convertSpeedUnits(v1, windrose.speedUnit, newUnit as SpeedUnits) * 100) / 100,
      isNaN(v2) ? NaN : Math.round(convertSpeedUnits(v2, windrose.speedUnit, newUnit as SpeedUnits) * 100) / 100,
    ])

    setWindrose({
      ...windrose,
      speedUnit: newUnit as SpeedUnits,
      speedBins: newSpeedBins,
    });
  };

  return (
    <div className="windrose-container">
      <h2>Windrose-Daten</h2>
      <input type="file" accept=".csv" onChange={handleFileUpload} />
      {fileName && <p>Hochgeladene Datei: {fileName}</p>}

      {windrose && (
        <label>
          Einheit:
          <select value={windrose.speedUnit} onChange={(e) => changeSpeedUnit(e.target.value)}>
            {Object.values(SpeedUnits).map((unit) => (
              <option key={unit} value={unit}>
                {unit}
              </option>
            ))}
          </select>
        </label>
      )}

      <h2>
        Winddaten über API (
        <a
          href="https://mesonet.agron.iastate.edu/sites/networks.php?network=DE__ASOS&format=html"
          target="_blank"
          rel="noreferrer"
        >
          Iowa Environmental Mesonet
        </a>
        )
      </h2>
      <form onSubmit={handleApiSubmit} className="windrose-form">
        <div className="form-group">
          <label>
            Station (z.B. EDXW):
            <input type="text" value={station} onChange={(e) => setStation(e.target.value.toUpperCase())} required />
          </label>
        </div>
        <div className="form-group">
          <label>
            Startdatum:
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
          </label>
        </div>
        <div className="form-group">
          <label>
            Enddatum:
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
          </label>
        </div>

        <button type="submit">Daten abrufen</button>
      </form>

      {windrose && windrose !== NullWindrose ? (
        <>
          <h3 id="windrose-title">{windrose.name}</h3>
          <div className="chart-div">
            <ReactECharts option={getWindroseChartOption(windrose)} className="chart-container" />
          </div>
          <p>
            Datenpunkte: {dataCount} | Fehler:{' '}
            {Math.round((dataErrors / dataCount) * 10000) / 100}%
          </p>
        </>
      ) : (
        <p className="no-file-message">Bitte lade eine CSV-Datei hoch.</p>
      )}

    </div>
  );
};

function getWindroseChartOption(windrose: Windrose) {
  // Labels für Richtungsbereiche
  const directions = windrose.data.map(entry => {
    const [start, end] = entry.directionRange;
    return `${start}°–${end}°`;
  });
  const binCount = windrose.speedBins.length;

  const seriesData = [];

  for (let binIdx = 0; binIdx < binCount; binIdx++) {
    const bin = windrose.speedBins[binIdx];
    const binLabel = `${bin[0]}-${bin[1] === Infinity ? '+' : bin[1]} ${windrose.speedUnit}`;

    // Frequenzen je Richtung für das aktuelle Speed-Bin
    const values = windrose.data.map(entry => entry.frequencies[binIdx] ?? 0);

    seriesData.push({
      name: binLabel,
      type: 'bar',
      coordinateSystem: 'polar',  // <--- Wichtig!
      stack: 'wind',
      data: values,
    });
  }

  return {
  legend: {
    bottom: 2,
    type: 'scroll',
    orient: 'horizontal',
    left: 'center',
    itemWidth: 12,
    itemHeight: 8,
  },
  polar: {
    radius: '58%',
    center: ['50%', '43%'],
  },
  angleAxis: {
    type: 'category',
    data: directions,
    startAngle: 90,
  },
  radiusAxis: {
    min: 0,
  },
  series: seriesData,
};
}


export default WindRoseInput;
