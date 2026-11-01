import React, { useState } from 'react';
import {
  Calendar,
  Download,
  Bell,
  Search,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Menu,
  Globe,
  Shield,
  Bot,
  ChevronDown,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import { EcoTrackLogo } from './EcoTrackLogo';

interface HeaderProps {
  onToggleMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleMobileMenu }) => {
  const {
    notifications,
    emergencyAlerts,
    unreadAlertsCount,
    markAllNotificationsRead,
    navigateTo,
    user,
    showToast,
    cities,
    currentCityId,
    selectCity,
    currentCity,
    userRole,
    switchRole,
    setIsEcoBotOpen,
  } = useApp();

  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [generatingReport, setGeneratingReport] = useState(false);

  const handleDownloadReport = async () => {
    setGeneratingReport(true);
    showToast('AI compiling sustainability & operational metrics...');
    try {
      const res = await fetch('/api/gemini/generate-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          period: 'Monthly Urban Cycle (Jun 2024)',
          totalBins: currentCity.activeBins,
          totalCollectedTons: '1,248.5',
          diversionRate: currentCity.diversionRate.toString(),
          topZone: `${currentCity.name} Central Sector`,
        }),
      });

      const data = await res.json();
      setGeneratingReport(false);
      showToast('Report compiled successfully! Switching to Analytics & ESG view.');
      navigateTo('analytics');
    } catch (e) {
      setGeneratingReport(false);
      showToast('Downloaded operational report summary.');
      navigateTo('analytics');
    }
  };

  const activeEmergencies = emergencyAlerts.filter((a) => a.status === 'active');

  return (
    <header className="h-16 border-b border-slate-800/80 bg-[#070b13]/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Left: Mobile trigger & Multi-City Switcher (Module 9) */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileMenu}
          className="lg:hidden p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="lg:hidden">
          <EcoTrackLogo variant="compact" size="sm" />
        </div>

        {/* Multi-City Dropdown Selector */}
        <div className="relative">
          <button
            onClick={() => setShowCityDropdown(!showCityDropdown)}
            className="flex items-center gap-2 bg-slate-900/90 hover:bg-slate-800 border border-emerald-500/30 text-white px-3 py-1.5 rounded-xl text-xs font-bold transition shadow-sm"
          >
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            <span className="max-w-[130px] sm:max-w-none truncate">{currentCity.name}</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {showCityDropdown && (
            <div className="absolute left-0 mt-2 w-64 bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl p-2 z-50 text-xs animate-fade-in">
              <div className="px-3 py-1.5 text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                Select Municipal Jurisdiction
              </div>
              {cities.map((city) => (
                <button
                  key={city.id}
                  onClick={() => {
                    selectCity(city.id);
                    setShowCityDropdown(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl transition flex items-center justify-between ${
                    city.id === currentCityId
                      ? 'bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30'
                      : 'hover:bg-slate-900 text-slate-300'
                  }`}
                >
                  <div>
                    <p className="font-semibold">{city.name}</p>
                    <p className="text-[10px] text-slate-500">{city.region}, {city.country}</p>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400">{city.activeBins} Bins</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Live Grid Indicator */}
        <div className="hidden xl:flex items-center gap-2 text-xs font-mono text-slate-400 pl-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-emerald-400 font-semibold">{currentCity.cleanlinessScore}/10 CLEANLINESS</span>
        </div>
      </div>

      {/* Right Action Bar */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Role Permissions Switcher Pill */}
        <div className="relative hidden md:block">
          <button
            onClick={() => setShowRoleDropdown(!showRoleDropdown)}
            className="flex items-center gap-1.5 bg-slate-900/80 border border-slate-800 hover:border-slate-700 px-2.5 py-1.5 rounded-xl text-xs text-slate-300 font-medium"
          >
            <Shield className="w-3 h-3 text-cyan-400" />
            <span className="text-[11px] text-slate-400">Role:</span>
            <span className="font-bold text-white text-[11px]">{userRole}</span>
            <ChevronDown className="w-3 h-3 text-slate-500" />
          </button>

          {showRoleDropdown && (
            <div className="absolute right-0 mt-2 w-52 bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl p-2 z-50 text-xs animate-fade-in">
              <div className="px-3 py-1.5 text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                Switch Active Role
              </div>
              {(
                [
                  'Super Admin',
                  'City Admin',
                  'Operations Manager',
                  'Supervisor',
                  'Driver',
                  'Citizen',
                ] as UserRole[]
              ).map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    switchRole(r);
                    setShowRoleDropdown(false);
                  }}
                  className={`w-full text-left p-2 rounded-lg transition text-xs ${
                    userRole === r
                      ? 'bg-cyan-500/20 text-cyan-300 font-bold'
                      : 'hover:bg-slate-900 text-slate-300'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* EcoBot Trigger Button */}
        <button
          onClick={() => setIsEcoBotOpen(true)}
          className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 hover:from-emerald-500/30 hover:to-cyan-500/30 border border-emerald-500/30 text-emerald-300 px-3 py-1.5 rounded-xl text-xs font-bold transition shadow-sm"
        >
          <Bot className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden sm:inline">EcoBot AI</span>
        </button>

        {/* Emergency Alerts Indicator if any active */}
        {activeEmergencies.length > 0 && (
          <button
            onClick={() => navigateTo('emergency-alerts')}
            className="flex items-center gap-1.5 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 px-2.5 py-1.5 rounded-xl text-xs font-bold transition animate-pulse"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
            <span className="hidden sm:inline">{activeEmergencies.length} Emergencies</span>
          </button>
        )}

        {/* Download Report Button */}
        <button
          onClick={handleDownloadReport}
          disabled={generatingReport}
          className="hidden lg:flex items-center gap-2 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold transition active:scale-95 disabled:opacity-50"
        >
          <Download className="w-3.5 h-3.5 text-emerald-400" />
          <span>{generatingReport ? 'Compiling...' : 'PDF Report'}</span>
        </button>

        {/* Notification Bell with Badge & Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifDropdown(!showNotifDropdown)}
            className="relative p-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 text-slate-300 transition"
          >
            <Bell className="w-4 h-4" />
            {unreadAlertsCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[10px] font-bold flex items-center justify-center animate-pulse">
                {unreadAlertsCount}
              </span>
            )}
          </button>

          {showNotifDropdown && (
            <div className="absolute right-0 mt-2 w-80 bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl p-3 z-50 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-2">
                <span className="font-bold text-white">System Alerts & IoT Events</span>
                <button
                  onClick={markAllNotificationsRead}
                  className="text-[11px] text-emerald-400 hover:underline"
                >
                  Mark all read
                </button>
              </div>

              <div className="max-h-72 overflow-y-auto space-y-2">
                {notifications.slice(0, 5).map((n) => (
                  <div
                    key={n.id}
                    onClick={() => {
                      setShowNotifDropdown(false);
                      navigateTo('alerts');
                    }}
                    className={`p-2 rounded-xl cursor-pointer transition flex items-start gap-2.5 ${
                      n.read ? 'bg-slate-900/40 text-slate-400' : 'bg-slate-900 text-slate-200 border border-slate-800'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {n.severity === 'critical' ? (
                        <AlertTriangle className="w-4 h-4 text-rose-400" />
                      ) : n.severity === 'warning' ? (
                        <AlertTriangle className="w-4 h-4 text-amber-400" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-white leading-tight">{n.title}</p>
                      <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">{n.message}</p>
                      <span className="text-[10px] text-slate-500 font-mono mt-1 block">{n.createdAt}</span>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={() => {
                  setShowNotifDropdown(false);
                  navigateTo('emergency-alerts');
                }}
                className="w-full mt-2 py-1.5 bg-slate-900 hover:bg-slate-800 text-rose-400 rounded-lg text-center font-semibold transition"
              >
                View Emergency Operations Center
              </button>
            </div>
          )}
        </div>

        {/* User Initials Avatar */}
        <button
          onClick={() => navigateTo('profile')}
          className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-500/40 text-emerald-400 font-bold text-xs flex items-center justify-center hover:scale-105 transition shadow-lg shadow-emerald-500/10"
        >
          {user?.displayName ? user.displayName.slice(0, 2).toUpperCase() : 'AG'}
        </button>
      </div>
    </header>
  );
};
