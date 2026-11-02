import React, { useState } from 'react';
import {
  Trash2,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Battery,
  Thermometer,
  Layers,
  MapPin,
  X,
  Edit2,
  Map,
  Table as TableIcon,
  LayoutGrid,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SmartBin, WasteType, ZoneName, BinStatus } from '../types';
import { SmartBinsGoogleMap } from '../components/maps/SmartBinsGoogleMap';

export const SmartBinsPage: React.FC = () => {
  const { bins, addBin, updateBin, deleteBin, collectBinNow, selectedBinId, setSelectedBinId, navigateTo } = useApp();

  const [search, setSearch] = useState('');
  const [filterZone, setFilterZone] = useState<ZoneName | 'All'>('All');
  const [filterType, setFilterType] = useState<WasteType | 'All'>('All');
  const [filterStatus, setFilterStatus] = useState<BinStatus | 'All'>('All');
  const [viewMode, setViewMode] = useState<'split' | 'map' | 'table'>('split');

  // Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBin, setEditingBin] = useState<SmartBin | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    location: '',
    zone: 'Downtown Commercial' as ZoneName,
    wasteType: 'Recycling' as WasteType,
    capacityLiters: 240,
    fillLevel: 30,
    latitude: 37.7749,
    longitude: -122.4194,
  });

  const filtered = bins.filter((b) => {
    const matchesSearch =
      b.code.toLowerCase().includes(search.toLowerCase()) ||
      b.name.toLowerCase().includes(search.toLowerCase()) ||
      b.location.toLowerCase().includes(search.toLowerCase());
    const matchesZone = filterZone === 'All' || b.zone === filterZone;
    const matchesType = filterType === 'All' || b.wasteType === filterType;
    const matchesStatus = filterStatus === 'All' || b.status === filterStatus;
    return matchesSearch && matchesZone && matchesType && matchesStatus;
  });

  const handleCreateBin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code || !formData.name || !formData.location) return;

    if (editingBin) {
      await updateBin(editingBin.id, formData);
      setEditingBin(null);
    } else {
      await addBin({
        ...formData,
        batteryLevel: 98,
        temperature: 21.5,
        status: formData.fillLevel >= 85 ? 'critical' : formData.fillLevel >= 70 ? 'warning' : 'normal',
        lastCollection: 'Just now registered',
        sensorId: `IOT-SN-${Math.floor(100 + Math.random() * 900)}`,
      });
    }

    setShowAddModal(false);
    setFormData({
      code: '',
      name: '',
      location: '',
      zone: 'Downtown Commercial',
      wasteType: 'Recycling',
      capacityLiters: 240,
      fillLevel: 30,
      latitude: 37.7749,
      longitude: -122.4194,
    });
  };

  const openEdit = (bin: SmartBin) => {
    setEditingBin(bin);
    setFormData({
      code: bin.code,
      name: bin.name,
      location: bin.location,
      zone: bin.zone,
      wasteType: bin.wasteType,
      capacityLiters: bin.capacityLiters,
      fillLevel: bin.fillLevel,
      latitude: bin.latitude,
      longitude: bin.longitude,
    });
    setShowAddModal(true);
  };

  const criticalCount = bins.filter((b) => b.fillLevel >= 85).length;
  const avgFill = Math.round(bins.reduce((acc, b) => acc + b.fillLevel, 0) / (bins.length || 1));

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-white tracking-tight">Smart Waste Bin Infrastructure</h1>
            <span className="text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30">
              GEOLOCATION + IOT TELEMETRY
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time IoT ultrasonic fill sensors, battery telemetry, and municipal waste containment.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Mode Toggle: Split / Map / Table */}
          <div className="flex items-center bg-slate-900 border border-slate-800 p-1 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setViewMode('split')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
                viewMode === 'split' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Split View</span>
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
                viewMode === 'map' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Map className="w-3.5 h-3.5" />
              <span>Map Only</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition ${
                viewMode === 'table' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
              }`}
            >
              <TableIcon className="w-3.5 h-3.5" />
              <span>Table Only</span>
            </button>
          </div>

          <button
            onClick={() => {
              setEditingBin(null);
              setShowAddModal(true);
            }}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Register Smart Bin</span>
          </button>
        </div>
      </div>

      {/* Stats Quick Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Total Active Stations</span>
          <div className="text-2xl font-black text-white mt-1">{bins.length}</div>
          <span className="text-[11px] text-emerald-400 font-semibold">100% Online</span>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Average Fill Level</span>
          <div className="text-2xl font-black text-cyan-400 mt-1">{avgFill}%</div>
          <span className="text-[11px] text-slate-400">Across 5 zones</span>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Overcapacity Risk</span>
          <div className="text-2xl font-black text-rose-400 mt-1">{criticalCount} Bins</div>
          <span className="text-[11px] text-rose-400 font-semibold">&gt;85% Capacity</span>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl">
          <span className="text-[10px] font-mono text-slate-400 uppercase">IoT Sensors Online</span>
          <div className="text-2xl font-black text-emerald-400 mt-1">{bins.length}</div>
          <span className="text-[11px] text-slate-400">Ultrasonic + Thermal</span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by Bin ID (e.g. BIN-METRO-01), name or street..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Zone filter */}
          <select
            value={filterZone}
            onChange={(e) => setFilterZone(e.target.value as any)}
            className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
          >
            <option value="All">All Municipal Zones</option>
            <option value="Downtown Commercial">Downtown Commercial</option>
            <option value="Tech Innovation Park">Tech Innovation Park</option>
            <option value="Residential North">Residential North</option>
            <option value="Harbor Promenade">Harbor Promenade</option>
            <option value="Suburban District">Suburban District</option>
          </select>

          {/* Waste Type filter */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
            className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
          >
            <option value="All">All Waste Types</option>
            <option value="Organic">Organic</option>
            <option value="Recycling">Recycling</option>
            <option value="General">General</option>
            <option value="Hazardous">Hazardous</option>
            <option value="E-Waste">E-Waste</option>
          </select>

          {/* Status filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="bg-slate-950 border border-slate-800 text-xs text-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:border-emerald-500"
          >
            <option value="All">All Statuses</option>
            <option value="normal">Normal</option>
            <option value="warning">Warning</option>
            <option value="critical">Critical</option>
          </select>
        </div>
      </div>

      {/* GOOGLE MAPS PLATFORM GEOGRAPHIC SMART BIN SENSOR MAP */}
      {(viewMode === 'split' || viewMode === 'map') && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 px-1">
            <span className="flex items-center gap-1.5 text-cyan-400 font-semibold">
              <Map className="w-3.5 h-3.5 text-emerald-400" />
              <span>GOOGLE MAPS PLATFORM • REAL SATELLITE & SENSOR OVERLAY</span>
            </span>
            <span>Click any marker for live telemetry or instant empty</span>
          </div>

          <SmartBinsGoogleMap
            bins={filtered}
            selectedBinId={selectedBinId}
            onSelectBin={(id) => setSelectedBinId(id)}
            onEmptyBin={(id) => collectBinNow(id)}
            onInspect3D={(id) => {
              setSelectedBinId(id);
              navigateTo('smart-city');
            }}
          />
        </div>
      )}

      {/* TABLE VIEW (when viewMode is 'split' or 'table') */}
      {(viewMode === 'split' || viewMode === 'table') && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/80 text-[10px] font-mono text-slate-400 uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-4">Station ID & Location</th>
                  <th className="p-4">Sector Zone</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Fill Level</th>
                  <th className="p-4">Sensor Health</th>
                  <th className="p-4">Coordinates</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filtered.map((bin) => {
                  const isSelected = bin.id === selectedBinId;
                  const isCrit = bin.fillLevel >= 85;
                  const isWarn = bin.fillLevel >= 70 && bin.fillLevel < 85;

                  return (
                    <tr
                      key={bin.id}
                      onClick={() => setSelectedBinId(bin.id)}
                      className={`cursor-pointer transition ${
                        isSelected
                          ? 'bg-emerald-950/30 border-l-2 border-emerald-400'
                          : 'hover:bg-slate-800/40'
                      }`}
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center font-mono font-bold text-xs ${
                              isCrit
                                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                : isWarn
                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            }`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-bold text-white flex items-center gap-2">
                              <span>{bin.name}</span>
                              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded">
                                {bin.code}
                              </span>
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-slate-500" />
                              <span>{bin.location}</span>
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="p-4 font-medium text-slate-300">{bin.zone}</td>

                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-slate-800 text-slate-300 border border-slate-700">
                          {bin.wasteType}
                        </span>
                      </td>

                      <td className="p-4">
                        <div className="w-32 space-y-1">
                          <div className="flex justify-between text-[11px] font-mono font-bold">
                            <span
                              className={
                                isCrit ? 'text-rose-400' : isWarn ? 'text-amber-400' : 'text-emerald-400'
                              }
                            >
                              {bin.fillLevel}%
                            </span>
                            <span className="text-slate-500">{bin.capacityLiters}L</span>
                          </div>
                          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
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
                        </div>
                      </td>

                      <td className="p-4 font-mono text-[11px] space-y-0.5">
                        <div className="flex items-center gap-1.5 text-slate-300">
                          <Battery className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{bin.batteryLevel}%</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-400">
                          <Thermometer className="w-3.5 h-3.5 text-slate-500" />
                          <span>{bin.temperature}°C</span>
                        </div>
                      </td>

                      <td className="p-4 text-[11px] text-slate-400 font-mono">
                        {bin.latitude.toFixed(4)}, {bin.longitude.toFixed(4)}
                      </td>

                      <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => collectBinNow(bin.id)}
                            title="Empty Bin Now"
                            className="px-2.5 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 rounded-lg text-xs font-bold transition"
                          >
                            Empty
                          </button>
                          <button
                            onClick={() => {
                              setSelectedBinId(bin.id);
                              navigateTo('smart-city');
                            }}
                            title="Inspect in 3D"
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs transition"
                          >
                            3D
                          </button>
                          <button
                            onClick={() => openEdit(bin)}
                            title="Edit"
                            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteBin(bin.id)}
                            title="Delete"
                            className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl relative">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-white mb-4">
              {editingBin ? 'Edit Smart Waste Station' : 'Register New IoT Smart Bin'}
            </h3>

            <form onSubmit={handleCreateBin} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Bin Identifier Code</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    placeholder="e.g. BIN-METRO-09"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Station Label / Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Plaza North Receptacle"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Street Location</label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g. Corner of 5th Ave & Market St"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Latitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={formData.latitude}
                    onChange={(e) => setFormData({ ...formData, latitude: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Longitude</label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={formData.longitude}
                    onChange={(e) => setFormData({ ...formData, longitude: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Municipal Sector</label>
                  <select
                    value={formData.zone}
                    onChange={(e) => setFormData({ ...formData, zone: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Downtown Commercial">Downtown Commercial</option>
                    <option value="Tech Innovation Park">Tech Innovation Park</option>
                    <option value="Residential North">Residential North</option>
                    <option value="Harbor Promenade">Harbor Promenade</option>
                    <option value="Suburban District">Suburban District</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Waste Stream Type</label>
                  <select
                    value={formData.wasteType}
                    onChange={(e) => setFormData({ ...formData, wasteType: e.target.value as any })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="Recycling">Recycling</option>
                    <option value="Organic">Organic</option>
                    <option value="General">General</option>
                    <option value="E-Waste">E-Waste</option>
                    <option value="Hazardous">Hazardous</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Capacity (Liters)</label>
                  <input
                    type="number"
                    value={formData.capacityLiters}
                    onChange={(e) => setFormData({ ...formData, capacityLiters: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Initial Fill Level (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.fillLevel}
                    onChange={(e) => setFormData({ ...formData, fillLevel: Number(e.target.value) })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl text-xs transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs transition shadow-lg shadow-emerald-500/20"
                >
                  {editingBin ? 'Save Updates' : 'Deploy Smart Bin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
