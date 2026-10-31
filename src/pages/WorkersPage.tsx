import React, { useState } from 'react';
import {
  Users,
  Award,
  Clock,
  Phone,
  ShieldCheck,
  CheckCircle2,
  Search,
  Plus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const WorkersPage: React.FC = () => {
  const { workers, showToast } = useApp();
  const [search, setSearch] = useState('');

  const filtered = workers.filter(
    (w) =>
      w.name.toLowerCase().includes(search.toLowerCase()) ||
      w.role.toLowerCase().includes(search.toLowerCase()) ||
      w.assignedVehicle.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-white tracking-tight">Field Crew & Depot Operations</h1>
            <span className="text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30">
              OPERATIONAL WORKFORCE
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Certified municipal route drivers, depot technicians, and environmental supervisors.
          </p>
        </div>

        <button
          onClick={() => showToast('Worker dispatch assignment portal active.')}
          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition"
        >
          Add Crew Member
        </button>
      </div>

      {/* Grid of Workers */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {filtered.map((worker) => (
          <div
            key={worker.id}
            className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between hover:border-slate-700 transition"
          >
            <div>
              <div className="flex items-start justify-between">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-base">
                  {worker.name.split(' ').map((n) => n[0]).join('')}
                </div>
                <span
                  className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                    worker.status === 'on_route'
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                      : worker.status === 'on_duty'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {worker.status.replace('_', ' ')}
                </span>
              </div>

              <div className="mt-3">
                <h3 className="text-sm font-bold text-white">{worker.name}</h3>
                <p className="text-xs text-emerald-400 font-medium">{worker.role}</p>
              </div>

              <div className="space-y-1.5 mt-4 pt-4 border-t border-slate-800 text-xs text-slate-300">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Assigned Unit:</span>
                  <span className="font-mono text-white font-semibold">{worker.assignedVehicle}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Shift Window:</span>
                  <span className="text-slate-200">{worker.shift}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Direct Phone:</span>
                  <span className="font-mono text-slate-400">{worker.phone}</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-500 font-mono block">EFFICIENCY</span>
                <span className="text-xs font-bold text-emerald-400">{worker.efficiencyRating} / 10</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-500 font-mono block">TASKS DONE</span>
                <span className="text-xs font-bold text-white font-mono">{worker.tasksCompleted}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
