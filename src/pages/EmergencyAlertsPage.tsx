import React, { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  ShieldAlert,
  Flame,
  Radio,
  UserCheck,
  Send,
  Plus,
  RefreshCw,
  Search,
  Filter,
  Truck,
  Activity,
  FileText,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EmergencyAlert } from '../types';

export const EmergencyAlertsPage: React.FC = () => {
  const {
    emergencyAlerts,
    acknowledgeEmergencyAlert,
    resolveEmergencyAlert,
    addEmergencyAlert,
    currentCity,
    workers,
    showToast,
  } = useApp();

  const [filterSeverity, setFilterSeverity] = useState<'all' | 'critical' | 'high' | 'medium' | 'low'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'acknowledged' | 'resolved'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewModal, setShowNewModal] = useState(false);
  const [selectedAlertForNotes, setSelectedAlertForNotes] = useState<string | null>(null);
  const [resolutionNote, setResolutionNote] = useState('');

  // Form for new emergency
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<EmergencyAlert['category']>('critical_overflow');
  const [newSeverity, setNewSeverity] = useState<EmergencyAlert['severity']>('high');
  const [newLocation, setNewLocation] = useState('');
  const [newNotes, setNewNotes] = useState('');

  const cityAlerts = emergencyAlerts.filter((a) => a.cityId === currentCity.id || !a.cityId);

  const filtered = cityAlerts.filter((a) => {
    if (filterSeverity !== 'all' && a.severity !== filterSeverity) return false;
    if (filterStatus !== 'all' && a.status !== filterStatus) return false;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      return (
        a.title.toLowerCase().includes(q) ||
        a.location.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const activeCount = cityAlerts.filter((a) => a.status === 'active').length;
  const criticalCount = cityAlerts.filter((a) => a.severity === 'critical' && a.status !== 'resolved').length;
  const resolvedToday = cityAlerts.filter((a) => a.status === 'resolved').length;

  const handleCreateEmergency = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newLocation) {
      showToast('Please specify incident title and location');
      return;
    }

    addEmergencyAlert({
      title: newTitle,
      category: newCategory,
      severity: newSeverity,
      location: newLocation,
      cityId: currentCity.id,
      incidentNotes: newNotes || 'Dispatched via Emergency Command Center.',
      assignedPersonnel: workers[0]?.name || 'Rapid Response Squad A',
    });

    setNewTitle('');
    setNewLocation('');
    setNewNotes('');
    setShowNewModal(false);
  };

  const handleResolveSubmit = (id: string) => {
    resolveEmergencyAlert(id, resolutionNote || 'Incident contained and certified by supervisor.');
    setSelectedAlertForNotes(null);
    setResolutionNote('');
  };

  const getCategoryLabel = (cat: EmergencyAlert['category']) => {
    switch (cat) {
      case 'critical_overflow':
        return 'Critical Overflow';
      case 'hazardous_waste':
        return 'Hazardous / Chemical Spill';
      case 'sensor_malfunction':
        return 'Telemetry Outage';
      case 'vehicle_breakdown':
        return 'Compactor Breakdown';
      case 'missed_collection':
        return 'Route Interruption';
      case 'environmental_incident':
        return 'Environmental Hazard';
      default:
        return cat;
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
              <AlertOctagon className="w-4 h-4 animate-pulse" />
            </div>
            <h1 className="text-xl font-extrabold text-white tracking-tight">
              Emergency Incident Response Center
            </h1>
            <span className="text-[10px] font-mono font-bold bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded border border-rose-500/30">
              MODULE 8 • TACTICAL OPS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time critical incident management for <span className="text-emerald-400 font-semibold">{currentCity.name}</span>. Immediate dispatch protocols and automated SLA containment.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowNewModal(true)}
            className="px-4 py-2 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-rose-900/30 flex items-center gap-2 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Trigger Emergency Incident</span>
          </button>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0b1220]/80 border border-rose-500/30 rounded-2xl p-4 shadow-xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-300">Active Emergencies</span>
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-rose-400 font-mono">{activeCount}</span>
            <span className="text-xs text-rose-300/70">requiring triage</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Immediate dispatcher intervention required</p>
        </div>

        <div className="bg-[#0b1220]/80 border border-amber-500/30 rounded-2xl p-4 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-300">Critical Priority Level</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-amber-400 font-mono">{criticalCount}</span>
            <span className="text-xs text-amber-300/70">unresolved</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Hazardous or biohazard spills prioritized</p>
        </div>

        <div className="bg-[#0b1220]/80 border border-emerald-500/30 rounded-2xl p-4 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-300">Incidents Resolved</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-400 font-mono">{resolvedToday}</span>
            <span className="text-xs text-emerald-300/70">closed this cycle</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">99.4% SLA adherence across all zones</p>
        </div>

        <div className="bg-[#0b1220]/80 border border-slate-800 rounded-2xl p-4 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300">Mean Response Time</span>
            <Clock className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-cyan-400 font-mono">14.2</span>
            <span className="text-xs text-cyan-300/70">minutes</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Target benchmark: &lt; 20 minutes</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#080d16] border border-slate-800/80 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-1 min-w-[260px]">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search incidents, locations, hazardous codes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-900/80 border border-slate-700/60 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500/50"
            />
          </div>
        </div>

        {/* Status filter buttons */}
        <div className="flex items-center gap-1.5 bg-slate-900/60 p-1 rounded-xl border border-slate-800">
          {(['all', 'active', 'acknowledged', 'resolved'] as const).map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition ${
                filterStatus === st
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Severity filter buttons */}
        <div className="flex items-center gap-1.5">
          {(['all', 'critical', 'high', 'medium', 'low'] as const).map((sev) => (
            <button
              key={sev}
              onClick={() => setFilterSeverity(sev)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono uppercase transition ${
                filterSeverity === sev
                  ? 'bg-slate-700 text-white font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Incident List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-[#0b1220]/60 border border-slate-800/80 rounded-2xl p-12 text-center">
            <ShieldAlert className="w-10 h-10 text-emerald-400 mx-auto mb-3 opacity-60" />
            <h3 className="text-sm font-bold text-white">No Emergency Incidents Matching Filters</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              All sectors in {currentCity.name} are currently stabilized within safe operating margins.
            </p>
          </div>
        ) : (
          filtered.map((alert) => {
            const isResolved = alert.status === 'resolved';
            const isAck = alert.status === 'acknowledged';

            return (
              <div
                key={alert.id}
                className={`p-4 rounded-2xl border transition-all ${
                  isResolved
                    ? 'bg-slate-900/30 border-slate-800/60 opacity-70'
                    : alert.severity === 'critical'
                    ? 'bg-rose-950/20 border-rose-500/40 shadow-xl shadow-rose-950/20'
                    : alert.severity === 'high'
                    ? 'bg-amber-950/20 border-amber-500/40'
                    : 'bg-[#0b1220]/80 border-slate-800'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        isResolved
                          ? 'bg-slate-800 text-slate-400 border border-slate-700'
                          : alert.severity === 'critical'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/50 animate-pulse'
                          : alert.severity === 'high'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                          : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40'
                      }`}
                    >
                      {isResolved ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : alert.severity === 'critical' ? (
                        <AlertOctagon className="w-5 h-5" />
                      ) : (
                        <AlertTriangle className="w-5 h-5" />
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${
                            alert.severity === 'critical'
                              ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                              : alert.severity === 'high'
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                              : 'bg-slate-800 text-slate-300 border-slate-700'
                          }`}
                        >
                          {alert.severity}
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800/80 text-cyan-300 border border-slate-700">
                          {getCategoryLabel(alert.category)}
                        </span>
                        <span
                          className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded ${
                            isResolved
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : isAck
                              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                              : 'bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse'
                          }`}
                        >
                          {alert.status}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-white tracking-tight">{alert.title}</h3>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-500" />
                          {alert.location}
                        </span>
                        <span className="flex items-center gap-1 font-mono text-[11px]">
                          <Clock className="w-3.5 h-3.5 text-slate-500" />
                          {alert.timestamp}
                        </span>
                        {alert.assignedPersonnel && (
                          <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                            <Truck className="w-3.5 h-3.5" />
                            Assigned: {alert.assignedPersonnel}
                          </span>
                        )}
                      </div>

                      {alert.incidentNotes && (
                        <p className="text-xs text-slate-300 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80 mt-2 max-w-3xl">
                          <span className="text-slate-500 font-semibold">Log notes:</span>{' '}
                          {alert.incidentNotes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Incident Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2 self-end lg:self-center">
                    {!isResolved && !isAck && (
                      <button
                        onClick={() => acknowledgeEmergencyAlert(alert.id)}
                        className="px-3.5 py-1.5 bg-cyan-600/30 hover:bg-cyan-600/50 text-cyan-300 border border-cyan-500/50 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Acknowledge</span>
                      </button>
                    )}

                    {!isResolved && (
                      <button
                        onClick={() => setSelectedAlertForNotes(alert.id)}
                        className="px-3.5 py-1.5 bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 border border-emerald-500/50 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Resolve Incident</span>
                      </button>
                    )}

                    {isResolved && (
                      <div className="text-[11px] font-mono text-emerald-400/90 flex items-center gap-1 px-3 py-1 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Closed & Archived</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Inline Resolve Modal */}
                {selectedAlertForNotes === alert.id && (
                  <div className="mt-4 pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center gap-3 animate-fade-in">
                    <input
                      type="text"
                      placeholder="Add supervisor containment log or root cause notes..."
                      value={resolutionNote}
                      onChange={(e) => setResolutionNote(e.target.value)}
                      className="flex-1 w-full px-3 py-1.5 bg-slate-900 border border-emerald-500/40 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleResolveSubmit(alert.id)}
                        className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold transition"
                      >
                        Confirm Resolution
                      </button>
                      <button
                        onClick={() => setSelectedAlertForNotes(null)}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Trigger Emergency Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0b1220] border border-rose-500/40 rounded-3xl p-6 w-full max-w-lg shadow-2xl relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <AlertOctagon className="w-5 h-5 text-rose-500 animate-pulse" />
                <h3 className="text-base font-bold text-white">Manual Emergency Incident Trigger</h3>
              </div>
              <button
                onClick={() => setShowNewModal(false)}
                className="text-slate-400 hover:text-white text-xs font-mono"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateEmergency} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Incident Title / Headline
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chemical VOC Leachate Leak near Harbor Gate"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                  >
                    <option value="critical_overflow">Critical Overflow</option>
                    <option value="hazardous_waste">Hazardous Spill</option>
                    <option value="sensor_malfunction">Sensor Telemetry Outage</option>
                    <option value="vehicle_breakdown">Vehicle Breakdown</option>
                    <option value="missed_collection">Missed Collection Route</option>
                    <option value="environmental_incident">Environmental Incident</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Severity</label>
                  <select
                    value={newSeverity}
                    onChange={(e) => setNewSeverity(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none"
                  >
                    <option value="critical">Critical (Immediate Containment)</option>
                    <option value="high">High (Under 30 mins)</option>
                    <option value="medium">Medium (Standard SLA)</option>
                    <option value="low">Low (Advisory)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Specific Location</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sector 4 - Bio-Tech Logistics Way, Dock 7"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Incident Notes / Hazmat Details</label>
                <textarea
                  rows={3}
                  placeholder="Provide sensory readings, vehicle IDs, or chemical hazard codes..."
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-lg shadow-rose-900/30"
                >
                  <AlertOctagon className="w-4 h-4" />
                  <span>Dispatch Alert</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
