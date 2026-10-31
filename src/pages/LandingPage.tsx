import React from 'react';
import {
  Leaf,
  Sparkles,
  Box,
  Trash2,
  Navigation,
  Truck,
  BarChart3,
  ShieldCheck,
  Zap,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Activity,
  Layers,
  Cpu,
  Globe,
  Radio,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const LandingPage: React.FC = () => {
  const { navigateTo, bins, vehicles } = useApp();

  return (
    <div className="min-h-screen bg-[#060a12] text-slate-100 flex flex-col selection:bg-emerald-500/30 selection:text-emerald-300">
      {/* Top Navbar */}
      <nav className="h-20 border-b border-slate-800/80 bg-[#060a12]/80 backdrop-blur-xl sticky top-0 z-50 px-6 lg:px-12 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-lg shadow-emerald-500/10">
            <Leaf className="w-5 h-5" />
          </div>
          <div>
            <div className="text-lg font-black tracking-tight text-white flex items-center gap-1.5">
              <span>EcoTrack</span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold">
                AI
              </span>
            </div>
            <p className="text-[10px] font-mono text-slate-400">Urban Waste & Eco Intelligence</p>
          </div>
        </div>

        {/* Center links */}
        <div className="hidden md:flex items-center gap-8 text-xs font-semibold text-slate-300">
          <button onClick={() => navigateTo('dashboard')} className="hover:text-emerald-400 transition">
            Dashboard
          </button>
          <button onClick={() => navigateTo('smart-city')} className="hover:text-emerald-400 transition flex items-center gap-1">
            <span>3D Command Center</span>
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
          </button>
          <button onClick={() => navigateTo('waste-lab')} className="hover:text-emerald-400 transition flex items-center gap-1">
            <span>AI Waste Lab</span>
            <Sparkles className="w-3 h-3 text-emerald-400" />
          </button>
          <button onClick={() => navigateTo('smart-bins')} className="hover:text-emerald-400 transition">
            Smart Bins
          </button>
          <button onClick={() => navigateTo('route-planner')} className="hover:text-emerald-400 transition">
            Fleet Routing
          </button>
          <button onClick={() => navigateTo('analytics')} className="hover:text-emerald-400 transition">
            ESG Analytics
          </button>
        </div>

        {/* Right CTA */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigateTo('signin')}
            className="text-xs font-bold text-slate-300 hover:text-white px-3 py-2 transition"
          >
            Sign In
          </button>
          <button
            onClick={() => navigateTo('dashboard')}
            className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 flex items-center gap-1.5 transition active:scale-95"
          >
            <span>Launch Platform</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-16 pb-20 px-6 lg:px-12 max-w-7xl mx-auto flex flex-col items-center text-center">
        {/* Glow backdrop */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-emerald-500/10 blur-[130px] rounded-full pointer-events-none" />

        {/* Pill Tag */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-semibold mb-6 shadow-xl">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          <span>AI-POWERED URBAN CIRCULARITY & SMART BIN IOT</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        </div>

        {/* Main Headline */}
        <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight max-w-4xl leading-[1.12]">
          Intelligent Waste Infrastructure for{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-cyan-400 to-emerald-300">
            Carbon-Neutral Smart Cities
          </span>
        </h1>

        <p className="text-base sm:text-lg text-slate-300 mt-6 max-w-2xl leading-relaxed">
          Monitor IoT smart bins in real-time, predict bin overflows with Gemini AI, optimize autonomous collection routes, and verify ESG carbon offsets on a live 3D digital twin.
        </p>

        {/* Dual Hero CTAs */}
        <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
          <button
            onClick={() => navigateTo('smart-city')}
            className="px-6 py-3.5 bg-gradient-to-r from-emerald-500 via-emerald-400 to-cyan-400 text-slate-950 font-extrabold text-sm rounded-xl shadow-xl shadow-emerald-500/25 flex items-center gap-2 transition hover:scale-105 active:scale-95"
          >
            <Box className="w-4 h-4 fill-slate-950" />
            <span>Explore 3D Digital Twin Command Center</span>
          </button>
          <button
            onClick={() => navigateTo('waste-lab')}
            className="px-6 py-3.5 bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold text-sm rounded-xl shadow-lg transition flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>Launch AI Waste Intelligence Lab</span>
          </button>
        </div>

        {/* Live Metrics Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-4xl mt-14 pt-10 border-t border-slate-800/80">
          <div className="p-4 bg-slate-900/40 rounded-2xl border border-slate-800 text-left">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Real-Time Bins</span>
            <div className="text-2xl font-black text-white mt-1">342 Active</div>
            <p className="text-[11px] text-emerald-400 mt-0.5">Ultrasonic IoT Connected</p>
          </div>
          <div className="p-4 bg-slate-900/40 rounded-2xl border border-slate-800 text-left">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Route Optimization</span>
            <div className="text-2xl font-black text-cyan-400 mt-1">94%</div>
            <p className="text-[11px] text-slate-400 mt-0.5">-18% Fleet Fuel Burn</p>
          </div>
          <div className="p-4 bg-slate-900/40 rounded-2xl border border-slate-800 text-left">
            <span className="text-[10px] font-mono text-slate-400 uppercase">Diversion Rate</span>
            <div className="text-2xl font-black text-emerald-400 mt-1">68.4%</div>
            <p className="text-[11px] text-slate-400 mt-0.5">Diverted from Landfill</p>
          </div>
          <div className="p-4 bg-slate-900/40 rounded-2xl border border-slate-800 text-left">
            <span className="text-[10px] font-mono text-slate-400 uppercase">ESG Index Score</span>
            <div className="text-2xl font-black text-purple-400 mt-1">9.4 / 10</div>
            <p className="text-[11px] text-slate-400 mt-0.5">Tier A+ Sustainability</p>
          </div>
        </div>

        {/* Hero Interactive Visual Showcase (using Screenshot 191226) */}
        <div className="mt-14 w-full rounded-3xl overflow-hidden border border-emerald-500/30 shadow-2xl relative group bg-slate-950">
          <img
            src="/public/assets/aistudio/Screenshot_2026-10-25_191226_403bfc50.png"
            alt="EcoTrack AI Smart Waste Management City Preview"
            className="w-full h-auto max-h-[580px] object-cover rounded-3xl group-hover:scale-[1.01] transition duration-700"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />

          {/* Interactive Floating Badge */}
          <div className="absolute bottom-6 left-6 right-6 flex flex-wrap items-center justify-between gap-4 bg-slate-900/80 backdrop-blur-xl p-4 rounded-2xl border border-emerald-500/30 shadow-2xl text-left">
            <div>
              <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-wider">
                Autonomous City Operations
              </span>
              <h3 className="text-base font-bold text-white mt-0.5">
                Autonomous Collection Truck "ARSASH" En Route to Civic Center Bins
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Dynamic waypoints calculated using IoT fill rates, minimizing urban idling and noise pollution.
              </p>
            </div>
            <button
              onClick={() => navigateTo('smart-city')}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition active:scale-95"
            >
              Enter Live Simulation
            </button>
          </div>
        </div>
      </section>

      {/* Feature Section: 6 Pillars of EcoTrack AI */}
      <section className="py-20 px-6 lg:px-12 max-w-7xl mx-auto border-t border-slate-800/80">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            ENTERPRISE ARCHITECTURE
          </span>
          <h2 className="text-3xl font-extrabold text-white mt-4 tracking-tight">
            Comprehensive Urban Waste & Eco Platform
          </h2>
          <p className="text-sm text-slate-400 mt-2">
            Engineered from ground up for municipal cleantech departments, commercial waste haulers, and smart city operators.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1 */}
          <div
            onClick={() => navigateTo('smart-city')}
            className="p-6 bg-slate-900/50 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-2xl transition cursor-pointer group shadow-lg"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4 group-hover:scale-110 transition">
              <Box className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition">
              3D Smart City Command Center
            </h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Full-bleed WebGL digital twin showcasing skyscrapers, smart bins with glowing beacons, and animated autonomous trucks.
            </p>
            <span className="text-xs text-emerald-400 font-semibold mt-4 inline-flex items-center gap-1 group-hover:translate-x-1 transition">
              <span>View 3D Grid</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>

          {/* Card 2 */}
          <div
            onClick={() => navigateTo('waste-lab')}
            className="p-6 bg-slate-900/50 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/40 rounded-2xl transition cursor-pointer group shadow-lg"
          >
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-4 group-hover:scale-110 transition">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition">
              Gemini AI Waste Intelligence
            </h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Multimodal neural classification identifying PET, HDPE, aluminum, compostables, and contamination risk in under 1 second.
            </p>
            <span className="text-xs text-cyan-400 font-semibold mt-4 inline-flex items-center gap-1 group-hover:translate-x-1 transition">
              <span>Test AI Classifier</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>

          {/* Card 3 */}
          <div
            onClick={() => navigateTo('route-planner')}
            className="p-6 bg-slate-900/50 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-2xl transition cursor-pointer group shadow-lg"
          >
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 mb-4 group-hover:scale-110 transition">
              <Navigation className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white group-hover:text-purple-300 transition">
              Autonomous Route Dispatch
            </h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Heuristic vehicle routing prioritizing overflowing bins, traffic congestion patterns, and zero-emission vehicle ranges.
            </p>
            <span className="text-xs text-purple-400 font-semibold mt-4 inline-flex items-center gap-1 group-hover:translate-x-1 transition">
              <span>Plan Collection Route</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>

          {/* Card 4 */}
          <div
            onClick={() => navigateTo('smart-bins')}
            className="p-6 bg-slate-900/50 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-2xl transition cursor-pointer group shadow-lg"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4 group-hover:scale-110 transition">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition">
              Smart IoT Bin Telemetry
            </h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Monitor ultrasonic fill levels, internal temperatures, solar battery voltages, and tamper sensors across municipal zones.
            </p>
            <span className="text-xs text-emerald-400 font-semibold mt-4 inline-flex items-center gap-1 group-hover:translate-x-1 transition">
              <span>Manage Smart Bins</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>

          {/* Card 5 */}
          <div
            onClick={() => navigateTo('analytics')}
            className="p-6 bg-slate-900/50 hover:bg-slate-900 border border-slate-800 hover:border-cyan-500/40 rounded-2xl transition cursor-pointer group shadow-lg"
          >
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-4 group-hover:scale-110 transition">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white group-hover:text-cyan-300 transition">
              ESG Sustainability & Audit Reports
            </h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Automated corporate and municipal ESG reporting compiling verified carbon offsets, diversion percentages, and fuel savings.
            </p>
            <span className="text-xs text-cyan-400 font-semibold mt-4 inline-flex items-center gap-1 group-hover:translate-x-1 transition">
              <span>View ESG Analytics</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>

          {/* Card 6 */}
          <div
            onClick={() => navigateTo('dashboard')}
            className="p-6 bg-slate-900/50 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 rounded-2xl transition cursor-pointer group shadow-lg"
          >
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4 group-hover:scale-110 transition">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition">
              Firebase Persistent Architecture
            </h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Enterprise Firestore real-time synchronization, role-based access control, and audited tamper-proof collection histories.
            </p>
            <span className="text-xs text-emerald-400 font-semibold mt-4 inline-flex items-center gap-1 group-hover:translate-x-1 transition">
              <span>Access Operator Console</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </section>

      {/* Holographic Pedestal Showcase (using Screenshot 191250) */}
      <section className="py-16 px-6 lg:px-12 max-w-7xl mx-auto">
        <div className="bg-gradient-to-br from-slate-950 via-[#0a111e] to-slate-950 border border-emerald-500/30 rounded-3xl p-8 lg:p-12 relative overflow-hidden shadow-2xl flex flex-col lg:flex-row items-center gap-10">
          <div className="flex-1 space-y-5">
            <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-widest bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20">
              NEXT-GEN URBAN TWIN
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Interactive 3D Digital Twin Command Pedestal
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Experience your city as a living holographic matrix. Track energy grid data, high-density collection corridors, and industrial telemetry with frictionless camera orbit and real-time sensor pinging.
            </p>
            <div className="space-y-2 pt-2">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Zero-latency WebGL Three.js render pipeline with soft PBR shadows</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Interactive smart bins with color-coded fill level beacons</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Animated collection compactor trucks operating across transit lines</span>
              </div>
            </div>
            <button
              onClick={() => navigateTo('smart-city')}
              className="mt-4 px-6 py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition active:scale-95"
            >
              Launch 3D Command Center
            </button>
          </div>

          <div className="flex-1 w-full max-w-md lg:max-w-none">
            <div className="rounded-2xl overflow-hidden border border-cyan-500/40 shadow-2xl shadow-cyan-500/10">
              <img
                src="/public/assets/aistudio/Screenshot_2026-10-25_191250_23717e4e.png"
                alt="3D Holographic City Pedestal"
                className="w-full h-auto object-cover rounded-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800 bg-[#050810] py-12 px-6 lg:px-12 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <Leaf className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-white text-sm">EcoTrack AI</p>
              <p className="text-[11px] text-slate-500">Track. Analyze. Reduce. • Built on Google AI Studio & Firebase</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-slate-400 font-medium">
            <button onClick={() => navigateTo('dashboard')} className="hover:text-emerald-400 transition">
              Dashboard
            </button>
            <button onClick={() => navigateTo('smart-city')} className="hover:text-emerald-400 transition">
              3D Smart City
            </button>
            <button onClick={() => navigateTo('waste-lab')} className="hover:text-emerald-400 transition">
              AI Waste Lab
            </button>
            <button onClick={() => navigateTo('smart-bins')} className="hover:text-emerald-400 transition">
              Smart Bins
            </button>
            <button onClick={() => navigateTo('route-planner')} className="hover:text-emerald-400 transition">
              Route Planner
            </button>
            <button onClick={() => navigateTo('fleet')} className="hover:text-emerald-400 transition">
              Fleet
            </button>
            <button onClick={() => navigateTo('analytics')} className="hover:text-emerald-400 transition">
              Analytics
            </button>
            <button onClick={() => navigateTo('alerts')} className="hover:text-emerald-400 transition">
              Alerts
            </button>
            <button onClick={() => navigateTo('profile')} className="hover:text-emerald-400 transition">
              Profile
            </button>
            <button onClick={() => navigateTo('settings')} className="hover:text-emerald-400 transition">
              Settings
            </button>
          </div>

          <p className="text-[11px] text-slate-600 font-mono">
            © 2026 EcoTrack AI Platform. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};
