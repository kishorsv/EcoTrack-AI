import React, { useState, useMemo } from 'react';
import {
  Map,
  AdvancedMarker,
  InfoWindow,
  Polygon,
  useMap,
} from '@vis.gl/react-google-maps';
import { SmartBin, ZoneName } from '../../types';
import {
  MAP_ID,
  ATTRIBUTION_ID,
  SUPPORTED_CITIES,
  CityCenter,
} from '../../services/mapsConfig';
import { GoogleMapsProvider } from './GoogleMapsProvider';
import {
  Layers,
  MapPin,
  Sparkles,
  Maximize2,
  Trash2,
  Box,
  Battery,
  Thermometer,
  ShieldAlert,
  Search,
} from 'lucide-react';

interface SmartBinsGoogleMapProps {
  bins: SmartBin[];
  selectedBinId: string | null;
  onSelectBin: (id: string) => void;
  onEmptyBin: (id: string) => void;
  onInspect3D: (id: string) => void;
}

// Controller component to smoothly pan/zoom map when city changes
const MapViewController: React.FC<{
  city: CityCenter;
  selectedBin: SmartBin | null;
}> = ({ city, selectedBin }) => {
  const map = useMap();

  React.useEffect(() => {
    if (!map) return;
    if (selectedBin && selectedBin.latitude && selectedBin.longitude) {
      map.panTo({ lat: selectedBin.latitude, lng: selectedBin.longitude });
      map.setZoom(16);
    } else {
      map.panTo({ lat: city.lat, lng: city.lng });
      map.setZoom(city.zoom);
    }
  }, [map, city, selectedBin]);

  return null;
};

// Zone Boundary Coordinates for San Francisco demo zones
const ZONE_POLYGONS: Record<
  string,
  { name: ZoneName; stroke: string; fill: string; paths: { lat: number; lng: number }[] }
> = {
  downtown: {
    name: 'Downtown Commercial',
    stroke: '#06b6d4',
    fill: 'rgba(6, 182, 212, 0.12)',
    paths: [
      { lat: 37.795, lng: -122.415 },
      { lat: 37.795, lng: -122.395 },
      { lat: 37.778, lng: -122.395 },
      { lat: 37.778, lng: -122.415 },
    ],
  },
  north: {
    name: 'Residential North',
    stroke: '#10b981',
    fill: 'rgba(16, 185, 129, 0.12)',
    paths: [
      { lat: 37.808, lng: -122.435 },
      { lat: 37.808, lng: -122.415 },
      { lat: 37.795, lng: -122.415 },
      { lat: 37.795, lng: -122.435 },
    ],
  },
  techpark: {
    name: 'Tech Innovation Park',
    stroke: '#a855f7',
    fill: 'rgba(168, 85, 247, 0.12)',
    paths: [
      { lat: 37.778, lng: -122.405 },
      { lat: 37.778, lng: -122.385 },
      { lat: 37.765, lng: -122.385 },
      { lat: 37.765, lng: -122.405 },
    ],
  },
};

