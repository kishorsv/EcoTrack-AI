import React from 'react';
import {
  LayoutDashboard,
  Box,
  Cpu,
  Trash2,
  Navigation,
  Truck,
  Users,
  History,
  BarChart3,
  Bell,
  User,
  Settings,
  Sparkles,
  Leaf,
  LogOut,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageId } from '../types';

export const Sidebar: React.FC = () => {
  const { currentPage, navigateTo, unreadAlertsCount, user, logout } = useApp();

  const navItems: { id: PageId; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'smart-city', label: '3D Command Center', icon: <Box className="w-4 h-4 text-emerald-400" /> },
    { id: 'waste-lab', label: 'AI Waste Lab', icon: <Sparkles className="w-4 h-4 text-cyan-400" /> },
    { id: 'smart-bins', label: 'Smart Bins', icon: <Trash2 className="w-4 h-4" /> },
    { id: 'route-planner', label: 'Route Planner', icon: <Navigation className="w-4 h-4" /> },
    { id: 'fleet', label: 'Fleet & Trucks', icon: <Truck className="w-4 h-4" /> },
    { id: 'workers', label: 'Field Crew', icon: <Users className="w-4 h-4" /> },
    { id: 'analytics', label: 'Analytics & ESG', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'history', label: 'Collection History', icon: <History className="w-4 h-4" /> },
    { id: 'alerts', label: 'Alerts & IoT', icon: <Bell className="w-4 h-4" />, badge: unreadAlertsCount },
    { id: 'profile', label: 'Operator Profile', icon: <User className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <aside className="w-64 bg-[#080d16] border-r border-slate-800/80 flex flex-col justify-between shrink-0 h-screen sticky top-0 overflow-y-auto">
      <div>
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
          <button
            onClick={() => navigateTo('landing')}
            className="flex items-center gap-3 text-left group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/10 group-hover:border-emerald-400 transition">
              <Leaf className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="text-base font-bold tracking-tight text-white flex items-center gap-1.5">
                <span>EcoTrack</span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  AI
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">Track. Analyze. Reduce.</p>
            </div>
          </button>
        </div>

        {/* Navigation Section */}
        <nav className="p-3 space-y-1">
          <div className="px-3 py-1.5 text-[10px] font-mono font-semibold uppercase text-slate-500 tracking-wider">
            Smart City Platform
          </div>

          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigateTo(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all group ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-lg shadow-emerald-500/5'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={`${isActive ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-200'}`}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </div>

                {item.badge !== undefined && item.badge > 0 && (
                  <span className="bg-rose-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold animate-pulse">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Sustainability Card & User Box (from Screenshot 191156) */}
      <div className="p-3 space-y-3 border-t border-slate-800/80">
        <div className="bg-gradient-to-br from-emerald-950/40 to-slate-900 border border-emerald-500/20 rounded-2xl p-3.5 text-center relative overflow-hidden">
          <div className="w-8 h-8 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center mb-2 border border-emerald-500/30 text-emerald-400">
            <Leaf className="w-4 h-4" />
          </div>
          <p className="text-xs font-bold text-slate-200">Small actions big impact.</p>
          <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
            Let's build a sustainable future with zero-waste routing.
          </p>
        </div>

        {/* User bar */}
        {user ? (
          <div className="flex items-center justify-between bg-slate-900/60 p-2 rounded-xl border border-slate-800">
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center shrink-0 border border-emerald-500/30 text-xs">
                {user.displayName?.charAt(0) || 'AG'}
              </div>
              <div className="truncate">
                <p className="text-xs font-semibold text-slate-200 truncate">{user.displayName}</p>
                <p className="text-[10px] text-emerald-400 capitalize">{user.role}</p>
              </div>
            </div>
            <button
              onClick={logout}
              title="Sign Out"
              className="p-1.5 text-slate-400 hover:text-rose-400 transition rounded-lg hover:bg-slate-800"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => navigateTo('signin')}
            className="w-full py-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2"
          >
            <span>Operator Sign In</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </aside>
  );
};
