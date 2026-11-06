import React, { useState, useEffect } from 'react';
import {
  Map,
  AdvancedMarker,
  InfoWindow,
  useMap,
} from '@vis.gl/react-google-maps';
import { GoogleMapsProvider } from './GoogleMapsProvider';
import { PlacesAutocompleteSearch } from './PlacesAutocompleteSearch';
import {
  MAP_ID,
  ATTRIBUTION_ID,
  SUPPORTED_CITIES,
} from '../../services/mapsConfig';
import { SmartBin } from '../../types';
import {
  Search,
  Compass,
  Navigation,
  Train,
  Bike,
  Camera,
  Layers,
  Sparkles,
  MapPin,
  ExternalLink,
  Target,
  Flame,
  Trash2,
  AlertTriangle,
  Battery,
  Thermometer,
} from 'lucide-react';

export interface CityExplorerMapProps {
  bins?: SmartBin[];
  selectedBinId?: string | null;
  onSelectBin?: (id: string) => void;
  onEmptyBin?: (id: string) => void;
  showHeatmap?: boolean;
  heatmapFilter?: 'all' | 'elevated' | 'critical';
}

interface LandmarkSpot {
  id: string;
  name: string;
  category: string;
  lat: number;
  lng: number;
  imageUrl: string;
  description: string;
}

const BERLIN_LANDMARKS: LandmarkSpot[] = [
  {
    id: 'spot-1',
    name: 'Brandenburger Tor',
    category: 'Historic Center',
    lat: 52.5163,
    lng: 13.3777,
    imageUrl:
      'https://images.unsplash.com/photo-1560969184-10fe8719e047?auto=format&fit=crop&w=300&q=80',
    description: 'Iconic 18th-century neoclassical monument in Mitte.',
  },
  {
    id: 'spot-2',
    name: 'Berliner Dom',
    category: 'Museum Island',
    lat: 52.519,
    lng: 13.401,
    imageUrl:
      'https://images.unsplash.com/photo-1599946347371-68eb71b16afc?auto=format&fit=crop&w=300&q=80',
    description: 'Monumental 19th-century church with distinctive dome.',
  },
  {
    id: 'spot-3',
    name: 'Reichstag Building',
    category: 'Federal District',
    lat: 52.5186,
    lng: 13.3761,
    imageUrl:
      'https://images.unsplash.com/photo-1587330979470-3595ac045ab0?auto=format&fit=crop&w=300&q=80',
    description: 'Historic seat of the Bundestag with glass dome.',
  },
  {
    id: 'spot-4',
    name: 'Gendarmenmarkt Plaza',
    category: 'Cultural Hub',
    lat: 52.5136,
    lng: 13.3927,
    imageUrl:
      'https://images.unsplash.com/photo-1566404791232-af9fe0ae8f8b?auto=format&fit=crop&w=300&q=80',
    description: 'Picturesque square with the Concert Hall & twin cathedrals.',
  },
  {
    id: 'spot-5',
    name: 'Checkpoint Charlie',
    category: 'Memorial',
    lat: 52.5076,
    lng: 13.3904,
    imageUrl:
      'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=300&q=80',
    description: 'Cold War crossing point and historical museum.',
  },
  {
    id: 'spot-6',
    name: 'Berlin Potsdamer Platz',
    category: 'Modern District',
    lat: 52.5096,
    lng: 13.3759,
    imageUrl:
      'https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=300&q=80',
    description: 'Dynamic commercial zone with sustainable architecture.',
  },
];

const CityExplorerController: React.FC<{
  selectedSpot: LandmarkSpot | null;
  selectedBin: SmartBin | null;
  defaultCenter: { lat: number; lng: number };
}> = ({ selectedSpot, selectedBin, defaultCenter }) => {
  const map = useMap();

  React.useEffect(() => {
    if (!map) return;
    if (selectedBin && selectedBin.latitude && selectedBin.longitude) {
      map.panTo({ lat: selectedBin.latitude, lng: selectedBin.longitude });
      map.setZoom(16);
    } else if (selectedSpot) {
      map.panTo({ lat: selectedSpot.lat, lng: selectedSpot.lng });
      map.setZoom(16);
      map.setTilt(45);
    } else {
      map.panTo(defaultCenter);
    }
  }, [map, selectedSpot, selectedBin, defaultCenter]);

  return null;
};

