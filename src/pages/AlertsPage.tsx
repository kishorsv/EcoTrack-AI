import React, { useState } from 'react';
import {
  Bell,
  AlertTriangle,
  CheckCircle2,
  Filter,
  Info,
  Trash2,
  Battery,
  Flame,
  CheckCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AlertsPage: React.FC = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead, showToast, navigateTo, setSelectedBinId } = useApp();
  const [filterSeverity, setFilterSeverity] = useState<'All' | 'critical' | 'warning' | 'info'>('All');

  const filtered = notifications.filter(
    (n) => filterSeverity === 'All' || n.severity === filterSeverity
  );

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-white tracking-tight">System Alerts & IoT Triggers</h1>
            <span className="text-[10px] font-mono font-bold bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded border border-rose-500/30">
              REAL-TIME EVENT BUS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Automated sensor notifications, fill-level warnings, battery advisories, and route dispatches.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={markAllNotificationsRead}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition flex items-center gap-2"
          >
            <CheckCheck className="w-4 h-4 text-emerald-400" />
            <span>Mark All as Read</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-slate-800 pb-3">
        {(['All', 'critical', 'warning', 'info'] as const).map((sev) => (
          <button
            key={sev}
            onClick={() => setFilterSeverity(sev)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition capitalize ${
              filterSeverity === sev
                ? 'bg-slate-800 text-white border border-slate-700 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {sev === 'All' ? 'All Alerts' : `${sev} Priority`}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {filtered.map((notif) => (
          <div
            key={notif.id}
            className={`p-4 rounded-2xl border transition flex items-start justify-between gap-4 ${
              notif.read
                ? 'bg-slate-900/40 border-slate-800/60 opacity-80'
                : notif.severity === 'critical'
                ? 'bg-rose-950/20 border-rose-500/40 shadow-lg shadow-rose-950/20'
                : notif.severity === 'warning'
                ? 'bg-amber-950/20 border-amber-500/30'
                : 'bg-slate-900/80 border-slate-800'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                  notif.severity === 'critical'
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                    : notif.severity === 'warning'
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                    : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                }`}
              >
                {notif.severity === 'critical' ? (
                  <AlertTriangle className="w-4 h-4" />
                ) : notif.severity === 'warning' ? (
                  <AlertTriangle className="w-4 h-4" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" />
                )}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-white">{notif.title}</h4>
                  <span
                    className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-bold uppercase ${
                      notif.severity === 'critical'
                        ? 'bg-rose-500/20 text-rose-400'
                        : notif.severity === 'warning'
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-emerald-500/20 text-emerald-400'
                    }`}
                  >
                    {notif.severity}
                  </span>
                </div>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">{notif.message}</p>
                <div className="flex items-center gap-3 mt-2 text-[11px] font-mono text-slate-500">
                  <span>{notif.createdAt}</span>
                  {notif.targetId && (
                    <>
                      <span>•</span>
                      <button
                        onClick={() => {
                          setSelectedBinId(notif.targetId!);
                          navigateTo('smart-city');
                        }}
                        className="text-emerald-400 hover:underline flex items-center gap-1"
                      >
                        Inspect Target ({notif.targetId})
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div>
              {!notif.read && (
                <button
                  onClick={() => markNotificationRead(notif.id)}
                  className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-lg transition"
                >
                  Mark read
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
