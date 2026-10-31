import React, { useState } from 'react';
import {
  History,
  Download,
  Calendar,
  CheckCircle2,
  Trash2,
  Truck,
  Filter,
  Search,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const HistoryPage: React.FC = () => {
  const { bins, showToast } = useApp();
  const [filterType, setFilterType] = useState('All');

  const historyEntries = [
    {
      id: 'col-901',
      date: 'Today, 08:30 AM',
      binCode: 'BIN-METRO-01',
      location: '4th Ave & Central Concourse',
      wasteType: 'Recycling',
      fillCleared: '88%',
      weightKg: 108,
      vehicle: 'ECO-TK-409',
      driver: 'Elena Rostova',
      co2SavedKg: 48.6,
      status: 'verified',
    },
    {
      id: 'col-902',
      date: 'Today, 07:15 AM',
      binCode: 'BIN-RES-02',
      location: '210 Maple Terrace',
      wasteType: 'Organic',
      fillCleared: '92%',
      weightKg: 85,
      vehicle: 'ARS-ECO-88',
      driver: 'Marcus Chen',
      co2SavedKg: 38.2,
      status: 'verified',
    },
    {
      id: 'col-903',
      date: 'Yesterday, 06:45 PM',
      binCode: 'BIN-TECH-01',
      location: 'Silicon Way Bldg 4',
      wasteType: 'E-Waste',
      fillCleared: '74%',
      weightKg: 140,
      vehicle: 'AUT-POD-09',
      driver: 'Autonomous AI',
      co2SavedKg: 95.0,
      status: 'verified',
    },
    {
      id: 'col-904',
      date: 'Yesterday, 03:10 PM',
      binCode: 'BIN-HARBOR-01',
      location: 'Pier 14 Marina Esplanade',
      wasteType: 'Recycling',
      fillCleared: '95%',
      weightKg: 165,
      vehicle: 'ECO-TK-409',
      driver: 'Elena Rostova',
      co2SavedKg: 74.2,
      status: 'verified',
    },
    {
      id: 'col-905',
      date: 'Jun 10, 11:20 AM',
      binCode: 'BIN-SUB-01',
      location: 'Market St & 9th Ave',
      wasteType: 'General',
      fillCleared: '85%',
      weightKg: 120,
      vehicle: 'ARS-ECO-88',
      driver: 'Marcus Chen',
      co2SavedKg: 18.5,
      status: 'verified',
    },
    {
      id: 'col-906',
      date: 'Jun 09, 09:40 AM',
      binCode: 'BIN-RES-01',
      location: '88 Oakridge Boulevard',
      wasteType: 'General',
      fillCleared: '78%',
      weightKg: 110,
      vehicle: 'ECO-RP-12',
      driver: 'Sarah Jenkins',
      co2SavedKg: 16.0,
      status: 'verified',
    },
  ];

  const handleExportCSV = () => {
    showToast('Exporting certified municipal audit log to CSV...');
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-white tracking-tight">Collection Audit Log & Ledger</h1>
            <span className="text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30">
              TAMPER-PROOF AUDIT LOGS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Historical records of cleared smart bins, collected volumes, operator signatures, and verified carbon offsets.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold rounded-xl flex items-center gap-2 transition"
        >
          <Download className="w-4 h-4 text-emerald-400" />
          <span>Export Audit Log (CSV)</span>
        </button>
      </div>

      {/* Audit Log Table */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-[10px] font-mono text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="p-4">Timestamp</th>
                <th className="p-4">Smart Bin & Location</th>
                <th className="p-4">Stream</th>
                <th className="p-4">Cleared Fill</th>
                <th className="p-4">Recovered Net Weight</th>
                <th className="p-4">Assigned Vehicle</th>
                <th className="p-4">Carbon Offset</th>
                <th className="p-4 text-right">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {historyEntries.map((col) => (
                <tr key={col.id} className="hover:bg-slate-800/40 transition">
                  <td className="p-4 font-mono text-slate-400">{col.date}</td>
                  <td className="p-4">
                    <p className="font-bold text-white flex items-center gap-1.5">
                      <span>{col.location}</span>
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-1 py-0.5 rounded">
                        {col.binCode}
                      </span>
                    </p>
                  </td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-slate-800 text-slate-300">
                      {col.wasteType}
                    </span>
                  </td>
                  <td className="p-4 font-mono font-bold text-emerald-400">{col.fillCleared}</td>
                  <td className="p-4 font-mono text-white font-semibold">{col.weightKg} kg</td>
                  <td className="p-4 font-mono text-slate-300">{col.vehicle}</td>
                  <td className="p-4 font-mono text-emerald-400 font-bold">+{col.co2SavedKg} kg</td>
                  <td className="p-4 text-right">
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-semibold font-mono">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Verified</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