const GoogleMapsHeatmapController: React.FC<{
  bins: SmartBin[];
  showHeatmap: boolean;
  heatmapFilter: 'all' | 'elevated' | 'critical';
}> = ({ bins, showHeatmap, heatmapFilter }) => {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    const g = (window as any).google;
    if (!g || !g.maps) return;

    if (!showHeatmap || bins.length === 0) return;

    const filtered = bins.filter((bin) => {
      if (!bin.latitude || !bin.longitude) return false;
      if (heatmapFilter === 'critical') return bin.fillLevel >= 85;
      if (heatmapFilter === 'elevated') return bin.fillLevel >= 70;
      return true;
    });

    if (filtered.length === 0) return;

    const createdCircles: any[] = [];

    filtered.forEach((b) => {
      const center = { lat: b.latitude, lng: b.longitude };
      const isCrit = b.fillLevel >= 85;
      const isElev = b.fillLevel >= 70 && b.fillLevel < 85;

      const primaryColor = isCrit ? '#ef4444' : isElev ? '#f59e0b' : '#10b981';
      const outerColor = isCrit ? '#b91c1c' : isElev ? '#d97706' : '#06b6d4';

      // 1. Core Thermal Zone
      const innerCircle = new g.maps.Circle({
        strokeColor: primaryColor,
        strokeOpacity: 0.8,
        strokeWeight: isCrit ? 1.5 : 1,
        fillColor: primaryColor,
        fillOpacity: isCrit ? 0.5 : isElev ? 0.4 : 0.28,
        map,
        center,
        radius: isCrit ? 55 : isElev ? 45 : 35,
        clickable: false,
      });
      createdCircles.push(innerCircle);

      // 2. Mid Dispersion Zone
      const midCircle = new g.maps.Circle({
        strokeColor: primaryColor,
        strokeOpacity: 0,
        strokeWeight: 0,
        fillColor: primaryColor,
        fillOpacity: isCrit ? 0.25 : isElev ? 0.18 : 0.12,
        map,
        center,
        radius: isCrit ? 110 : isElev ? 85 : 65,
        clickable: false,
      });
      createdCircles.push(midCircle);

      // 3. Outer Spillover Hazard Halo
      const outerCircle = new g.maps.Circle({
        strokeColor: outerColor,
        strokeOpacity: 0,
        strokeWeight: 0,
        fillColor: outerColor,
        fillOpacity: isCrit ? 0.12 : isElev ? 0.08 : 0.05,
        map,
        center,
        radius: isCrit ? 180 : isElev ? 135 : 100,
        clickable: false,
      });
      createdCircles.push(outerCircle);
    });

    return () => {
      createdCircles.forEach((circle) => circle.setMap(null));
    };
  }, [map, bins, showHeatmap, heatmapFilter]);

  return null;
};

