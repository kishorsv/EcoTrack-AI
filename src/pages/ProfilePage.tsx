import React from 'react';
import {
  User,
  Shield,
  Building,
  Mail,
  Key,
  CheckCircle2,
  Calendar,
  LogOut,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ProfilePage: React.FC = () => {
  const { user, logout, showToast, loginWithGoogle } = useApp();

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-xl font-extrabold text-white tracking-tight">Operator Profile & Credentials</h1>
        <p className="text-xs text-slate-400 mt-1">
          Municipal role permissions, organization settings, and authentication identity.
        </p>
      </div>

      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        {/* Profile Header */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 pb-6 border-b border-slate-800">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border-2 border-emerald-500/40 text-emerald-400 font-extrabold text-2xl flex items-center justify-center shadow-xl shadow-emerald-500/10">
            {user?.displayName?.slice(0, 2).toUpperCase() || 'AG'}
          </div>

          <div className="text-center sm:text-left flex-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h2 className="text-lg font-bold text-white">{user?.displayName || 'Alex Greenfield'}</h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30 uppercase">
                {user?.role || 'Admin'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{user?.email || 'operator@ecotrack.ai'}</p>
            <p className="text-xs text-emerald-400/90 font-medium mt-1">
              Organization: {user?.organization || 'Metro Urban Cleantech District'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {!user || user.isDemo ? (
              <button
                onClick={loginWithGoogle}
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition"
              >
                Connect Google Account
              </button>
            ) : (
              <button
                onClick={logout}
                className="px-4 py-2 bg-slate-800 hover:bg-rose-500/20 text-slate-300 hover:text-rose-400 border border-slate-700 text-xs font-semibold rounded-xl transition flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>

        {/* Roles & Permissions Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2">
            <h4 className="text-xs font-mono font-bold text-slate-400 uppercase flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400" />
              <span>Security & Role Grants</span>
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Full Smart Bin Telemetry Access (Read/Write)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Autonomous Fleet Dispatch Authorization</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Gemini Neural Waste Classification Lab</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Executive ESG Audit & Report Generation</span>
              </li>
            </ul>
          </div>

          <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800 space-y-2">
            <h4 className="text-xs font-mono font-bold text-slate-400 uppercase flex items-center gap-2">
              <Building className="w-4 h-4 text-cyan-400" />
              <span>Municipal Infrastructure</span>
            </h4>
            <div className="space-y-1 text-xs text-slate-300">
              <p>
                <span className="text-slate-500">Facility ID:</span> SEC-DOWNTOWN-HQ
              </p>
              <p>
                <span className="text-slate-500">Connected Bins:</span> 342 Stations
              </p>
              <p>
                <span className="text-slate-500">Active Trucks:</span> 4 Autonomous Units
              </p>
              <p>
                <span className="text-slate-500">Sync Mode:</span> Cloud Firestore Persistent
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
