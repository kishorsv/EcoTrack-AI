import React, { useState, useMemo, useEffect } from 'react';
import {
  Map,
  AdvancedMarker,
  InfoWindow,
  useMap,
} from '@vis.gl/react-google-maps';
import { GoogleMapsProvider } from './GoogleMapsProvider';
import {
  MAP_ID,
  ATTRIBUTION_ID,
  SUPPORTED_CITIES,
} from '../../services/mapsConfig';
import {
  Truck,
  Search,
  Battery,
  Zap,
  Activity,
  Compass,
  Radio,
  Clock,
  ShieldCheck,
  Smartphone,
  Layers,
  RefreshCw,
  SlidersHorizontal,
  ChevronRight,
  AlertTriangle,
} from 'lucide-react';

export type FleetFilter = 'all' | 'running' | 'idle' | 'stop' | 'inactive';

export interface TelemetryVehicle {
  id: string;
  plate: string;
  model: string;
  driver: string;
  status: 'running' | 'idle' | 'stop' | 'inactive';
  statusDuration: string;
  speedKmh: number;
  batteryPercent: number;
  voltage: string;
  validityDays: number;
  gpsConnected: boolean;
  lastPing: string;
  location: string;
  lat: number;
  lng: number;
  heading: number;
  type: string;
}

