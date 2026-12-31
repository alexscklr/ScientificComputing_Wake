import React, { useRef, useState } from 'react';
import TurbineForm from './tabs/TurbineForm';
import Toolbar from './tabs/Toolbar';
import { Turbine, TurbineType } from '../types/Turbine';
import { Modes, PlacementModes, useMode } from '../context/ModeContext';
import './styles/Sidebar.css';
import CalculatePower from './tabs/CalculatePower';
import { Mast, NullWindrose2 } from '../types/WindRose';
import { Point } from 'leaflet';
import TurbineTypesList from './tabs/TurbineTypesList';
import { AreaFeature } from '../types/GroundArea';
import GroundAreas from './tabs/GroundAreas';
import MastForm from './tabs/MastForm';

type SidebarProps = {
  turbines: Turbine[];
  setTurbines: React.Dispatch<React.SetStateAction<Turbine[]>>;
  turbineTypes: TurbineType[];
  setTurbineTypes: React.Dispatch<React.SetStateAction<TurbineType[]>>;
  masts: Mast[];
  setMasts: React.Dispatch<React.SetStateAction<Mast[]>>;
  groundAreas: AreaFeature[];
  setGroundAreas: React.Dispatch<React.SetStateAction<AreaFeature[]>>;
  activeGroundAreas: AreaFeature[];
  mapCenter: Point;
  activeTurbine: Turbine[];
  activeMasts: Mast[];
  onSave: (turbine: Turbine) => void;
  onSaveMast: (mast: Mast) => void;
  onCancel: (id?: string) => void;
  onDelete: (id: string) => void;
  onDeleteMast: (id: string) => void;
};

const icons: Record<string, React.ReactNode> = {
  project: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v16"/></>,
  turbines: <><circle cx="12" cy="12" r="3"/><path d="M12 9V3m0 9 6 3m-6-3L6 15"/></>,
  types: <><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></>,
  areas: <><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z"/><path d="M9 3v15m6-12v15"/></>,
  mast: <><path d="M12 3v18M8 21h8M9 14h6M10 9h4"/></>,
  calculate: <><path d="M4 19V9m5 10V5m5 14v-7m5 7V3"/></>,
};