export const SmartBinsGoogleMapInner: React.FC<SmartBinsGoogleMapProps> = ({
  bins,
  selectedBinId,
  onSelectBin,
  onEmptyBin,
  onInspect3D,
}) => {
  const [currentCity, setCurrentCity] = useState<CityCenter>(SUPPORTED_CITIES[0]);
  const [mapTypeId, setMapTypeId] = useState<google.maps.MapTypeId | 'roadmap' | 'satellite' | 'hybrid' | 'terrain'>('roadmap');
  const [showZones, setShowZones] = useState<boolean>(true);
  const [filterCriticalOnly, setFilterCriticalOnly] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const selectedBin = useMemo(
    () => bins.find((b) => b.id === selectedBinId) || null,
    [bins, selectedBinId]
  );

  const displayedBins = useMemo(() => {
    return bins.filter((bin) => {
      if (filterCriticalOnly && bin.fillLevel < 85) return false;
      if (
        searchQuery &&
        !bin.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !bin.code.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !bin.location.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [bins, filterCriticalOnly, searchQuery]);

  return (
    <div className="relative w-full h-[580px] rounded-2xl overflow-hidden border border-slate-800 bg-[#060a12] shadow-2xl flex flex-col">
      {/* Top Floating Map Controls Bar */}
      <div className="absolute top-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-auto">
        {/* City & Search bar */}
        <div className="flex items-center gap-2 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-xl p-1.5 shadow-lg">
          <select
            value={currentCity.id}
            onChange={(e) => {
              const c = SUPPORTED_CITIES.find((x) => x.id === e.target.value);
              if (c) setCurrentCity(c);
            }}
            className="bg-slate-950 border border-slate-800 text-xs font-bold text-white rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-cyan-500"
          >
            {SUPPORTED_CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.country})
              </option>
            ))}
          </select>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search bin or street..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 w-44"
            />
          </div>
        </div>

        {/* View toggles & Filter chips */}
        <div className="flex items-center gap-2 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-xl p-1.5 shadow-lg text-xs">
          {/* Map Layer Switcher */}
          <div className="flex items-center bg-slate-950 rounded-lg p-0.5 border border-slate-800">
            <button
              onClick={() => setMapTypeId('roadmap')}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition ${
                mapTypeId === 'roadmap'
                  ? 'bg-emerald-500/20 text-emerald-300 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Roads
            </button>
            <button
              onClick={() => setMapTypeId('satellite')}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition ${
                mapTypeId === 'satellite'
                  ? 'bg-emerald-500/20 text-emerald-300 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Satellite
            </button>
            <button
              onClick={() => setMapTypeId('hybrid')}
              className={`px-2.5 py-1 rounded text-[11px] font-semibold transition ${
                mapTypeId === 'hybrid'
                  ? 'bg-emerald-500/20 text-emerald-300 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Hybrid
            </button>
          </div>

          {/* Zones toggle */}
          <button
            onClick={() => setShowZones(!showZones)}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition ${
              showZones
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Zones</span>
          </button>

          {/* Critical Only Filter */}
          <button
            onClick={() => setFilterCriticalOnly(!filterCriticalOnly)}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition ${
              filterCriticalOnly
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
            <span>Critical (≥85%)</span>
          </button>
        </div>
      </div>

      {/* Main Interactive Map */}
      <div className="flex-1 w-full h-full">
        <Map
          mapId={MAP_ID}
          defaultCenter={{ lat: currentCity.lat, lng: currentCity.lng }}
          defaultZoom={currentCity.zoom}
          mapTypeId={mapTypeId}
          gestureHandling="greedy"
          disableDefaultUI={false}
          className="w-full h-full"
          internalUsageAttributionIds={[ATTRIBUTION_ID]}
        >
          <MapViewController city={currentCity} selectedBin={selectedBin} />

          {/* Render Collection Zone Polygons */}
          {showZones &&
            Object.entries(ZONE_POLYGONS).map(([key, zone]) => (
              <Polygon
                key={key}
                paths={zone.paths}
                strokeColor={zone.stroke}
                strokeOpacity={0.8}
                strokeWeight={2}
                fillColor={zone.stroke}
                fillOpacity={0.12}
              />
            ))}

          {/* Render Smart Bin Advanced Markers */}
          {displayedBins.map((bin) => {
            if (!bin.latitude || !bin.longitude) return null;
            const isSelected = bin.id === selectedBinId;
            const isCrit = bin.fillLevel >= 85;
            const isWarn = bin.fillLevel >= 70 && bin.fillLevel < 85;

            const borderColor = isCrit ? '#f43f5e' : isWarn ? '#f59e0b' : '#10b981';
            const badgeBg = isCrit ? '#881337' : isWarn ? '#78350f' : '#064e3b';

            return (
              <AdvancedMarker
                key={bin.id}
                position={{ lat: bin.latitude, lng: bin.longitude }}
                onClick={() => onSelectBin(bin.id)}
                title={`${bin.code}: ${bin.name} (${bin.fillLevel}%)`}
              >
                <div className="relative group cursor-pointer transition-transform duration-200 hover:scale-110">
                  {/* Ping Animation for Critical Overflows */}
                  {isCrit && (
                    <span className="absolute -inset-1 rounded-xl bg-rose-500/60 animate-ping opacity-75" />
                  )}

                  {/* Marker Pill Emblem */}
                  <div
                    className={`relative px-2 py-1 rounded-xl flex items-center gap-1.5 shadow-xl border ${
                      isSelected
                        ? 'ring-2 ring-white scale-110 shadow-cyan-500/40'
                        : ''
                    }`}
                    style={{
                      backgroundColor: '#090e17',
                      borderColor: borderColor,
                      boxShadow: `0 0 14px ${borderColor}55`,
                    }}
                  >
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: borderColor }}
                    />
                    <span
                      className="text-[11px] font-mono font-bold"
                      style={{ color: borderColor }}
                    >
                      {bin.fillLevel}%
                    </span>
                  </div>
                </div>
              </AdvancedMarker>
            );
          })}

          {/* Info Window for Currently Selected Bin */}
          {selectedBin && selectedBin.latitude && selectedBin.longitude && (
            <InfoWindow
              position={{ lat: selectedBin.latitude, lng: selectedBin.longitude }}
              onCloseClick={() => onSelectBin('')}
              headerDisabled
            >
              <div className="p-2 min-w-[240px] max-w-[280px] bg-slate-950 text-white rounded-xl font-sans border border-slate-800 shadow-2xl">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    {selectedBin.code}
                  </span>
                  <span className="text-[10px] font-mono text-cyan-400">
                    {selectedBin.wasteType}
                  </span>
                </div>

                <div className="mt-2">
                  <h4 className="text-xs font-bold text-white leading-tight">
                    {selectedBin.name}
                  </h4>
                  <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                    <span className="truncate">{selectedBin.location}</span>
                  </p>
                </div>

                {/* Fill Level Meter */}
                <div className="mt-3 bg-slate-900 p-2 rounded-lg border border-slate-800/80">
                  <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                    <span className="text-slate-400">Fill Level:</span>
                    <span
                      className={`font-bold ${
                        selectedBin.fillLevel >= 85
                          ? 'text-rose-400'
                          : selectedBin.fillLevel >= 70
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }`}
                    >
                      {selectedBin.fillLevel}% ({selectedBin.capacityLiters}L)
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${
                        selectedBin.fillLevel >= 85
                          ? 'bg-rose-500'
                          : selectedBin.fillLevel >= 70
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${selectedBin.fillLevel}%` }}
                    />
                  </div>
                </div>

                {/* Telemetry row */}
                <div className="grid grid-cols-2 gap-1.5 mt-2 text-[10px] font-mono text-slate-400">
                  <div className="flex items-center gap-1 bg-slate-900/60 p-1.5 rounded border border-slate-800">
                    <Battery className="w-3 h-3 text-emerald-400" />
                    <span>{selectedBin.batteryLevel}% Bat</span>
                  </div>
                  <div className="flex items-center gap-1 bg-slate-900/60 p-1.5 rounded border border-slate-800">
                    <Thermometer className="w-3 h-3 text-cyan-400" />
                    <span>{selectedBin.temperature}°C</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 mt-3 pt-2 border-t border-slate-800">
                  <button
                    onClick={() => onEmptyBin(selectedBin.id)}
                    className="flex-1 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold rounded-lg flex items-center justify-center gap-1 transition active:scale-95 shadow-md shadow-emerald-500/20"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Empty</span>
                  </button>
                  <button
                    onClick={() => onInspect3D(selectedBin.id)}
                    className="py-1.5 px-2.5 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 text-xs font-semibold rounded-lg flex items-center gap-1 transition"
                  >
                    <Box className="w-3.5 h-3.5" />
                    <span>3D</span>
                  </button>
                </div>
              </div>
            </InfoWindow>
          )}
        </Map>
      </div>

      {/* Bottom Status Ticker */}
      <div className="bg-slate-950 border-t border-slate-800/80 px-4 py-2 flex items-center justify-between text-xs text-slate-400">
        <div className="flex items-center gap-4 font-mono text-[11px]">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>Normal ({bins.filter((b) => b.fillLevel < 70).length})</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            <span>Warning ({bins.filter((b) => b.fillLevel >= 70 && b.fillLevel < 85).length})</span>
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
            <span>Critical ({bins.filter((b) => b.fillLevel >= 85).length})</span>
          </span>
        </div>

        <div className="flex items-center gap-2 font-mono text-[10px] text-slate-500">
          <span>Google Maps Platform JS API</span>
          <span>•</span>
          <span className="text-emerald-400">Live GPS Sync</span>
        </div>
      </div>
    </div>
  );
};

export const SmartBinsGoogleMap: React.FC<SmartBinsGoogleMapProps> = (props) => (
  <GoogleMapsProvider>
    <SmartBinsGoogleMapInner {...props} />
  </GoogleMapsProvider>
);
