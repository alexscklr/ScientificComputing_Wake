import React, { useState, useRef, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Turbine } from "../types/Turbine";
import { mastIcon, windTurbineIcon } from "./parts/WindMapMarker";
import { Map, Point } from "leaflet";
import CurrentCenterLogger from "./parts/CurrentCenterLogger";
import L from "leaflet";
import "leaflet-draw/dist/leaflet.draw.css";
import "leaflet-draw";
import { AreaFeature, AreaProperties } from "../types/GroundArea";
import { Mast } from "../types/WindRose";

const MapClickHandler = ({
  map,
  onMapClick,
  onDragMap,
}: {
  map: Map | undefined;
  onMapClick: (lat: number, lon: number) => void;
  onDragMap: (point: Point) => void;
}) => {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
    drag() {
      if (map) onDragMap(new Point(map.getCenter().lat, map.getCenter().lng));
      else onDragMap(new Point(0, 0));
    },
  });
  return null;
};

const DrawControl = ({
  map,
  drawnItemsRef,
  onAddGroundArea,
  onUpdateGroundArea,
  onGroundAreaClick,
}: {
  map: L.Map | undefined;
  drawnItemsRef: React.RefObject<L.FeatureGroup>;
  onAddGroundArea: (area: AreaFeature) => void;
  onUpdateGroundArea: (area: AreaFeature) => void;
  onGroundAreaClick: (area: AreaFeature) => void;
}) => {
  useEffect(() => {
    if (!map) return;
    const drawnItems = drawnItemsRef.current;

    map.addLayer(drawnItems);

    const drawControl = new L.Control.Draw({
      edit: { featureGroup: drawnItems },
      draw: {
        polygon: {},
        polyline: false,
        rectangle: false,
        circle: false,
        marker: false,
        circlemarker: false,
      },
    });

    map.addControl(drawControl);

    const handleCreate = (event: L.DrawEvents.Created) => {
      const layer = event.layer as L.Polygon<AreaProperties>;

      const name = "NewArea";
      const z0 = 0.035;
      const k = 0.08;
      const id = crypto.randomUUID();

      const geojson = layer.toGeoJSON() as AreaFeature;
      geojson.properties = { name, z0, k, id };
      layer.feature = geojson;

      const props = geojson.properties;
      layer
        .bindPopup(`<pre>${JSON.stringify(props, null, 2)}</pre>`)
        .openPopup();

      layer.on("click", () => {
        onGroundAreaClick(layer.toGeoJSON() as AreaFeature);
      });

      drawnItems.addLayer(layer);

      onAddGroundArea(geojson);
    };

    const handleEdit = (event: L.DrawEvents.Edited) => {
      const layers = event.layers;
      const updatedAreas: AreaFeature[] = [];

      layers.eachLayer((editedLayer) => {
        if (!(editedLayer instanceof L.Polygon)) return;
        const layer = editedLayer as L.Polygon<AreaProperties>;
        if (!layer.feature?.properties.id) return;

        const updatedGeoJSON = layer.toGeoJSON() as AreaFeature;
        updatedGeoJSON.properties = {
          ...layer.feature.properties,
        };

        updatedAreas.push(updatedGeoJSON);
      });

      updatedAreas.forEach((area) => {
        onUpdateGroundArea(area);
      });
    };

    const handleCreated = (event: L.LeafletEvent) =>
      handleCreate(event as L.DrawEvents.Created);
    const handleEdited = (event: L.LeafletEvent) =>
      handleEdit(event as L.DrawEvents.Edited);
    map.on(L.Draw.Event.CREATED, handleCreated);
    map.on(L.Draw.Event.EDITED, handleEdited);

    return () => {
      map.off(L.Draw.Event.CREATED, handleCreated);
      map.off(L.Draw.Event.EDITED, handleEdited);
      map.removeControl(drawControl);
      map.removeLayer(drawnItems);
    };
  }, [
    drawnItemsRef,
    map,
    onAddGroundArea,
    onGroundAreaClick,
    onUpdateGroundArea,
  ]);

  return null;
};

const updateTurbineMarkerPopups = (
  turbines: Turbine[],
  activeTurbines: Turbine[],
  markerRefs: React.RefObject<Record<string, L.Marker>>,
) => {
  const timeout = setTimeout(() => {
    turbines.forEach((turbine) => {
      const marker = markerRefs.current[turbine.id];
      if (marker && activeTurbines.find((t) => t.id === turbine.id)) {
        marker.openPopup();
      } else if (marker) {
        marker.closePopup();
      }
    });
  }, 100);

  return () => clearTimeout(timeout);
};
const updateMastMarkerPopups = (
  masts: Mast[],
  activeMasts: Mast[],
  markerRefs: React.RefObject<Record<string, L.Marker>>,
) => {
  const timeout = setTimeout(() => {
    masts.forEach((mast) => {
      const marker = markerRefs.current[mast.id];
      if (marker && activeMasts.find((m) => m.id === mast.id)) {
        marker.openPopup();
      } else if (marker) {
        marker.closePopup();
      }
    });
  }, 100);

  return () => clearTimeout(timeout);
};