export const CityExplorerMapInner: React.FC<CityExplorerMapProps> = ({
  bins = [],
  selectedBinId,
  onSelectBin,
  onEmptyBin,
  showHeatmap = true,
  heatmapFilter = 'all',
}) => {
  const [selectedSpot, setSelectedSpot] = useState<LandmarkSpot | null>(null);
  const [activeBinId, setActiveBinId] = useState<string | null>(selectedBinId || null);
  const [searchedLocation, setSearchedLocation] = useState<{
    name: string;
    formattedAddress: string;
    lat: number;
    lng: number;
  } | null>(null);
  const [mapTypeId, setMapTypeId] = useState<'hybrid' | 'satellite' | 'roadmap'>(
    'hybrid'
  );

  useEffect(() => {
    if (selectedBinId) {
      setActiveBinId(selectedBinId);
    }
  }, [selectedBinId]);

  const activeBin = bins.find((b) => b.id === (activeBinId || selectedBinId));
  const defaultCenter = bins[0] && bins[0].latitude && bins[0].longitude
    ? { lat: bins[0].latitude, lng: bins[0].longitude }
    : { lat: 37.7749, lng: -122.4194 };

  return (
    <div className="w-full h-[660px] bg-[#070b14] border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col relative">
      {/* Top Left: Places Autocomplete & Transit Navigation Box (Faithful to Screenshot 9) */}
      <div className="absolute top-4 left-4 z-20 w-84 bg-slate-900/95 backdrop-blur-md border border-slate-700/80 rounded-2xl p-3.5 shadow-2xl space-y-2.5">
        <PlacesAutocompleteSearch
          onPlaceSelect={(place) => {
            setSearchedLocation(place);
            setSelectedSpot(null);
          }}
          placeholder="Search any place, city, or street..."
        />

        {/* Quick Recent Search / Suggested Queries */}
        <div className="space-y-1 text-[11px] text-slate-400">
          <p
            onClick={() => {
              setSearchedLocation({
                name: 'Paddington Station',
                formattedAddress: 'Praed St, London, United Kingdom',
                lat: 51.5154,
                lng: -0.1755,
              });
              setSelectedSpot(null);
            }}
            className="flex items-center gap-1.5 px-1 py-0.5 hover:text-cyan-300 cursor-pointer truncate transition"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
            <span>Paddington Station, Praed St, London</span>
          </p>
          <p
            onClick={() => {
              setSearchedLocation({
                name: 'Victoria House',
                formattedAddress: 'Southampton Row, London, United Kingdom',
                lat: 51.5204,
                lng: -0.1215,
              });
              setSelectedSpot(null);
            }}
            className="flex items-center gap-1.5 px-1 py-0.5 hover:text-cyan-300 cursor-pointer truncate transition"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
            <span>Victoria House, Southampton Row</span>
          </p>
        </div>

        {/* Route / Transit Button bar */}
        <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs">
          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Google Places Autocomplete</span>
          </div>
          <button
            onClick={() => {
              if (searchedLocation) {
                alert(`Routing activated to: ${searchedLocation.formattedAddress}`);
              } else {
                alert('Select or search a location first using the Autocomplete bar above.');
              }
            }}
            className="px-2.5 py-1 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 font-bold rounded-lg border border-cyan-500/30 text-[11px] flex items-center gap-1 transition"
          >
            <Navigation className="w-3 h-3" />
            <span>Routenplaner</span>
          </button>
        </div>
      </div>

      {/* Top Right: Layer & Tilt Switcher */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-1 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 p-1.5 rounded-xl shadow-xl text-xs">
        <button
          onClick={() => setMapTypeId('hybrid')}
          className={`px-2.5 py-1 rounded text-[11px] font-semibold transition ${
            mapTypeId === 'hybrid'
              ? 'bg-cyan-500 text-slate-950 font-bold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Aerial 45°
        </button>
        <button
          onClick={() => setMapTypeId('satellite')}
          className={`px-2.5 py-1 rounded text-[11px] font-semibold transition ${
            mapTypeId === 'satellite'
              ? 'bg-cyan-500 text-slate-950 font-bold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Satellite
        </button>
        <button
          onClick={() => setMapTypeId('roadmap')}
          className={`px-2.5 py-1 rounded text-[11px] font-semibold transition ${
            mapTypeId === 'roadmap'
              ? 'bg-cyan-500 text-slate-950 font-bold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Roads
        </button>
      </div>

      {/* Main Map */}
      <div className="flex-1 w-full h-full">
        <Map
          mapId={MAP_ID}
          defaultCenter={{ lat: 52.52, lng: 13.405 }}
          defaultZoom={14}
          mapTypeId={mapTypeId}
          gestureHandling="greedy"
          disableDefaultUI={false}
          className="w-full h-full"
          internalUsageAttributionIds={[ATTRIBUTION_ID]}
        >
          <CityExplorerController
            selectedSpot={selectedSpot}
            selectedBin={activeBin || null}
            defaultCenter={defaultCenter}
          />

          {/* Google Maps Heatmap Layer */}
          <GoogleMapsHeatmapController
            bins={bins}
            showHeatmap={showHeatmap}
            heatmapFilter={heatmapFilter}
          />

          {/* Render Smart Bins with Thermal Hazard Halos and Overflow Indicators */}
          {bins.map((bin) => {
            if (!bin.latitude || !bin.longitude) return null;
            if (heatmapFilter === 'critical' && bin.fillLevel < 85) return null;
            if (heatmapFilter === 'elevated' && bin.fillLevel < 70) return null;

            const isSelected = activeBin?.id === bin.id;
            const isCrit = bin.fillLevel >= 85;
            const isElev = bin.fillLevel >= 70 && bin.fillLevel < 85;

            return (
              <AdvancedMarker
                key={bin.id}
                position={{ lat: bin.latitude, lng: bin.longitude }}
                onClick={() => {
                  setActiveBinId(bin.id);
                  if (onSelectBin) onSelectBin(bin.id);
                  setSelectedSpot(null);
                }}
                title={`${bin.code} (${bin.fillLevel}%)`}
              >
                <div className="relative group cursor-pointer transition-transform duration-200 hover:scale-110">
                  {/* Dynamic Glowing Thermal Halo when Heatmap is Active */}
                  {showHeatmap && (
                    <div
                      className={`absolute -inset-4 rounded-full pointer-events-none blur-sm transition-opacity duration-300 ${
                        isCrit
                          ? 'bg-rose-500/50 animate-pulse'
                          : isElev
                          ? 'bg-amber-500/40'
                          : 'bg-emerald-500/30'
                      }`}
                    />
                  )}
                  {showHeatmap && isCrit && (
                    <span className="absolute -inset-6 rounded-full bg-rose-500/30 animate-ping pointer-events-none" />
                  )}

                  <div
                    className={`relative px-2.5 py-1 rounded-xl flex items-center gap-1.5 text-xs font-bold shadow-2xl border transition-all ${
                      isSelected
                        ? 'bg-white text-slate-950 border-cyan-400 ring-2 ring-cyan-400 scale-110'
                        : isCrit
                        ? 'bg-rose-950/90 text-rose-300 border-rose-500 shadow-rose-500/30'
                        : isElev
                        ? 'bg-amber-950/90 text-amber-300 border-amber-500 shadow-amber-500/20'
                        : 'bg-slate-950/90 text-emerald-300 border-emerald-500/60'
                    }`}
                  >
                    {isCrit ? (
                      <Flame className="w-3.5 h-3.5 text-rose-400 animate-bounce" />
                    ) : isElev ? (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    <span className="font-mono text-[11px]">{bin.fillLevel}%</span>
                    <span className="hidden sm:inline text-[10px] opacity-80">{bin.code}</span>
                  </div>
                </div>
              </AdvancedMarker>
            );
          })}

          {/* Smart Bin InfoWindow */}
          {activeBin && activeBin.latitude && activeBin.longitude && (
            <InfoWindow
              position={{ lat: activeBin.latitude, lng: activeBin.longitude }}
              onCloseClick={() => {
                setActiveBinId(null);
                if (onSelectBin) onSelectBin('');
              }}
              headerDisabled
            >
              <div className="p-3 min-w-[240px] max-w-[280px] bg-slate-950 text-white rounded-xl border border-slate-800 shadow-2xl font-sans">
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-800">
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    {activeBin.code}
                  </span>
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                      activeBin.fillLevel >= 85
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                        : activeBin.fillLevel >= 70
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    }`}
                  >
                    {activeBin.fillLevel}% Capacity
                  </span>
                </div>

                <h4 className="text-xs font-bold text-white mt-2 leading-tight">
                  {activeBin.name}
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {activeBin.location} • <span className="text-cyan-400">{activeBin.zone}</span>
                </p>

                {/* Overflow Risk Telemetry Note */}
                <div
                  className={`mt-2 p-2 rounded-lg text-[10px] font-mono border ${
                    activeBin.fillLevel >= 85
                      ? 'bg-rose-950/60 border-rose-500/40 text-rose-200'
                      : activeBin.fillLevel >= 70
                      ? 'bg-amber-950/60 border-amber-500/40 text-amber-200'
                      : 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                  }`}
                >
                  <div className="font-bold">
                    {activeBin.fillLevel >= 85
                      ? '🚨 CRITICAL OVERFLOW ZONE'
                      : activeBin.fillLevel >= 70
                      ? '⚠️ ELEVATED SPILLOVER RISK'
                      : '✅ STABLE / NORMAL'}
                  </div>
                  <div className="text-[9px] opacity-80 mt-0.5">
                    {activeBin.fillLevel >= 85
                      ? 'Est. overflow in < 1.5 hrs. Urgent collection required.'
                      : activeBin.fillLevel >= 70
                      ? 'Est. overflow in 2-4 hrs. Add to next collection cycle.'
                      : 'Well within operating threshold.'}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5 mt-2 py-1.5 border-t border-slate-800 text-[10px] font-mono text-slate-400">
                  <div className="flex items-center gap-1">
                    <Thermometer className="w-3 h-3 text-amber-400" />
                    <span>{activeBin.temperature}°C</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Battery className="w-3 h-3 text-emerald-400" />
                    <span>{activeBin.batteryLevel}% Bat</span>
                  </div>
                </div>

                {onEmptyBin && (
                  <button
                    onClick={() => {
                      onEmptyBin(activeBin.id);
                    }}
                    className="w-full mt-2.5 py-1.5 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold rounded-lg text-xs shadow-md transition active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Dispatch Pickup Now</span>
                  </button>
                )}
              </div>
            </InfoWindow>
          )}

          {/* Landmarks for Berlin / International exploring */}
          {bins.length === 0 && BERLIN_LANDMARKS.map((spot) => {
            const isSelected = selectedSpot?.id === spot.id;
            return (
              <AdvancedMarker
                key={spot.id}
                position={{ lat: spot.lat, lng: spot.lng }}
                onClick={() => setSelectedSpot(spot)}
                title={spot.name}
              >
                <div className="cursor-pointer group transition-transform duration-200 hover:scale-125">
                  <div
                    className={`px-2 py-1 rounded-lg flex items-center gap-1.5 text-xs font-bold shadow-xl border ${
                      isSelected
                        ? 'bg-cyan-500 text-slate-950 border-white ring-2 ring-cyan-400 scale-110'
                        : 'bg-slate-950/90 text-white border-cyan-500/50'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5 text-amber-400" />
                    <span>{spot.name}</span>
                  </div>
                </div>
              </AdvancedMarker>
            );
          })}

          {selectedSpot && (
            <InfoWindow
              position={{ lat: selectedSpot.lat, lng: selectedSpot.lng }}
              onCloseClick={() => setSelectedSpot(null)}
              headerDisabled
            >
              <div className="p-2 min-w-[220px] max-w-[260px] bg-slate-950 text-white rounded-xl border border-slate-800 shadow-2xl">
                <span className="text-[10px] font-mono text-cyan-400 uppercase">
                  {selectedSpot.category}
                </span>
                <h4 className="text-xs font-bold text-white mt-1">
                  {selectedSpot.name}
                </h4>
                <p className="text-[11px] text-slate-400 mt-1">
                  {selectedSpot.description}
                </p>
              </div>
            </InfoWindow>
          )}

          {/* Searched Location Dropped Pin & Telemetry */}
          {searchedLocation && (
            <>
              <AdvancedMarker
                position={{ lat: searchedLocation.lat, lng: searchedLocation.lng }}
                title={searchedLocation.name}
              >
                <div className="relative group cursor-pointer transition-transform duration-200 hover:scale-125">
                  <span className="absolute -inset-2 rounded-full bg-cyan-400/40 animate-ping" />
                  <div className="relative w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-600 to-emerald-500 border-2 border-white shadow-xl flex items-center justify-center text-slate-950">
                    <Target className="w-4 h-4 text-white" />
                  </div>
                </div>
              </AdvancedMarker>

              <InfoWindow
                position={{ lat: searchedLocation.lat, lng: searchedLocation.lng }}
                onCloseClick={() => setSearchedLocation(null)}
                headerDisabled
              >
                <div className="p-2.5 min-w-[240px] max-w-[280px] bg-slate-950 text-white rounded-xl border border-slate-800 shadow-2xl font-sans">
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-800">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                      SEARCHED PLACE
                    </span>
                    <span className="text-[10px] font-mono text-emerald-400">
                      GPS LOCKED
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-white mt-2 leading-tight">
                    {searchedLocation.name}
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {searchedLocation.formattedAddress}
                  </p>

                  <div className="mt-2.5 pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>COORDINATES:</span>
                    <span className="text-cyan-400">
                      {searchedLocation.lat.toFixed(4)}, {searchedLocation.lng.toFixed(4)}
                    </span>
                  </div>
                </div>
              </InfoWindow>
            </>
          )}
        </Map>
      </div>

      {/* Bottom Horizontal Photo Carousel (Recreating Screenshot 9 Bottom Bar) */}
      <div className="bg-[#050811] border-t border-slate-800/80 p-2 shrink-0 z-20">
        <div className="flex items-center justify-between px-3 py-1 text-xs">
          <span className="font-mono text-[11px] text-slate-400 flex items-center gap-1.5">
            <Camera className="w-3.5 h-3.5 text-cyan-400" />
            <span>Erkunden: Berlin Smart City Hubs & Facilities</span>
          </span>
          <span className="text-[10px] font-mono text-slate-500">
            {BERLIN_LANDMARKS.length} Highlights
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto py-1 px-2 scrollbar-thin">
          {BERLIN_LANDMARKS.map((spot) => {
            const isSelected = selectedSpot?.id === spot.id;
            return (
              <div
                key={spot.id}
                onClick={() => setSelectedSpot(spot)}
                className={`relative w-36 h-20 rounded-xl overflow-hidden cursor-pointer shrink-0 border-2 transition-all group ${
                  isSelected
                    ? 'border-cyan-400 ring-2 ring-cyan-500/40 scale-105'
                    : 'border-slate-800 hover:border-slate-600 opacity-80 hover:opacity-100'
                }`}
              >
                <img
                  src={spot.imageUrl}
                  alt={spot.name}
                  className="w-full h-full object-cover transition duration-300 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent p-2 flex flex-col justify-end">
                  <span className="text-[10px] font-bold text-white truncate drop-shadow">
                    {spot.name}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const CityExplorerMap: React.FC<CityExplorerMapProps> = (props) => (
  <GoogleMapsProvider>
    <CityExplorerMapInner {...props} />
  </GoogleMapsProvider>
);