const NavIcon = ({ name }: { name: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    {icons[name]}
  </svg>
);

const Sidebar: React.FC<SidebarProps> = ({ turbines, setTurbines, turbineTypes, setTurbineTypes, masts, setMasts, groundAreas, setGroundAreas, activeGroundAreas, mapCenter, activeTurbine, activeMasts, onSave, onSaveMast, onCancel, onDelete, onDeleteMast }) => {
  const { mode, setMode, placementMode, setPlacementMode } = useMode();
  const [sidebarWidth, setSidebarWidth] = useState(460);
  const [sidebarHeight, setSidebarHeight] = useState(360);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const isResizing = useRef(false);
  const resizeHandleRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const stopResizing = () => {
    isResizing.current = false;
    document.removeEventListener('mousemove', resizeSidebar);
    document.removeEventListener('mouseup', stopResizing);
    document.removeEventListener('touchmove', resizeSidebarTouch);
    document.removeEventListener('touchend', stopResizing);
    document.removeEventListener('pointermove', resizeSidebarPointer);
    document.removeEventListener('pointerup', stopResizing);
  };

  const resizeSidebar = (e: MouseEvent) => {
    if (!isResizing.current) return;
    if (isMobile) {
      const height = window.innerHeight - e.clientY;
      if (height >= 180 && height <= window.innerHeight * 0.9) setSidebarHeight(height);
    } else {
      const width = window.innerWidth - e.clientX;
      if (width >= 360 && width <= window.innerWidth * 0.72) setSidebarWidth(width);
    }
  };

  const resizeSidebarTouch = (e: TouchEvent) => {
    if (!isResizing.current) return;
    if (e.cancelable) e.preventDefault();
    const touch = e.touches[0];
    if (isMobile) {
      const height = window.innerHeight - touch.clientY;
      if (height >= 180 && height <= window.innerHeight * 0.9) setSidebarHeight(height);
    } else {
      const width = window.innerWidth - touch.clientX;
      if (width >= 360 && width <= window.innerWidth * 0.72) setSidebarWidth(width);
    }
  };

  const startResizing = (e: React.MouseEvent | TouchEvent) => {
    if (e.cancelable) e.preventDefault();
    isResizing.current = true;
    document.addEventListener('mousemove', resizeSidebar);
    document.addEventListener('mouseup', stopResizing);
    document.addEventListener('touchmove', resizeSidebarTouch, { passive: false });
    document.addEventListener('touchend', stopResizing);
  };

  const resizeSidebarPointer = (e: PointerEvent) => {
    if (!isResizing.current) return;
    if (isMobile) {
      const height = window.innerHeight - e.clientY;
      if (height >= 180 && height <= window.innerHeight * 0.9) setSidebarHeight(height);
    } else {
      const width = window.innerWidth - e.clientX;
      if (width >= 320 && width <= window.innerWidth * 0.72) setSidebarWidth(width);
    }
  };

  const startPointerResize = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') e.preventDefault();
    isResizing.current = true;
    document.addEventListener('pointermove', resizeSidebarPointer);
    document.addEventListener('pointerup', stopResizing);
  };

  React.useEffect(() => {
    const handle = resizeHandleRef.current;
    if (!handle) return;
    const touchStart = (e: TouchEvent) => startResizing(e);
    handle.addEventListener('touchstart', touchStart, { passive: false });
    return () => handle.removeEventListener('touchstart', touchStart);
  }, [isMobile]);

  const handleCancel = () => {
    if (activeTurbine.length > 0) onCancel(activeTurbine[0].id);
    else if (activeMasts.length > 0) onCancel(activeMasts[0].id);
    else onCancel();
  };

  const desktopStyle: React.CSSProperties = {
    width: sidebarWidth,
    height: '100%',
    minWidth: 360,
    maxWidth: '72vw',
  };

  const mobileStyle: React.CSSProperties = {
    width: '100vw',
    height: sidebarHeight,
  };

  const navItems = [
    { mode: Modes.Toolbar, icon: 'project', label: 'Projekt' },
    { mode: Modes.TurbineTypes, icon: 'types', label: 'Typen' },
    { mode: Modes.NewTurbine, icon: 'turbines', label: 'Turbinen' },
    { mode: Modes.NewMast, icon: 'mast', label: 'Masten' },
    { mode: Modes.GroundAreas, icon: 'areas', label: 'Flächen' },
    { mode: Modes.Calculate, icon: 'calculate', label: 'Berechnen' },
  ];

  const activeNav = navItems.find((item) =>
    item.mode === Modes.NewTurbine ? mode === Modes.NewTurbine || mode === Modes.EditTurbine :
    item.mode === Modes.NewMast ? mode === Modes.NewMast || mode === Modes.EditMast :
    item.mode === mode
  );

  return (
    <aside className="sidebar-container" style={isMobile ? mobileStyle : desktopStyle}>
      {isMobile && (
        <div className="resize-handle-mobile" ref={resizeHandleRef} onPointerDown={startPointerResize}>
          <span />
        </div>
      )}

      <header className="sidebar-header">
        <div>
          <span className="sidebar-eyebrow">AKTIVER TAB</span>
          <h2>{activeNav?.label || 'Projekt'}</h2>
        </div>
        <div className="sidebar-count">{turbines.length + masts.length}</div>
      </header>

      <div className="placement-bar" aria-label="Platzierungsmodus">
        <button className={placementMode === PlacementModes.Turbine ? 'active' : ''} onClick={() => setPlacementMode(PlacementModes.Turbine)}>
          <NavIcon name="turbines" /> Turbine
        </button>
        <button className={placementMode === PlacementModes.Mast ? 'active' : ''} onClick={() => setPlacementMode(PlacementModes.Mast)}>
          <NavIcon name="mast" /> Mast
        </button>
        <button className={placementMode === PlacementModes.None ? 'active' : ''} onClick={() => setPlacementMode(PlacementModes.None)}>
          × Auswahl
        </button>
      </div>

      <nav className="sidebar-nav" aria-label="Hauptnavigation">
        {navItems.map((item) => {
          const active = item.mode === Modes.NewTurbine
            ? mode === Modes.NewTurbine || mode === Modes.EditTurbine
            : item.mode === Modes.NewMast
              ? mode === Modes.NewMast || mode === Modes.EditMast
              : mode === item.mode;
          return (
            <button key={item.mode} className={active ? 'active' : ''} onClick={() => setMode(item.mode)}>
              <NavIcon name={item.icon} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="tab-container">
        {mode === Modes.Toolbar && (
          <Toolbar turbines={turbines} setTurbines={setTurbines} masts={masts} setMasts={setMasts} groundAreas={groundAreas} setGroundAreas={setGroundAreas} turbineTypes={turbineTypes} setTurbineTypes={setTurbineTypes}/>
        )}
        {mode === Modes.TurbineTypes && <TurbineTypesList turbineTypes={turbineTypes} setTurbineTypes={setTurbineTypes} />}
        {mode === Modes.NewTurbine && (
          <TurbineForm id={activeTurbine[0]?.id} lat={activeTurbine[0]?.lat || mapCenter.x} long={activeTurbine[0]?.long || mapCenter.y} name={`Wind Turbine ${turbines.length + 1}`} type={turbineTypes.find(t => t.name === 'DefaultNull')!} groundAreaID="" available={true} onSave={onSave} onCancel={handleCancel} onDelete={onDelete} turbineTypes={turbineTypes}/>
        )}
        {mode === Modes.EditTurbine && activeTurbine.map((at) => (
          <TurbineForm key={at.id} id={at.id} lat={at.lat} long={at.long} name={at.name} type={at.type} groundAreaID={at.groundAreaID!} available={at.available} onSave={onSave} onCancel={handleCancel} onDelete={onDelete} turbineTypes={turbineTypes}/>
        ))}
        {mode === Modes.GroundAreas && (
          <GroundAreas groundAreas={groundAreas} activeGroundAreas={activeGroundAreas} onUpdate={(updated) => setGroundAreas(groundAreas.map(g => g.properties.id === updated.properties.id ? updated : g))} onDelete={(id) => setGroundAreas(groundAreas.filter(g => g.properties.id !== id))}/>
        )}
        {mode === Modes.NewMast && (
          <MastForm id={activeMasts[0]?.id} lat={activeMasts[0]?.lat || mapCenter.x} long={activeMasts[0]?.long || mapCenter.y} name={`Mast ${masts.length + 1}`} windrose={activeMasts[0]?.windrose || NullWindrose2} measureHeight={activeMasts[0]?.measureHeight || 10} available={true} onSave={onSaveMast} onCancel={handleCancel} onDelete={onDeleteMast}/>
        )}
        {mode === Modes.EditMast && activeMasts.map((am) => (
          <MastForm key={am.id} id={am.id} name={am.name} lat={am.lat} long={am.long} windrose={am.windrose} measureHeight={am.measureHeight} available={am.available} onSave={onSaveMast} onCancel={handleCancel} onDelete={onDeleteMast}/>
        ))}
        {mode === Modes.Calculate && (
          <CalculatePower turbines={turbines} setTurbines={setTurbines} masts={masts} groundAreas={groundAreas}/>
        )}
      </div>

      {!isMobile && (
        <div className="resize-handle" ref={resizeHandleRef} onPointerDown={startPointerResize}>
          <span />
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
