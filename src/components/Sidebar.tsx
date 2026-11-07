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
  TrendingUp,
  HeartHandshake,
  AlertOctagon,
  Award,
  Globe,
  Radio,
  Server,
  KeyRound,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageId } from '../types';
import { EcoTrackLogo } from './EcoTrackLogo';

interface SidebarProps {
  onNavigate?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onNavigate }) => {
  const { currentPage, navigateTo, unreadAlertsCount, user, userPoints, userRole, logout, currentCity } = useApp();

  const handleNav = (id: PageId) => {
    navigateTo(id);
    if (onNavigate) {
      onNavigate();
    }
  };

  const navGroups: {
    groupTitle: string;
    items: { id: PageId; label: string; icon: React.ReactNode; badge?: number; tag?: string }[];
  }[] = [
    {
      groupTitle: 'Command & Twin',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
        { id: 'smart-city', label: '3D Digital Twin City', icon: <Box className="w-4 h-4 text-emerald-400" />, tag: '3D' },
        { id: 'emergency-alerts', label: 'Emergency Center', icon: <AlertOctagon className="w-4 h-4 text-rose-400" />, badge: unreadAlertsCount },
      ],
    },
    {
      groupTitle: 'AI Intelligence',
      items: [
        { id: 'waste-lab', label: 'AI Waste Scanner & MRF', icon: <Sparkles className="w-4 h-4 text-cyan-400" />, tag: 'Vision' },
        { id: 'predictions', label: 'AI Prediction Center', icon: <TrendingUp className="w-4 h-4 text-purple-400" />, tag: 'ML' },
        { id: 'analytics', label: 'Environmental ESG', icon: <BarChart3 className="w-4 h-4 text-emerald-400" /> },
      ],
    },
    {
      groupTitle: 'Operations & Fleet',
      items: [
        { id: 'smart-bins', label: 'Smart Bins & Map', icon: <Trash2 className="w-4 h-4" /> },
        { id: 'route-planner', label: 'Route Optimization', icon: <Navigation className="w-4 h-4" /> },
        { id: 'fleet', label: 'Fleet Intelligence', icon: <Truck className="w-4 h-4" /> },
        { id: 'workers', label: 'Field Crew', icon: <Users className="w-4 h-4" /> },
        { id: 'history', label: 'Collection History', icon: <History className="w-4 h-4" /> },
      ],
    },
    {
      groupTitle: 'Citizen & Community',
      items: [
        { id: 'citizen-portal', label: 'Citizen Portal', icon: <HeartHandshake className="w-4 h-4 text-cyan-300" /> },
        { id: 'rewards', label: 'Sustainability Rewards', icon: <Award className="w-4 h-4 text-amber-400" />, tag: `${userPoints} pts` },
        { id: 'alerts', label: 'Sensor Notifications', icon: <Bell className="w-4 h-4" /> },
      ],
    },
    {
      groupTitle: 'Account & System',
      items: [
        { id: 'profile', label: 'Operator Profile', icon: <User className="w-4 h-4" /> },
        { id: 'system-health', label: 'System Health & Audit', icon: <Server className="w-4 h-4 text-emerald-400" />, tag: 'Audit' },
        { id: 'api-integrations', label: 'API & Integrations', icon: <KeyRound className="w-4 h-4 text-cyan-400" />, tag: 'Admin' },
        { id: 'settings', label: 'Settings & Config', icon: <Settings className="w-4 h-4" /> },
      ],
    },
  ];

  return (
    <aside className="w-64 bg-[#080d16] border-r border-slate-800/80 flex flex-col justify-between shrink-0 h-screen sticky top-0 overflow-y-auto">
      <div>
        {/* Brand Header */}
        <div className="p-4 border-b border-slate-800/80">
          <button
            onClick={() => handleNav('landing')}
            className="flex items-center justify-between w-full group text-left"
          >
            <EcoTrackLogo variant="sidebar" size="md" />
          </button>
          <div className="mt-2.5 flex items-center justify-between px-1 text-[10px] font-mono text-slate-400">
            <span className="flex items-center gap-1.5 truncate">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="truncate">{currentCity.name}</span>
            </span>
            <span className="text-slate-500 font-bold shrink-0">v2.4</span>
          </div>
        </div>

        {/* Navigation Groups */}
        <nav className="p-3 space-y-4">
          {navGroups.map((group, idx) => (
            <div key={idx} className="space-y-1">
              <div className="px-3 py-1 text-[9px] font-mono font-semibold uppercase text-slate-500 tracking-wider">
                {group.groupTitle}
              </div>

              {group.items.map((item) => {
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all group ${
                      isActive
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shadow-lg shadow-emerald-500/5'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <span className={`${isActive ? 'text-emerald-400' : 'text-slate-400 group-hover:text-slate-200'}`}>
                        {item.icon}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {item.tag && (
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-800/90 text-slate-300 border border-slate-700/60">
                          {item.tag}
                        </span>
                      )}

                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="bg-rose-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold animate-pulse">
                          {item.badge}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Sustainability Score & User Bar */}
      <div className="p-3 space-y-2.5 border-t border-slate-800/80 bg-[#070b13]">
        {/* User bar */}
        {user ? (
          <div className="flex items-center justify-between bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center shrink-0 border border-emerald-500/30 text-xs">
                {user.displayName?.charAt(0) || 'AG'}
              </div>
              <div className="truncate">
                <p className="text-xs font-semibold text-slate-200 truncate">{user.displayName}</p>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-emerald-400 font-mono">{userRole}</span>
                  <span className="text-slate-600">•</span>
                  <span className="text-[10px] text-amber-400 font-mono font-bold">{userPoints} pts</span>
                </div>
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
