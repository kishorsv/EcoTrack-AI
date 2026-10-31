import React, { useState } from 'react';
import { SmartCityCanvas } from '../components/SmartCityCanvas';
import { useApp } from '../context/AppContext';
import { ZoneName } from '../types';
import {
  Layers,
  Sparkles,
  Truck,
  Trash2,
  Navigation,
  Activity,
  AlertTriangle,
  RotateCw,
  Search,
} from 'lucide-react';

export const SmartCityPage: React.FC = () => {
  const { bins, vehicles, selectedBinId, setSelectedBinId, collectBinNow, navigateTo } = useApp();
  const [selectedZone, setSelectedZone] = useState<ZoneName | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredBins = bins.filter((bin) => {
    const matchesZone = selectedZone === 'All' || bin.zone === selectedZone;
    const matchesSearch =
      bin.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bin.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesZone && matchesSearch;
  });

  const criticalCount = bins.filter((b) => b.fillLevel >= 85).length;
  const avgFill = Math.round(bins.reduce((acc, b) => acc + b.fillLevel, 0) / (bins.length || 1));

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-white tracking-tight">3D Smart City Command Center</h1>
            <span className="text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/30">
              HOLOGRAPHIC DIGITAL TWIN
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time IoT smart bins, urban transport grid, and sensor telemetry across municipal sectors.
          </p>
        </div>

        {/* Quick action buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigateTo('route-planner')}
            className="px-3.5 py-2 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition active:scale-95"
          >
            <Navigation className="w-4 h-4" />
            <span>Generate Optimal Route</span>
          </button>
          <button
            onClick={() => navigateTo('smart-bins')}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs rounded-xl border border-slate-700 transition"
          >
            Manage Bins ({bins.length})
          </button>
        </div>
      </div>

      {/* Main 3D Canvas Viewport */}
      <SmartCityCanvas
        bins={bins}
        vehicles={vehicles}
        selectedBinId={selectedBinId}
        onSelectBin={(id) => setSelectedBinId(id)}
        onEmptyBin={(id) => collectBinNow(id)}
      />

      {/* Bottom Control & Zone Filter Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Zone Filters & Bins List (lg:col-span-8) */}
        <div className="lg:col-span-8 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span>Municipal Sectors & Sensor Telemetry</span>
            </h3>

            {/* Search Input */}
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search bin ID or street..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Zone filter tabs */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {(
              [
                'All',
                'Downtown Commercial',
                'Tech Innovation Park',
                'Residential North',
                'Harbor Promenade',
                'Suburban District',
              ] as const
            ).map((zone) => (
              <button
                key={zone}
                onClick={() => setSelectedZone(zone)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  selectedZone === zone
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                    : 'bg-slate-950/60 text-slate-400 hover:text-white border border-slate-800/80'
                }`}
              >
                {zone}
              </button>
            ))}
          </div>

          {/* Interactive Bins Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-72 overflow-y-auto pr-1">
            {filteredBins.map((bin) => {
              const isSelected = bin.id === selectedBinId;
              const isCrit = bin.fillLevel >= 85;
              const isWarn = bin.fillLevel >= 70 && bin.fillLevel < 85;

              return (
                <div
                  key={bin.id}
                  onClick={() => setSelectedBinId(bin.id)}
                  className={`p-3 rounded-xl border transition cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-emerald-950/40 border-emerald-400 shadow-md shadow-emerald-500/10'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono text-emerald-400 font-bold">{bin.code}</span>
                      <p className="text-xs font-bold text-white truncate mt-0.5">{bin.name}</p>
                    </div>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-bold font-mono ${
                        isCrit
                          ? 'bg-rose-500/20 text-rose-400'
                          : isWarn
                          ? 'bg-amber-500/20 text-amber-400'
                          : 'bg-emerald-500/20 text-emerald-400'
                      }`}
                    >
                      {bin.fillLevel}%
                    </span>
                  </div>

                  <div className="mt-3 space-y-1">
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${
                          isCrit
                            ? 'bg-rose-500'
                            : isWarn
                            ? 'bg-amber-500'
                            : 'bg-emerald-500'
                        }`}
                        style={{ width: `${bin.fillLevel}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                      <span>{bin.wasteType}</span>
                      <span>{bin.temperature}°C</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Fleet & Telemetry Status (lg:col-span-4) */}
        <div className="lg:col-span-4 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Truck className="w-4 h-4 text-cyan-400" />
                <span>Autonomous Fleet Status</span>
              </h3>
              <span className="text-xs font-mono text-emerald-400 font-bold">98% Efficient</span>
            </div>

            <div className="space-y-3 mt-4">
              {vehicles.map((v) => (
                <div key={v.id} className="p-3 bg-slate-950/70 border border-slate-800/90 rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">{v.plate}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase font-semibold">
                      {v.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 truncate">{v.model}</p>
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-1">
                    <span>Driver: {v.assignedDriver}</span>
                    <span className="text-cyan-400 font-bold">Battery: {v.batteryOrFuel}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => navigateTo('route-planner')}
            className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold transition text-center"
          >
            Open Fleet Dispatch & Routes
          </button>
        </div>
      </div>
    </div>
  );
};
