import React, { useState } from 'react';
import { useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { LandingPage } from './pages/LandingPage';
import { SignInPage } from './pages/SignInPage';
import { SignUpPage } from './pages/SignUpPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { DashboardPage } from './pages/DashboardPage';
import { SmartCityPage } from './pages/SmartCityPage';
import { WasteLabPage } from './pages/WasteLabPage';
import { SmartBinsPage } from './pages/SmartBinsPage';
import { RoutePlannerPage } from './pages/RoutePlannerPage';
import { FleetPage } from './pages/FleetPage';
import { WorkersPage } from './pages/WorkersPage';
import { HistoryPage } from './pages/HistoryPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AlertsPage } from './pages/AlertsPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { PredictionsPage } from './pages/PredictionsPage';
import { CitizenPortalPage } from './pages/CitizenPortalPage';
import { EmergencyAlertsPage } from './pages/EmergencyAlertsPage';
import { RewardsPage } from './pages/RewardsPage';
import { SystemHealthPage } from './pages/SystemHealthPage';
import { ApiIntegrationsPage } from './pages/ApiIntegrationsPage';
import { EcoBotChat } from './components/EcoBotChat';
import { CheckCircle2, X } from 'lucide-react';

export const App: React.FC = () => {
  const { currentPage, toastMessage } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Standalone full-bleed views
  if (currentPage === 'landing') {
    return <LandingPage />;
  }
  if (currentPage === 'signin') {
    return <SignInPage />;
  }
  if (currentPage === 'signup') {
    return <SignUpPage />;
  }
  if (currentPage === 'forgot-password') {
    return <ForgotPasswordPage />;
  }

  // Dashboard & Command Center Layout
  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'smart-city':
        return <SmartCityPage />;
      case 'waste-lab':
        return <WasteLabPage />;
      case 'smart-bins':
        return <SmartBinsPage />;
      case 'route-planner':
        return <RoutePlannerPage />;
      case 'fleet':
        return <FleetPage />;
      case 'workers':
        return <WorkersPage />;
      case 'history':
        return <HistoryPage />;
      case 'analytics':
        return <AnalyticsPage />;
      case 'alerts':
        return <AlertsPage />;
      case 'predictions':
        return <PredictionsPage />;
      case 'citizen-portal':
        return <CitizenPortalPage />;
      case 'emergency-alerts':
        return <EmergencyAlertsPage />;
      case 'rewards':
        return <RewardsPage />;
      case 'profile':
        return <ProfilePage />;
      case 'system-health':
        return <SystemHealthPage />;
      case 'api-integrations':
        return <ApiIntegrationsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className="min-h-screen bg-[#060a12] text-slate-100 flex flex-col antialiased">
      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <Sidebar />
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex animate-fade-in">
            <div
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative z-10 w-64 bg-[#080d16] h-full shadow-2xl flex flex-col">
              <div className="absolute top-3 right-3 z-20">
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
                  aria-label="Close mobile navigation"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <Sidebar onNavigate={() => setMobileMenuOpen(false)} />
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <Header onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)} />

          <main className="flex-1 pb-16">{renderCurrentPage()}</main>
        </div>
      </div>

      {/* Persistent EcoBot AI Conversational Assistant */}
      <EcoBotChat />

      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-emerald-500/50 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 backdrop-blur-xl animate-fade-in text-xs font-semibold">
          <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
