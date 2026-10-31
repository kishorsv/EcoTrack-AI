import React, { useState } from 'react';
import {
  Settings,
  Bell,
  Cpu,
  Database,
  Sliders,
  CheckCircle2,
  RefreshCw,
  Moon,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const SettingsPage: React.FC = () => {
  const { showToast } = useApp();

  const [pollingRate, setPollingRate] = useState('30s');
  const [overflowThreshold, setOverflowThreshold] = useState('85');
  const [autoDispatch, setAutoDispatch] = useState(true);
  const [soundAlerts, setSoundAlerts] = useState(false);

  const handleSave = () => {
    showToast('Platform telemetry settings saved successfully.');
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-xl font-extrabold text-white tracking-tight">System & Telemetry Settings</h1>
        <p className="text-xs text-slate-400 mt-1">
          Configure smart sensor frequency, automated dispatch triggers, and AI neural model parameters.
        </p>
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        {/* Section 1: IoT Telemetry & Sensors */}
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
            <Sliders className="w-4 h-4 text-emerald-400" />
            <span>IoT Sensor Telemetry Rates</span>
          </h3>

          <div className="space-y-4 text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-slate-950/60 rounded-xl border border-slate-800">
              <div>
                <p className="font-semibold text-white">Ultrasonic Sensor Refresh Rate</p>
                <p className="text-slate-400 text-[11px]">Frequency for polling fill percentage and temperature</p>
              </div>
              <select
                value={pollingRate}
                onChange={(e) => setPollingRate(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-xs text-emerald-400 font-mono rounded-lg px-3 py-1.5 focus:outline-none"
              >
                <option value="10s">10 Seconds (High Precision)</option>
                <option value="30s">30 Seconds (Standard Eco)</option>
                <option value="60s">60 Seconds (Low Power)</option>
              </select>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-slate-950/60 rounded-xl border border-slate-800">
              <div>
                <p className="font-semibold text-white">Critical Overflow Trigger</p>
                <p className="text-slate-400 text-[11px]">Threshold percentage to flag warning in 3D city</p>
              </div>
              <select
                value={overflowThreshold}
                onChange={(e) => setOverflowThreshold(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-xs text-rose-400 font-mono rounded-lg px-3 py-1.5 focus:outline-none"
              >
                <option value="75">75% Capacity</option>
                <option value="85">85% Capacity (Recommended)</option>
                <option value="90">90% Capacity</option>
              </select>
            </div>

            <div className="flex items-center justify-between p-3 bg-slate-950/60 rounded-xl border border-slate-800">
              <div>
                <p className="font-semibold text-white">Autonomous Dispatch Recommendations</p>
                <p className="text-slate-400 text-[11px]">Automatically queue route stops when 3+ bins overflow</p>
              </div>
              <input
                type="checkbox"
                checked={autoDispatch}
                onChange={(e) => setAutoDispatch(e.target.checked)}
                className="w-4 h-4 text-emerald-500 rounded bg-slate-900 border-slate-700 focus:ring-0"
              />
            </div>
          </div>
        </div>

        {/* Section 2: AI & Cloud Infrastructure */}
        <div className="pt-6 border-t border-slate-800">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>AI Neural Engine & Cloud Persistence</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-between">
              <div>
                <p className="font-bold text-white">Gemini Multimodal AI</p>
                <p className="text-slate-400 text-[11px] font-mono">gemini-3.8-flash (Active)</p>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 font-bold">
                ONLINE
              </span>
            </div>

            <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-between">
              <div>
                <p className="font-bold text-white">Firebase Firestore Database</p>
                <p className="text-slate-400 text-[11px] font-mono">Persistent Multi-Tenant RBAC</p>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 font-bold">
                CONNECTED
              </span>
            </div>
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button
            onClick={handleSave}
            className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition active:scale-95"
          >
            Save Configuration
          </button>
        </div>
      </div>
    </div>
  );
};