const isActiveTurbine = (turbine: Turbine, activeTurbines: Turbine[]) => {
  return activeTurbines.some((t) => turbine.id === t.id);
};
const isActiveMast = (mast: Mast, activeMasts: Mast[]) => {
  return activeMasts.some((m) => m.id === mast.id);
};

interface WindMapProps {
  turbines: Turbine[];
  activeTurbines: Turbine[];
  masts: Mast[];
  activeMasts: Mast[];
  groundAreas: AreaFeature[];
  setMapCenter: (center: Point) => void;
  onMapClick: (lat: number, lon: number) => void;
  onEditTurbine: (id: string, shiftPressed: boolean) => void;
  onEditMast: (id: string, shiftPressed: boolean) => void;
  onDragTurbine: (
    id: string,
    lat: number,
    lng: number,
    shiftPressed: boolean,
  ) => void;
  onDragMast: (
    id: string,
    lat: number,
    lng: number,
    shiftPressed: boolean,
  ) => void;
  onAddGroundArea: (area: AreaFeature) => void;
  onEditGroundArea: (area: AreaFeature) => void;
  onGroundAreaClick: (area: AreaFeature) => void;
}
const WindMap: React.FC<WindMapProps> = ({
  turbines,
  activeTurbines,
  masts,
  activeMasts,
  groundAreas,
  setMapCenter,
  onMapClick,
  onEditTurbine,
  onEditMast,
  onDragTurbine,
  onDragMast,
  onAddGroundArea,
  onEditGroundArea,
  onGroundAreaClick,
}) => {
  const [map, setMap] = useState<Map | undefined>(undefined);
  const turbineMarkerRefs = useRef<{ [key: string]: L.Marker }>({});
  const mastMarkerRefs = useRef<{ [key: string]: L.Marker }>({});
  const drawnItems = useRef(new L.FeatureGroup());
  const shiftDragRef = useRef(false);

  // Importierte Flächen in drawnItems einfügen
  useEffect(() => {
    if (!map) return;

    drawnItems.current.clearLayers(); // Bestehende löschen
    groundAreas.forEach((area) => {
      const layer = L.geoJSON(area).getLayers()[0] as L.Polygon;
      const props = area.properties;
      layer.bindPopup(
        `<strong>${props?.name || "Fläche"}</strong><br />z0 = ${props?.z0 ?? "unbekannt"}<br />k = ${props?.k ?? "unbekannt"}`,
      );
      drawnItems.current.addLayer(layer);
      layer.on("click", () => {
        const geojson = layer.toGeoJSON() as AreaFeature;
        onGroundAreaClick(geojson);
      });
    });
  }, [groundAreas, map, onGroundAreaClick]);

  useEffect(() => {
    updateTurbineMarkerPopups(turbines, activeTurbines, turbineMarkerRefs);
    updateMastMarkerPopups(masts, activeMasts, mastMarkerRefs);
  }, [activeTurbines, turbines, activeMasts, masts]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === "f" || e.key === "F") && map && turbines.length > 0) {
        const target = turbines[0];
        map.setView([target.lat, target.long], map.getZoom(), {
          animate: true,
        });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [map, turbines]);

  return (
    <MapContainer
      center={[51.6369, 8.234]}
      zoom={15}
      scrollWheelZoom={true}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        attribution="&copy; OpenStreetMap contributors"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <CurrentCenterLogger setMap={setMap} />
      <DrawControl
        map={map}
        drawnItemsRef={drawnItems}
        onAddGroundArea={onAddGroundArea}
        onGroundAreaClick={onGroundAreaClick}
        onUpdateGroundArea={onEditGroundArea}
      />

      <MapClickHandler
        map={map}
        onMapClick={onMapClick}
        onDragMap={setMapCenter}
      />

      {turbines.map((turbine) => {
        const isTurbineActive = isActiveTurbine(turbine, activeTurbines);
        return (
          <Marker
            ref={(el) => {
              if (el) turbineMarkerRefs.current[turbine.id] = el;
            }}
            key={turbine.id}
            position={[turbine.lat, turbine.long]}
            icon={
              turbine.available
                ? isTurbineActive
                  ? windTurbineIcon("green")
                  : windTurbineIcon("red")
                : windTurbineIcon("grey")
            }
            draggable={true}
            eventHandlers={{
              // Support both mouse and touch start events.
              mousedown: (e) => {
                L.DomEvent.stopPropagation(e);
                shiftDragRef.current = e.originalEvent.ctrlKey;
              },
              touchstart: (e) => {
                L.DomEvent.stopPropagation(e);
                shiftDragRef.current = false;
              },
              dragend: (e) => {
                const { lat, lng } = e.target.getLatLng();
                onDragTurbine(turbine.id, lat, lng, shiftDragRef.current);
              },
              click: (e) => {
                L.DomEvent.stopPropagation(e);
                onEditTurbine(turbine.id, e.originalEvent.ctrlKey);
              },
            }}
          >
            <Popup
              className="map-info-popup"
              closeOnClick={false}
              autoClose={false}
            >
              <div className="map-popup-card">
                <div className="map-popup-header">
                  <div>
                    <span className="map-popup-kicker">Turbine</span>
                    <strong>{turbine.name}</strong>
                  </div>
                  <span
                    className={`map-popup-status ${turbine.available ? "available" : "unavailable"}`}
                  >
                    {turbine.available ? "Verfügbar" : "Inaktiv"}
                  </span>
                </div>
                <div className="map-popup-grid">
                  <span>Typ</span>
                  <strong>{turbine.type?.name || "Nicht festgelegt"}</strong>
                  <span>Position</span>
                  <strong>
                    {turbine.lat.toFixed(5)}, {turbine.long.toFixed(5)}
                  </strong>
                  <span>Fläche</span>
                  <strong>
                    {groundAreas?.find(
                      (area) => area.properties.id === turbine.groundAreaID,
                    )?.properties.name || "Keine Fläche"}
                  </strong>
                </div>
                {(turbine.powerWithoutWake !== undefined ||
                  turbine.powerWithWake !== undefined) && (
                  <div className="map-popup-values">
                    {turbine.powerWithoutWake !== undefined && (
                      <div>
                        <span>Ohne Wake</span>
                        <strong>
                          {turbine.powerWithoutWake.toFixed(2)} kW
                        </strong>
                      </div>
                    )}
                    {turbine.powerWithWake !== undefined && (
                      <div>
                        <span>Mit Wake</span>
                        <strong>{turbine.powerWithWake.toFixed(2)} kW</strong>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </Popup>
          </Marker>
        );
      })}

      {masts.map((mast) => {
        const isMastActive = isActiveMast(mast, activeMasts);
        return (
          <Marker
            ref={(el) => {
              if (el) mastMarkerRefs.current[mast.id] = el;
            }}
            key={mast.id}
            position={[mast.lat, mast.long]}
            icon={
              mast.available
                ? isMastActive
                  ? mastIcon("green")
                  : mastIcon("blue")
                : mastIcon("grey")
            }
            draggable={true}
            eventHandlers={{
              mousedown: (e) => {
                L.DomEvent.stopPropagation(e);
                shiftDragRef.current = e.originalEvent.ctrlKey;
              },
              touchstart: (e) => {
                L.DomEvent.stopPropagation(e);
                shiftDragRef.current = false;
              },
              dragend: (e) => {
                const { lat, lng } = e.target.getLatLng();
                onDragMast(mast.id, lat, lng, shiftDragRef.current);
              },
              click: (e) => {
                L.DomEvent.stopPropagation(e);
                onEditMast(mast.id, e.originalEvent.ctrlKey);
              },
            }}
          >
            <Popup
              className="map-info-popup"
              closeOnClick={false}
              autoClose={false}
            >
              <div className="map-popup-card">
                <div className="map-popup-header">
                  <div>
                    <span className="map-popup-kicker">Mast</span>
                    <strong>{mast.name}</strong>
                  </div>
                  <span
                    className={`map-popup-status ${mast.available ? "available" : "unavailable"}`}
                  >
                    {mast.available ? "Verfügbar" : "Inaktiv"}
                  </span>
                </div>
                <div className="map-popup-grid">
                  <span>Position</span>
                  <strong>
                    {mast.lat.toFixed(5)}, {mast.long.toFixed(5)}
                  </strong>
                  <span>Messhöhe</span>
                  <strong>{mast.measureHeight} m</strong>
                  <span>Windrose</span>
                  <strong>{mast.windrose?.name || "Nicht festgelegt"}</strong>
                </div>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
};

export default WindMap;