// Initial realistic fleet data matching the user's reference screenshot
const INITIAL_FLEET: TelemetryVehicle[] = [
  {
    id: 'veh-1',
    plate: 'GJ06TW9318',
    model: 'Volvo FE Electric Compactor',
    driver: 'Rajesh Sharma',
    status: 'running',
    statusDuration: '00:02 min',
    speedKmh: 23,
    batteryPercent: 89,
    voltage: '13.60 V',
    validityDays: 197,
    gpsConnected: true,
    lastPing: 'Just Now',
    location: '7QGG+3GX, Nana Mava Rd, Rajnagar, Rajkot',
    lat: 37.7785,
    lng: -122.4174,
    heading: 45,
    type: 'Electric Compactor',
  },
  {
    id: 'veh-2',
    plate: 'GJ12UR4625',
    model: 'BYD 8R Autonomous Pod',
    driver: 'Autonomous System AI',
    status: 'running',
    statusDuration: '00:05 hrs',
    speedKmh: 21,
    batteryPercent: 68,
    voltage: '13.44 V',
    validityDays: 123,
    gpsConnected: true,
    lastPing: '2 seconds ago',
    location: 'Market St & 4th, Financial District',
    lat: 37.7852,
    lng: -122.4065,
    heading: 90,
    type: 'Autonomous Pod',
  },
  {
    id: 'veh-3',
    plate: 'GJ07AR1184',
    model: 'Mercedes eEconic Heavy Collector',
    driver: 'Elena Rostova',
    status: 'running',
    statusDuration: '00:38 hrs',
    speedKmh: 58,
    batteryPercent: 72,
    voltage: '13.35 V',
    validityDays: 123,
    gpsConnected: true,
    lastPing: '2 seconds ago',
    location: 'Bayshore Fwy & Cesar Chavez',
    lat: 37.7505,
    lng: -122.404,
    heading: 180,
    type: 'Heavy Collector',
  },
  {
    id: 'veh-4',
    plate: 'GJ36VH5687',
    model: 'Scania 25 L Hybrid Unit',
    driver: 'Marcus Vance',
    status: 'running',
    statusDuration: '02:08 hrs',
    speedKmh: 12,
    batteryPercent: 81,
    voltage: '0.00 V',
    validityDays: 123,
    gpsConnected: true,
    lastPing: '2 seconds ago',
    location: 'Columbus Ave & Broadway, North Beach',
    lat: 37.798,
    lng: -122.407,
    heading: 315,
    type: 'Hybrid Unit',
  },
  {
    id: 'veh-5',
    plate: 'GJ03OT3664',
    model: 'Lion8 Electric Waste Hauler',
    driver: 'David Chen',
    status: 'idle',
    statusDuration: '00:15 min',
    speedKmh: 0,
    batteryPercent: 34,
    voltage: '12.80 V',
    validityDays: 19,
    gpsConnected: true,
    lastPing: 'Just Now',
    location: 'b/h, Sterling Hospital, 150 Feet Ring Rd',
    lat: 37.769,
    lng: -122.446,
    heading: 0,
    type: 'Electric Hauler',
  },
  {
    id: 'veh-6',
    plate: 'GJ38RV9185',
    model: 'Mack LR Electric Recycler',
    driver: 'Sarah Jenkins',
    status: 'idle',
    statusDuration: '00:39 hrs',
    speedKmh: 0,
    batteryPercent: 86,
    voltage: '13.44 V',
    validityDays: 123,
    gpsConnected: true,
    lastPing: '2 seconds ago',
    location: 'Mission St & 16th St Transit Hub',
    lat: 37.765,
    lng: -122.419,
    heading: 270,
    type: 'Electric Recycler',
  },
  {
    id: 'veh-7',
    plate: 'GJ36PV1187',
    model: 'Dennis Eagle eCollect Heavy',
    driver: 'Ahmed Al-Mansoor',
    status: 'stop',
    statusDuration: '00:28 min',
    speedKmh: 0,
    batteryPercent: 0,
    voltage: '614.44 V',
    validityDays: 19,
    gpsConnected: true,
    lastPing: 'Just Now',
    location: 'Nandi Park Main Rd, Behind SNK School',
    lat: 37.789,
    lng: -122.434,
    heading: 0,
    type: 'Electric Heavy',
  },
  {
    id: 'veh-8',
    plate: 'DL85TX3268',
    model: 'Ford E-Transit Rapid Support',
    driver: 'Kiran Patel',
    status: 'stop',
    statusDuration: '05:47 hrs',
    speedKmh: 0,
    batteryPercent: 22,
    voltage: '25.33 V',
    validityDays: 123,
    gpsConnected: true,
    lastPing: '2 seconds ago',
    location: 'Municipal Depot Bay #4',
    lat: 37.753,
    lng: -122.388,
    heading: 0,
    type: 'Rapid Support',
  },
  {
    id: 'veh-9',
    plate: 'GJ28LE8466',
    model: 'Isuzu N-Series Electric',
    driver: 'Lucas Silva',
    status: 'stop',
    statusDuration: '04:12 hrs',
    speedKmh: 0,
    batteryPercent: 0,
    voltage: '12.70 V',
    validityDays: 123,
    gpsConnected: true,
    lastPing: '2 seconds ago',
    location: 'Recycling Facility Hub West',
    lat: 37.742,
    lng: -122.412,
    heading: 0,
    type: 'Electric Compactor',
  },
  {
    id: 'veh-10',
    plate: 'GJ17AT5978',
    model: 'Navistar eStar Collector',
    driver: 'Unassigned (Depot Reserve)',
    status: 'inactive',
    statusDuration: '28 days',
    speedKmh: 0,
    batteryPercent: 0,
    voltage: '0.00 V',
    validityDays: 123,
    gpsConnected: false,
    lastPing: '02-12-2024 11:03 am',
    location: 'Long-term Storage Lot C',
    lat: 37.734,
    lng: -122.398,
    heading: 0,
    type: 'Depot Reserve',
  },
];

const FleetMapController: React.FC<{
  selectedVehicle: TelemetryVehicle | null;
  vehicles: TelemetryVehicle[];
}> = ({ selectedVehicle, vehicles }) => {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    if (selectedVehicle) {
      map.panTo({ lat: selectedVehicle.lat, lng: selectedVehicle.lng });
      map.setZoom(15);
    } else if (vehicles.length > 0) {
      const bounds = new google.maps.LatLngBounds();
      vehicles.forEach((v) => bounds.extend({ lat: v.lat, lng: v.lng }));
      map.fitBounds(bounds, 50);
    }
  }, [map, selectedVehicle, vehicles]);

  return null;
};

