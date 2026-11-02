import React, { useState } from 'react';
import {
  Navigation,
  Truck,
  Sparkles,
  MapPin,
  CheckCircle2,
  Clock,
  Zap,
  Leaf,
  ChevronRight,
  AlertTriangle,
  Play,
  RotateCcw,
  Map as MapIcon,
  ListOrdered,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { OptimizedRoute, RouteStop, ZoneName } from '../types';
import { RouteOptimizationMap } from '../components/maps/RouteOptimizationMap';

export const RoutePlannerPage: React.FC = () => {
  const { bins, vehicles, routes, workers, showToast, collectBinNow } = useApp();

  const [selectedRouteId, setSelectedRouteId] = useState<string>(routes[0]?.id || 'rt-101');
  const [selectedZone, setSelectedZone] = useState<ZoneName>('Downtown Commercial');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(vehicles[0]?.id || 'veh-01');
  const [optimizing, setOptimizing] = useState<boolean>(false);
  const [plannerMode, setPlannerMode] = useState<'map' | 'timeline'>('map');

  const activeRoute = routes.find((r) => r.id === selectedRouteId) || routes[0];

  const handleOptimizeNewRoute = () => {
    setOptimizing(true);
    showToast('AI recalculating waypoint geometry & bin fill gradients...');

    setTimeout(() => {
      setOptimizing(false);
      showToast('Optimal collection route generated! 14.8 km with 64.2 kg CO₂ saved.');
    }, 1200);
  };

  const handleCompleteStop = (stopId: string, binId: string) => {
    collectBinNow(binId);
    showToast(`Waypoint stop verified! Bin emptied and logged.`);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-white tracking-tight">AI Route Optimization & Dispatch</h1>
            <span className="text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/30">
              MINIMAL CARBON WAYPOINTS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Dynamic heuristic routing prioritizing high-fill smart bins, traffic density, and zero-emission vehicles.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Mode Switcher */}
          <div className="flex items-center bg-slate-900 border border-slate-800 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setPlannerMode('map')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
                plannerMode === 'map'
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Multi-Stop Route Map</span>
            </button>
            <button
              onClick={() => setPlannerMode('timeline')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
                plannerMode === 'timeline'
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <ListOrdered className="w-3.5 h-3.5" />
              <span>Dispatch Queue</span>
            </button>
          </div>

          <button
            onClick={handleOptimizeNewRoute}
            disabled={optimizing}
            className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition active:scale-95 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>{optimizing ? 'Calculating...' : 'AI Quick-Optimize'}</span>
          </button>
        </div>
      </div>

      {plannerMode === 'map' ? (
        <RouteOptimizationMap />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Active Route Overview & Route Picker (lg:col-span-5) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Active Route Metrics Card */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-cyan-400 uppercase font-semibold">Current Journey</span>
                <h3 className="text-sm font-bold text-white mt-0.5">{activeRoute?.name}</h3>
              </div>
              <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-mono font-bold rounded uppercase border border-emerald-500/20">
                {activeRoute?.status}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-xl">
                <span className="text-[10px] font-mono text-slate-400">DISTANCE</span>
                <p className="text-base font-black text-white font-mono mt-0.5">{activeRoute?.distanceKm} km</p>
              </div>
              <div className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-xl">
                <span className="text-[10px] font-mono text-slate-400">EST. TIME</span>
                <p className="text-base font-black text-cyan-400 font-mono mt-0.5">{activeRoute?.estimatedMinutes} min</p>
              </div>
              <div className="bg-slate-950/70 border border-slate-800 p-2.5 rounded-xl">
                <span className="text-[10px] font-mono text-slate-400">CO₂ SAVED</span>
                <p className="text-base font-black text-emerald-400 font-mono mt-0.5">-{activeRoute?.co2SavingsKg} kg</p>
              </div>
            </div>

            {/* Vehicle & Operator Assignment */}
            <div className="p-3 bg-slate-950/50 rounded-xl border border-slate-800 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Assigned Vehicle:</span>
                <span className="font-semibold text-white flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{activeRoute?.vehicleName}</span>
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Fleet Specialist:</span>
                <span className="font-semibold text-white">{activeRoute?.driverName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Municipal Zone:</span>
                <span className="font-semibold text-emerald-400">{activeRoute?.zone}</span>
              </div>
            </div>
          </div>

          {/* Alternative Routes Selector */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
              Available Dispatch Paths
            </h4>

            {routes.map((rt) => (
              <div
                key={rt.id}
                onClick={() => setSelectedRouteId(rt.id)}
                className={`p-3 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                  rt.id === selectedRouteId
                    ? 'bg-emerald-950/40 border-emerald-500/50 shadow-md'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  <p className="text-xs font-bold text-white">{rt.name}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {rt.stopsCount} Waypoint Stops • {rt.distanceKm} km
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-500" />
              </div>
            ))}
          </div>
        </div>

        {/* Right: Sequential Stop-by-Stop Waypoint Tracker (lg:col-span-7) */}
        <div className="lg:col-span-7 bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Navigation className="w-4 h-4 text-emerald-400" />
                <span>Waypoint Sequence & Smart Bin Queue</span>
              </h3>
              <span className="text-xs font-mono text-slate-400">
                {activeRoute?.stops.filter((s) => s.status === 'collected').length} of {activeRoute?.stops.length} cleared
              </span>
            </div>

            {/* Waypoints Timeline List */}
            <div className="space-y-3">
              {activeRoute?.stops.map((stop, index) => {
                const targetBin = bins.find((b) => b.id === stop.binId);
                const currentFill = targetBin ? targetBin.fillLevel : stop.fillLevel;
                const isCleared = currentFill <= 10 || stop.status === 'collected';

                return (
                  <div
                    key={stop.id}
                    className={`p-3.5 rounded-xl border transition flex items-center justify-between gap-3 ${
                      isCleared
                        ? 'bg-slate-950/40 border-slate-800/60 text-slate-400 opacity-70'
                        : currentFill >= 85
                        ? 'bg-rose-950/20 border-rose-500/30 text-slate-200'
                        : 'bg-slate-950/80 border-slate-800 text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                          isCleared
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : currentFill >= 85
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {isCleared ? '✓' : index + 1}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">{stop.address}</span>
                          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                            {stop.binCode}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5 font-mono">
                          <span>Arrival: {stop.estimatedArrival}</span>
                          <span>•</span>
                          <span>Fill: {currentFill}%</span>
                        </p>
                      </div>
                    </div>

                    <div>
                      {isCleared ? (
                        <span className="text-[11px] font-mono text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Emptied</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => handleCompleteStop(stop.id, stop.binId)}
                          className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-lg transition active:scale-95 shadow-md shadow-emerald-500/10"
                        >
                          Confirm Pickup
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-3 bg-emerald-950/20 border border-emerald-500/20 rounded-xl mt-6 flex items-center justify-between text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <Leaf className="w-4 h-4 text-emerald-400" />
              <span>AI dynamic speed limits avoid high congestion idling</span>
            </div>
            <span className="font-mono text-emerald-400 font-bold">-18% Fuel Burn</span>
          </div>
        </div>
      </div>
      )}
    </div>
  );
};
