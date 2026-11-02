import React, { useState } from 'react';
import {
  Truck,
  Battery,
  Fuel,
  Activity,
  Gauge,
  CheckCircle2,
  Wrench,
  ShieldCheck,
  Search,
  Map as MapIcon,
  LayoutGrid,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FleetTrackingMap } from '../components/maps/FleetTrackingMap';

export const FleetPage: React.FC = () => {
  const { vehicles, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'map' | 'grid'>('map');

  const filtered = vehicles.filter(
    (v) =>
      v.plate.toLowerCase().includes(search.toLowerCase()) ||
      v.model.toLowerCase().includes(search.toLowerCase()) ||
      v.assignedDriver.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-white tracking-tight">Zero-Emission & Autonomous Fleet</h1>
            <span className="text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/30">
              FLEET TELEMETRY
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Electric compactors, autonomous urban pods, and rapid response units with real-time GPS telemetry.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-900 border border-slate-800 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setViewMode('map')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
                viewMode === 'map'
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Live GPS Map</span>
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
                viewMode === 'grid'
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Fleet Cards</span>
            </button>
          </div>

          <div className="relative w-full sm:w-60">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search vehicle plate..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>
      </div>

      {/* Main View: Live GPS Telemetry Map vs Cards Grid */}
      {viewMode === 'map' ? (
        <FleetTrackingMap />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {filtered.map((vehicle) => {
          const isBattery = vehicle.type.includes('Electric') || vehicle.type.includes('Autonomous');
          return (
            <div
              key={vehicle.id}
              className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-slate-700 transition shadow-lg"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">
                    {vehicle.plate}
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 uppercase font-semibold">
                    {vehicle.status}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white truncate">{vehicle.model}</h3>
                    <p className="text-[11px] text-slate-400">{vehicle.type}</p>
                  </div>
                </div>

                <div className="space-y-2 mt-4 pt-4 border-t border-slate-800/80 text-xs">
                  {/* Energy bar */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1">
                      <span className="flex items-center gap-1">
                        {isBattery ? <Battery className="w-3.5 h-3.5 text-emerald-400" /> : <Fuel className="w-3.5 h-3.5 text-amber-400" />}
                        <span>State of Charge:</span>
                      </span>
                      <span className="text-white font-bold">{vehicle.batteryOrFuel}%</span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-emerald-500 to-cyan-400 h-full"
                        style={{ width: `${vehicle.batteryOrFuel}%` }}
                      />
                    </div>
                  </div>

                  {/* Load bar */}
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1">
                      <span>Payload Weight:</span>
                      <span className="text-white font-bold">
                        {vehicle.currentLoad} / {vehicle.capacityTons} Tons
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-cyan-500 h-full"
                        style={{ width: `${(vehicle.currentLoad / vehicle.capacityTons) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 space-y-1">
                <div className="flex items-center justify-between">
                  <span>Driver:</span>
                  <span className="font-semibold text-slate-200">{vehicle.assignedDriver}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Active Speed:</span>
                  <span className="font-mono text-emerald-400 font-bold">{vehicle.speedKmh} km/h</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
};
