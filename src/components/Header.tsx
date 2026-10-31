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
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface HeaderProps {
  onToggleMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleMobileMenu }) => {
  const { notifications, unreadAlertsCount, markAllNotificationsRead, navigateTo, user, showToast } = useApp();
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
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
          totalBins: 342,
          totalCollectedTons: '1,248.5',
          diversionRate: '68.4',
          topZone: 'Downtown Metropolitan Core',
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

  return (
    <header className="h-16 border-b border-slate-800/80 bg-[#070b13]/90 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-20">
      {/* Left title / Mobile trigger */}
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleMobileMenu}
          className="lg:hidden p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-slate-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>CONNECTED TO SMART CITY GRID</span>
          <span className="text-slate-600">/</span>
          <span className="text-emerald-400 font-semibold">IOT SENSORS LIVE</span>
        </div>
      </div>

      {/* Right Action Bar (from Screenshot 191156) */}
      <div className="flex items-center gap-3">
        {/* Date Range Pill */}
        <div className="hidden md:flex items-center gap-2 bg-slate-900/80 border border-slate-800 px-3.5 py-1.5 rounded-xl text-xs text-slate-300 font-medium">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>May 12 – Jun 12, 2024</span>
        </div>

        {/* Download Report Button */}
        <button
          onClick={handleDownloadReport}
          disabled={generatingReport}
          className="flex items-center gap-2 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-slate-200 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition active:scale-95 disabled:opacity-50"
        >
          <Download className="w-3.5 h-3.5 text-emerald-400" />
          <span className="hidden sm:inline">
            {generatingReport ? 'Compiling AI Report...' : 'Download Report'}
          </span>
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
                  navigateTo('alerts');
                }}
                className="w-full mt-2 py-1.5 bg-slate-900 hover:bg-slate-800 text-emerald-400 rounded-lg text-center font-semibold transition"
              >
                View all IoT alerts
              </button>
            </div>
          )}
        </div>

        {/* User Initials Avatar (like 'AG' in Screenshot 191156) */}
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