export const FleetTrackingMapInner: React.FC = () => {
  const [vehicles, setVehicles] = useState<TelemetryVehicle[]>(INITIAL_FLEET);
  const [activeFilter, setActiveFilter] = useState<FleetFilter>('all');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(
    INITIAL_FLEET[0].id
  );
  const [search, setSearch] = useState('');
  const [mapTypeId, setMapTypeId] = useState<'roadmap' | 'satellite' | 'hybrid'>(
    'roadmap'
  );
  const [showPhoneMockup, setShowPhoneMockup] = useState(false);
  const [isLiveGps, setIsLiveGps] = useState(true);

  // Live simulation tick: subtly nudges running vehicles on the map
  useEffect(() => {
    if (!isLiveGps) return;
    const interval = setInterval(() => {
      setVehicles((prev) =>
        prev.map((v) => {
          if (v.status === 'running') {
            const deltaLat = (Math.random() - 0.5) * 0.0004;
            const deltaLng = (Math.random() - 0.5) * 0.0004;
            return {
              ...v,
              lat: v.lat + deltaLat,
              lng: v.lng + deltaLng,
              lastPing: 'Just Now',
            };
          }
          return v;
        })
      );
    }, 4000);

    return () => clearInterval(interval);
  }, [isLiveGps]);

  const counts = useMemo(() => {
    return {
      all: vehicles.length,
      running: vehicles.filter((v) => v.status === 'running').length,
      idle: vehicles.filter((v) => v.status === 'idle').length,
      stop: vehicles.filter((v) => v.status === 'stop').length,
      inactive: vehicles.filter((v) => v.status === 'inactive').length,
    };
  }, [vehicles]);

  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      if (activeFilter !== 'all' && v.status !== activeFilter) return false;
      if (
        search &&
        !v.plate.toLowerCase().includes(search.toLowerCase()) &&
        !v.model.toLowerCase().includes(search.toLowerCase()) &&
        !v.driver.toLowerCase().includes(search.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [vehicles, activeFilter, search]);

  const selectedVehicle = useMemo(
    () => vehicles.find((v) => v.id === selectedVehicleId) || null,
    [vehicles, selectedVehicleId]
  );

  const getStatusColor = (status: TelemetryVehicle['status']) => {
    switch (status) {
      case 'running':
        return '#10b981';
      case 'idle':
        return '#f59e0b';
      case 'stop':
        return '#ef4444';
      case 'inactive':
        return '#8b5cf6';
    }
  };

  return (
    <div className="w-full h-[650px] bg-[#070b14] border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
      {/* Top Bar with Filter Chips matching the Reference Screenshot */}
      <div className="bg-[#090f1d] border-b border-slate-800/80 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2">
          {/* Logo / Title Pill */}
          <div className="flex items-center gap-2 pr-3 border-r border-slate-800">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Compass className="w-4 h-4 animate-spin-slow" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-white leading-tight">
                Fleet GPS Live Telemetry
              </h3>
              <p className="text-[10px] text-slate-400 font-mono">
                Real-Time Vehicle IoT Stream
              </p>
            </div>
          </div>

          {/* Status Filter Badges (All, Running, Idle, Stop, Inactive) */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                activeFilter === 'all'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
              }`}
            >
              <span>All</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-950/30 text-white font-mono">
                {counts.all}
              </span>
            </button>

            <button
              onClick={() => setActiveFilter('running')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                activeFilter === 'running'
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20'
                  : 'bg-slate-900 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-950/20'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Running</span>
              <span className="font-mono text-[10px]">({counts.running})</span>
            </button>

            <button
              onClick={() => setActiveFilter('idle')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                activeFilter === 'idle'
                  ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                  : 'bg-slate-900 text-amber-400 border border-amber-500/20 hover:bg-amber-950/20'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span>Idle</span>
              <span className="font-mono text-[10px]">({counts.idle})</span>
            </button>

            <button
              onClick={() => setActiveFilter('stop')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                activeFilter === 'stop'
                  ? 'bg-rose-500 text-slate-950 shadow-md shadow-rose-500/20'
                  : 'bg-slate-900 text-rose-400 border border-rose-500/20 hover:bg-rose-950/20'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-rose-400" />
              <span>Stop</span>
              <span className="font-mono text-[10px]">({counts.stop})</span>
            </button>

            <button
              onClick={() => setActiveFilter('inactive')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                activeFilter === 'inactive'
                  ? 'bg-purple-500 text-slate-950 shadow-md shadow-purple-500/20'
                  : 'bg-slate-900 text-purple-400 border border-purple-500/20 hover:bg-purple-950/20'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-purple-400" />
              <span>Inactive</span>
              <span className="font-mono text-[10px]">({counts.inactive})</span>
            </button>
          </div>
        </div>

        {/* Right Action buttons */}
        <div className="flex items-center gap-2">
          {/* GPS Live toggle */}
          <button
            onClick={() => setIsLiveGps(!isLiveGps)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 border transition ${
              isLiveGps
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-slate-950 text-slate-500 border-slate-800'
            }`}
          >
            <Radio
              className={`w-3.5 h-3.5 ${
                isLiveGps ? 'text-emerald-400 animate-pulse' : 'text-slate-500'
              }`}
            />
            <span>{isLiveGps ? 'GPS ACTIVE' : 'GPS PAUSED'}</span>
          </button>

          {/* Toggle Smartphone Mock View */}
          <button
            onClick={() => setShowPhoneMockup(!showPhoneMockup)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition ${
              showPhoneMockup
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
            }`}
            title="Toggle Mobile Driver Companion Preview"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Driver Mobile View</span>
          </button>

          {/* Layer switcher */}
          <div className="flex items-center bg-slate-950 rounded-lg p-0.5 border border-slate-800">
            <button
              onClick={() => setMapTypeId('roadmap')}
              className={`px-2 py-1 rounded text-[11px] font-semibold transition ${
                mapTypeId === 'roadmap'
                  ? 'bg-slate-800 text-white font-bold'
                  : 'text-slate-400'
              }`}
            >
              Roads
            </button>
            <button
              onClick={() => setMapTypeId('satellite')}
              className={`px-2 py-1 rounded text-[11px] font-semibold transition ${
                mapTypeId === 'satellite'
                  ? 'bg-slate-800 text-white font-bold'
                  : 'text-slate-400'
              }`}
            >
              Satellite
            </button>
          </div>
        </div>
      </div>

      {/* Main Body: Left Telemetry List + Center Real Google Map + Optional Phone Preview */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Telemetry Sidebar (w-80 or w-96) */}
        <div className="w-80 sm:w-96 bg-[#080d1a] border-r border-slate-800 flex flex-col shrink-0 z-10">
          {/* Search bar inside sidebar */}
          <div className="p-3 border-b border-slate-800/80">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search registration or model..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
              />
            </div>
          </div>

          {/* Vehicle Cards List */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
            {filteredVehicles.map((vehicle) => {
              const isSelected = vehicle.id === selectedVehicleId;
              const statusColor = getStatusColor(vehicle.status);

              return (
                <div
                  key={vehicle.id}
                  onClick={() => setSelectedVehicleId(vehicle.id)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer relative ${
                    isSelected
                      ? 'bg-slate-900/90 border-cyan-500/60 shadow-lg shadow-cyan-500/5'
                      : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/40'
                  }`}
                >
                  {/* Top line: Plate + Speed */}
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-black text-white tracking-wider">
                      {vehicle.plate}
                    </span>
                    <span className="font-mono text-xs font-extrabold text-white">
                      {vehicle.speedKmh}{' '}
                      <span className="text-[10px] font-normal text-slate-400">
                        Km/h
                      </span>
                    </span>
                  </div>

                  {/* Status subtitle with duration */}
                  <div className="mt-0.5 flex items-center justify-between text-[11px]">
                    <span
                      className="font-medium capitalize"
                      style={{ color: statusColor }}
                    >
                      {vehicle.status} since {vehicle.statusDuration}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-900 text-slate-400 border border-slate-800">
                      {vehicle.validityDays} Days
                    </span>
                  </div>

                  {/* Location snippet */}
                  <p className="text-[11px] text-slate-400 truncate mt-1">
                    {vehicle.location}
                  </p>

                  {/* Telemetry Footer matching Screenshot: GPS, Battery, Voltage */}
                  <div className="mt-2.5 pt-2 border-t border-slate-800/70 flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <div className="flex items-center gap-1">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          vehicle.gpsConnected ? 'bg-emerald-400' : 'bg-rose-400'
                        }`}
                      />
                      <span>GPS: {vehicle.gpsConnected ? 'Connected' : 'Offline'}</span>
                    </div>

                    <div className="flex items-center gap-2 text-slate-300">
                      <span className="flex items-center gap-1">
                        <Battery className="w-3 h-3 text-emerald-400" />
                        <span>{vehicle.batteryPercent}%</span>
                      </span>
                      <span>•</span>
                      <span>{vehicle.voltage}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Center: Real Google Map */}
        <div className="flex-1 h-full relative">
          <Map
            mapId={MAP_ID}
            defaultCenter={{ lat: 37.7749, lng: -122.4194 }}
            defaultZoom={13}
            mapTypeId={mapTypeId}
            gestureHandling="greedy"
            disableDefaultUI={false}
            className="w-full h-full"
            internalUsageAttributionIds={[ATTRIBUTION_ID]}
          >
            <FleetMapController
              selectedVehicle={selectedVehicle}
              vehicles={filteredVehicles}
            />

            {/* Vehicle Advanced Markers */}
            {filteredVehicles.map((vehicle) => {
              const isSelected = vehicle.id === selectedVehicleId;
              const statusColor = getStatusColor(vehicle.status);

              return (
                <AdvancedMarker
                  key={vehicle.id}
                  position={{ lat: vehicle.lat, lng: vehicle.lng }}
                  onClick={() => setSelectedVehicleId(vehicle.id)}
                  title={`${vehicle.plate} - ${vehicle.model} (${vehicle.speedKmh} Km/h)`}
                >
                  <div className="relative cursor-pointer transition-transform duration-200 hover:scale-125">
                    {/* Pulsing ring for running vehicles */}
                    {vehicle.status === 'running' && (
                      <span
                        className="absolute -inset-1 rounded-full animate-ping opacity-75"
                        style={{ backgroundColor: statusColor }}
                      />
                    )}

                    {/* Custom Vehicle Marker Icon */}
                    <div
                      className={`relative w-8 h-8 rounded-full flex items-center justify-center shadow-xl border-2 transition-transform ${
                        isSelected ? 'scale-125 ring-2 ring-white' : ''
                      }`}
                      style={{
                        backgroundColor: '#090e17',
                        borderColor: statusColor,
                        boxShadow: `0 0 12px ${statusColor}77`,
                        transform: `rotate(${vehicle.heading}deg)`,
                      }}
                    >
                      <Truck
                        className="w-4 h-4"
                        style={{ color: statusColor }}
                      />
                    </div>

                    {/* Plate Tag */}
                    <div
                      className="absolute -bottom-5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold whitespace-nowrap bg-slate-950/90 text-white border border-slate-800 shadow"
                    >
                      {vehicle.plate}
                    </div>
                  </div>
                </AdvancedMarker>
              );
            })}

            {/* Selected Vehicle InfoWindow */}
            {selectedVehicle && (
              <InfoWindow
                position={{ lat: selectedVehicle.lat, lng: selectedVehicle.lng }}
                onCloseClick={() => setSelectedVehicleId(null)}
                headerDisabled
              >
                <div className="p-2 min-w-[240px] max-w-[280px] bg-slate-950 text-white rounded-xl border border-slate-800 shadow-2xl">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <span className="text-xs font-mono font-black text-cyan-400">
                      {selectedVehicle.plate}
                    </span>
                    <span
                      className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded"
                      style={{
                        backgroundColor: `${getStatusColor(
                          selectedVehicle.status
                        )}20`,
                        color: getStatusColor(selectedVehicle.status),
                      }}
                    >
                      {selectedVehicle.status}
                    </span>
                  </div>

                  <div className="mt-2 space-y-1">
                    <h4 className="text-xs font-bold text-white">
                      {selectedVehicle.model}
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      Operator: <span className="text-slate-200">{selectedVehicle.driver}</span>
                    </p>
                    <p className="text-[10px] font-mono text-slate-500 truncate">
                      {selectedVehicle.location}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 mt-3 p-2 bg-slate-900 rounded-lg border border-slate-800 text-[10px] font-mono">
                    <div>
                      <span className="text-slate-500">SPEED:</span>
                      <p className="font-bold text-white text-xs">
                        {selectedVehicle.speedKmh} Km/h
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">ENERGY:</span>
                      <p className="font-bold text-emerald-400 text-xs">
                        {selectedVehicle.batteryPercent}% ({selectedVehicle.voltage})
                      </p>
                    </div>
                  </div>
                </div>
              </InfoWindow>
            )}
          </Map>
        </div>

        {/* Right Side: Smartphone Driver Companion Preview (toggleable, matches Screenshot 7 right frame) */}
        {showPhoneMockup && selectedVehicle && (
          <div className="w-80 bg-slate-950 border-l border-slate-800 p-4 flex flex-col justify-between shrink-0 overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold text-white">
                  Driver Companion
                </span>
              </div>
              <span className="text-[10px] font-mono text-slate-500">9:41 AM</span>
            </div>

            {/* Mobile Card Recreation */}
            <div className="mt-4 bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-black text-white font-mono">
                    {selectedVehicle.plate}
                  </span>
                  <p
                    className="text-[11px] font-medium capitalize"
                    style={{ color: getStatusColor(selectedVehicle.status) }}
                  >
                    {selectedVehicle.status} since {selectedVehicle.statusDuration}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-base font-black text-white font-mono">
                    {selectedVehicle.speedKmh}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono block">
                    Km/h
                  </span>
                </div>
              </div>

              <div className="text-xs text-slate-300 bg-slate-950 p-2.5 rounded-xl border border-slate-800 space-y-1">
                <p className="text-[11px] text-slate-400">
                  {selectedVehicle.location}
                </p>
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-800/80">
                  <span>GPS Device: Connected</span>
                  <span>{selectedVehicle.lastPing}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-center text-xs font-mono">
                <div className="bg-slate-950 p-2 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-500">SOC</span>
                  <p className="font-bold text-emerald-400">
                    {selectedVehicle.batteryPercent}%
                  </p>
                </div>
                <div className="bg-slate-950 p-2 rounded-xl border border-slate-800">
                  <span className="text-[10px] text-slate-500">BUS VOLT</span>
                  <p className="font-bold text-cyan-400">
                    {selectedVehicle.voltage}
                  </p>
                </div>
              </div>
            </div>

            <div className="text-center text-[10px] font-mono text-slate-500 pt-3 border-t border-slate-800">
              Synced with In-Vehicle OBD-II & GPS Telematics
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const FleetTrackingMap: React.FC = () => (
  <GoogleMapsProvider>
    <FleetTrackingMapInner />
  </GoogleMapsProvider>
);
