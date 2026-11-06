import React, { useState, useMemo } from 'react';
import { SmartCityCanvas } from '../components/SmartCityCanvas';
import { useApp } from '../context/AppContext';
import { ZoneName, SmartBin } from '../types';
import {
  Layers,
  Sparkles,
  Truck,
  Trash2,
  Navigation,
  Activity,
  RotateCw,
  Search,
  Box,
  Globe,
  Flame,
  AlertTriangle,
  Zap,
  ShieldAlert,
  CheckCircle2,
  TrendingUp,
  Info,
} from 'lucide-react';
import { CityExplorerMap } from '../components/maps/CityExplorerMap';

export const SmartCityPage: React.FC = () => {
  const { bins, vehicles, selectedBinId, setSelectedBinId, collectBinNow, updateBin, navigateTo, showToast } = useApp();
  const [selectedZone, setSelectedZone] = useState<ZoneName | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [twinMode, setTwinMode] = useState<'3d' | 'satellite'>('3d');
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);
  const [heatmapFilter, setHeatmapFilter] = useState<'all' | 'elevated' | 'critical'>('all');
  const [heatmapOpacity, setHeatmapOpacity] = useState<number>(0.8);

  const filteredBins = useMemo(() => {
    return bins.filter((bin) => {
      const matchesZone = selectedZone === 'All' || bin.zone === selectedZone;
      const matchesSearch =
        bin.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        bin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        bin.location.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesZone && matchesSearch;
    });
  }, [bins, selectedZone, searchQuery]);

  const criticalBins = useMemo(() => bins.filter((b) => b.fillLevel >= 85), [bins]);
  const elevatedBins = useMemo(() => bins.filter((b) => b.fillLevel >= 70 && b.fillLevel < 85), [bins]);
  const safeBins = useMemo(() => bins.filter((b) => b.fillLevel < 70), [bins]);
  const avgFill = Math.round(bins.reduce((acc, b) => acc + b.fillLevel, 0) / (bins.length || 1));

  // Municipal Zone Vulnerability Analysis
  const zoneStats = useMemo(() => {
    const zones: ZoneName[] = [
      'Downtown Commercial',
      'Tech Innovation Park',
      'Residential North',
      'Harbor Promenade',
      'Suburban District',
    ];

    return zones.map((z) => {
      const zoneBins = bins.filter((b) => b.zone === z);
      const zoneAvg = zoneBins.length
        ? Math.round(zoneBins.reduce((a, b) => a + b.fillLevel, 0) / zoneBins.length)
        : 0;
      const critCount = zoneBins.filter((b) => b.fillLevel >= 85).length;
      const elevCount = zoneBins.filter((b) => b.fillLevel >= 70 && b.fillLevel < 85).length;
      const riskLevel: 'Critical' | 'Elevated' | 'Normal' =
        critCount > 0 || zoneAvg >= 80 ? 'Critical' : elevCount > 0 || zoneAvg >= 65 ? 'Elevated' : 'Normal';

      return {
        zone: z,
        count: zoneBins.length,
        avgFill: zoneAvg,
        critCount,
        elevCount,
        riskLevel,
      };
    });
  }, [bins]);

  // Simulate an IoT sensor spike to demonstrate real-time heatmap expansion
  const handleSimulateIoTSpike = async () => {
    const targetBin = bins.find((b) => b.fillLevel < 80) || bins[0];
    if (targetBin) {
      const newFill = Math.min(98, targetBin.fillLevel + 22);
      await updateBin(targetBin.id, {
        fillLevel: newFill,
        temperature: Math.round(targetBin.temperature + 3.5),
        status: newFill >= 85 ? 'critical' : 'warning',
      });
      showToast(`⚡ IoT Telemetry Spike: ${targetBin.code} fill surged to ${newFill}%! Heatmap expanded.`);
    }
  };

  // Immediate collective mitigation
  const handleEmptyAllCritical = async () => {
    if (criticalBins.length === 0) {
      showToast('No bins currently at critical overflow levels.');
      return;
    }
    for (const b of criticalBins) {
      await collectBinNow(b.id);
    }
    showToast(`🧹 Priority Fleet Dispatch: Emptied ${criticalBins.length} critical overflow bins.`);
  };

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
            {showHeatmap && (
              <span className="text-[10px] font-mono font-bold bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded border border-rose-500/40 flex items-center gap-1 animate-pulse">
                <Flame className="w-3 h-3 text-rose-400" />
                OVERFLOW HEATMAP ACTIVE
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time IoT smart bins, urban transport grid, and sensor telemetry across municipal sectors.
          </p>
        </div>

        {/* Mode Switcher, Heatmap Toggle, and action buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Heatmap Layer Toggle */}
          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-lg ${
              showHeatmap
                ? 'bg-gradient-to-r from-rose-500 via-rose-600 to-amber-500 text-white shadow-rose-500/25 ring-1 ring-rose-400'
                : 'bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800'
            }`}
            title="Toggle potential waste overflow thermal density heatmap overlay"
          >
            <Flame className={`w-3.5 h-3.5 ${showHeatmap ? 'text-amber-200 animate-bounce' : 'text-slate-400'}`} />
            <span>Heatmap Overlay: {showHeatmap ? 'ON' : 'OFF'}</span>
          </button>

          {/* 3D vs Aerial Map Switcher */}
          <div className="flex items-center bg-slate-900 border border-slate-800 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setTwinMode('3d')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
                twinMode === '3d'
                  ? 'bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>3D Hologram Twin</span>
            </button>
            <button
              onClick={() => setTwinMode('satellite')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
                twinMode === 'satellite'
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Aerial Satellite Map</span>
            </button>
          </div>

          <button
            onClick={() => navigateTo('route-planner')}
            className="px-3.5 py-2 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition active:scale-95 cursor-pointer"
          >
            <Navigation className="w-4 h-4" />
            <span>Optimal Route</span>
          </button>
        </div>
      </div>

      {/* Waste Overflow Heatmap Intelligence & Telemetry Hub */}
      {showHeatmap && (
        <div className="bg-gradient-to-r from-rose-950/40 via-slate-900/80 to-amber-950/30 border border-rose-500/30 rounded-2xl p-4 shadow-2xl backdrop-blur-md">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Left: Summary Metrics */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-400">
                  <Flame className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-rose-400 font-bold">
                    Potential Overflow Intelligence
                  </div>
                  <div className="text-sm font-extrabold text-white flex items-center gap-2">
                    <span>{criticalBins.length} Critical Hotspots</span>
                    <span className="text-slate-500">•</span>
                    <span className="text-amber-400 text-xs font-normal">{elevatedBins.length} Imminent (&ge;70%)</span>
                  </div>
                </div>
              </div>

              {/* Thermal Risk Badges */}
              <div className="hidden sm:flex items-center gap-2 border-l border-slate-800 pl-4 text-xs font-mono">
                <span className="px-2 py-1 rounded-lg bg-rose-500/20 border border-rose-500/40 text-rose-300 flex items-center gap-1.5 font-bold">
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  &ge;85% Red Hotspot ({criticalBins.length})
                </span>
                <span className="px-2 py-1 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 flex items-center gap-1.5 font-bold">
                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                  70-84% Elevated ({elevatedBins.length})
                </span>
                <span className="px-2 py-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 flex items-center gap-1.5 font-bold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  &lt;70% Safe ({safeBins.length})
                </span>
              </div>
            </div>

            {/* Right: Interactive Sensitivity Filters & Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center bg-slate-950/80 p-1 rounded-xl border border-slate-800 text-xs">
                <span className="px-2 text-[10px] font-mono text-slate-500 uppercase">Threshold:</span>
                <button
                  onClick={() => setHeatmapFilter('all')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                    heatmapFilter === 'all'
                      ? 'bg-rose-500 text-white font-bold shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  All Density
                </button>
                <button
                  onClick={() => setHeatmapFilter('elevated')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                    heatmapFilter === 'elevated'
                      ? 'bg-amber-500 text-slate-950 font-bold shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  &ge;70% Risk
                </button>
                <button
                  onClick={() => setHeatmapFilter('critical')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                    heatmapFilter === 'critical'
                      ? 'bg-rose-600 text-white font-bold shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  &ge;85% Critical
                </button>
              </div>

              {/* Simulation button */}
              <button
                onClick={handleSimulateIoTSpike}
                className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 font-mono text-[11px] rounded-xl border border-amber-500/30 flex items-center gap-1.5 transition active:scale-95 cursor-pointer"
                title="Simulate sudden IoT waste influx on smart bins"
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Simulate IoT Spike</span>
              </button>

              {/* Quick empty critical */}
              {criticalBins.length > 0 && (
                <button
                  onClick={handleEmptyAllCritical}
                  className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] rounded-xl shadow-md transition active:scale-95 flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Mitigate Critical ({criticalBins.length})</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Viewport: 3D Holographic Twin vs Photorealistic Aerial Google Maps */}
      {twinMode === '3d' ? (
        <SmartCityCanvas
          bins={bins}
          vehicles={vehicles}
          selectedBinId={selectedBinId}
          onSelectBin={(id) => setSelectedBinId(id)}
          onEmptyBin={(id) => collectBinNow(id)}
          showHeatmap={showHeatmap}
          heatmapFilter={heatmapFilter}
          heatmapOpacity={heatmapOpacity}
          onToggleHeatmap={() => setShowHeatmap(!showHeatmap)}
        />
      ) : (
        <CityExplorerMap
          bins={bins}
          selectedBinId={selectedBinId}
          onSelectBin={(id) => setSelectedBinId(id)}
          onEmptyBin={(id) => collectBinNow(id)}
          showHeatmap={showHeatmap}
          heatmapFilter={heatmapFilter}
        />
      )}

      {/* Municipal Sectors Vulnerability & Risk Rating Grid */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-rose-400" />
              <span>Municipal Sectors: Waste Overflow Vulnerability Matrix</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Aggregated IoT telemetry assessing live capacity pressure and spillover risk across urban districts.
            </p>
          </div>

          <div className="text-xs font-mono text-slate-400 flex items-center gap-2">
            <span>City-Wide Average Fill:</span>
            <span
              className={`font-bold px-2 py-0.5 rounded ${
                avgFill >= 75
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  : avgFill >= 60
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              }`}
            >
              {avgFill}%
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {zoneStats.map((zs) => {
            const isSelected = selectedZone === zs.zone;
            const isCritZone = zs.riskLevel === 'Critical';
            const isElevZone = zs.riskLevel === 'Elevated';

            return (
              <div
                key={zs.zone}
                onClick={() => setSelectedZone(isSelected ? 'All' : zs.zone)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-slate-800/90 border-cyan-400 ring-2 ring-cyan-500/30 shadow-lg'
                    : isCritZone
                    ? 'bg-rose-950/20 border-rose-500/30 hover:border-rose-400/60'
                    : isElevZone
                    ? 'bg-amber-950/20 border-amber-500/30 hover:border-amber-400/60'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded uppercase ${
                        isCritZone
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : isElevZone
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      }`}
                    >
                      {zs.riskLevel} Risk
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">{zs.count} Bins</span>
                  </div>

                  <h4 className="text-xs font-bold text-white mt-2 truncate" title={zs.zone}>
                    {zs.zone}
                  </h4>
                </div>

                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-slate-400">Avg Fill</span>
                    <span
                      className={`font-bold ${
                        isCritZone ? 'text-rose-400' : isElevZone ? 'text-amber-400' : 'text-emerald-400'
                      }`}
                    >
                      {zs.avgFill}%
                    </span>
                  </div>

                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${
                        isCritZone ? 'bg-rose-500' : isElevZone ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${zs.avgFill}%` }}
                    />
                  </div>

                  <div className="text-[10px] font-mono text-slate-500 flex justify-between pt-0.5">
                    <span>Hotspots: {zs.critCount}</span>
                    <span className="text-cyan-400 underline">{isSelected ? 'Active Filter' : 'Filter Zone'}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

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
                      : isCrit
                      ? 'bg-rose-950/20 border-rose-500/40 hover:border-rose-400'
                      : isWarn
                      ? 'bg-amber-950/20 border-amber-500/40 hover:border-amber-400'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono text-emerald-400 font-bold">{bin.code}</span>
                        {isCrit && (
                          <span className="text-[9px] font-mono px-1 py-0.2 rounded bg-rose-500/30 text-rose-300 font-bold border border-rose-500/50 animate-pulse">
                            HOTSPOT
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-bold text-white truncate mt-0.5">{bin.name}</p>
                    </div>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-bold font-mono ${
                        isCrit
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : isWarn
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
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
