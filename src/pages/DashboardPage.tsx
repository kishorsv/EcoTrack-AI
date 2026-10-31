import React, { useState } from 'react';
import {
  TrendingDown,
  Sparkles,
  ArrowUpRight,
  Leaf,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Info,
  Layers,
  Zap,
  Truck,
  RotateCcw,
  BarChart2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const DashboardPage: React.FC = () => {
  const { bins, vehicles, navigateTo, notifications, collectBinNow } = useApp();
  const [timeframe, setTimeframe] = useState<'Daily' | 'Weekly' | 'Monthly'>('Daily');

  const criticalBins = bins.filter((b) => b.fillLevel >= 85);
  const avgFill = Math.round(bins.reduce((acc, b) => acc + b.fillLevel, 0) / (bins.length || 1));

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner Alert if critical overflows exist */}
      {criticalBins.length > 0 && (
        <div className="bg-gradient-to-r from-rose-950/60 to-slate-900 border border-rose-500/30 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 shrink-0">
              <AlertTriangle className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <span>{criticalBins.length} Smart Bins Near Overflow Capacity (&gt;85%)</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30">
                  ACTION REQUIRED
                </span>
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Highest fill:{' '}
                <strong className="text-rose-300">
                  {criticalBins[0].name} ({criticalBins[0].fillLevel}%)
                </strong>{' '}
                in {criticalBins[0].zone}. Automated route ready for dispatch.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => collectBinNow(criticalBins[0].id)}
              className="px-3.5 py-1.5 bg-rose-500 hover:bg-rose-600 text-white font-bold text-xs rounded-xl shadow-lg transition active:scale-95"
            >
              Dispatch Fast Clear
            </button>
            <button
              onClick={() => navigateTo('smart-city')}
              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition"
            >
              View in 3D City
            </button>
          </div>
        </div>
      )}

      {/* Grid Row 1: Overview, World Regional Map, AI Insights (exact Screenshot 191156) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Card 1: Overview (lg:col-span-3) */}
        <div className="lg:col-span-3 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400">Overview</span>
            <p className="text-xs text-slate-500 mt-1">Total Carbon & Waste Footprint</p>
            <div className="mt-2 flex items-baseline gap-2">
              <h2 className="text-3xl font-extrabold text-white tracking-tight">12,456</h2>
              <span className="text-sm font-mono text-slate-400">tCO₂e</span>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
              <TrendingDown className="w-3.5 h-3.5" />
              <span>8.4% vs Apr 12 – May 12, 2024</span>
            </div>
          </div>

          {/* Scope 1, 2, 3 Breakdown */}
          <div className="space-y-3 mt-6 pt-5 border-t border-slate-800">
            {/* Scope 1 */}
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/50 border border-slate-800/70">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-xs">
                  <Leaf className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-200">Scope 1 (Direct)</div>
                  <div className="text-[11px] font-mono text-slate-400">3,234 tCO₂e</div>
                </div>
              </div>
              <span className="text-xs font-mono text-emerald-400 font-bold">▼ 6.1%</span>
            </div>

            {/* Scope 2 */}
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/50 border border-slate-800/70">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center text-xs">
                  <Zap className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-200">Scope 2 (Energy)</div>
                  <div className="text-[11px] font-mono text-slate-400">4,556 tCO₂e</div>
                </div>
              </div>
              <span className="text-xs font-mono text-cyan-400 font-bold">▼ 9.3%</span>
            </div>

            {/* Scope 3 */}
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/50 border border-slate-800/70">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center text-xs">
                  <Truck className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-slate-200">Scope 3 (Supply/Waste)</div>
                  <div className="text-[11px] font-mono text-slate-400">4,666 tCO₂e</div>
                </div>
              </div>
              <span className="text-xs font-mono text-purple-400 font-bold">▼ 9.7%</span>
            </div>
          </div>
        </div>

        {/* Card 2: Emissions by Region Map (lg:col-span-6) */}
        <div className="lg:col-span-6 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Urban Sector & Regional Footprint</h3>
            <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              5 SECTORS ACTIVE
            </span>
          </div>

          {/* Procedural World Map Canvas / Graphic representation matching Screenshot 191156 */}
          <div className="relative my-4 h-48 sm:h-56 w-full rounded-xl bg-gradient-to-b from-[#09111c] to-[#060a12] border border-slate-800/90 overflow-hidden flex items-center justify-center">
            {/* World Grid Lines */}
            <div className="absolute inset-0 bg-[radial-gradient(#10b98115_1px,transparent_1px)] [background-size:16px_16px]" />

            {/* Simulated Continent silhouettes */}
            <svg
              className="w-full h-full text-slate-800/80 p-2"
              viewBox="0 0 800 400"
              fill="currentColor"
            >
              {/* North America */}
              <path d="M120,60 Q180,50 240,110 Q220,180 180,220 Q140,240 100,180 Q80,100 120,60 Z" opacity="0.45" />
              {/* South America */}
              <path d="M220,240 Q280,260 270,340 Q230,390 200,320 Q190,260 220,240 Z" opacity="0.4" />
              {/* Europe */}
              <path d="M380,70 Q460,60 480,130 Q430,170 380,140 Q360,90 380,70 Z" opacity="0.45" />
              {/* Africa */}
              <path d="M380,160 Q470,160 480,260 Q440,360 390,320 Q360,220 380,160 Z" opacity="0.45" />
              {/* Asia */}
              <path d="M490,60 Q660,50 710,170 Q660,240 540,200 Q480,140 490,60 Z" opacity="0.45" />
              {/* Australia */}
              <path d="M630,270 Q710,260 720,330 Q670,370 620,330 Q600,290 630,270 Z" opacity="0.4" />
            </svg>

            {/* Glowing Region Sensor Nodes with Pulsing Rings (matching Screenshot 191156) */}
            <div className="absolute top-[35%] left-[24%] group cursor-pointer">
              <span className="relative flex h-8 w-8 items-center justify-center">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-400 shadow-lg shadow-emerald-400/50" />
              </span>
              <div className="hidden group-hover:block absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 bg-slate-950 text-[10px] font-mono text-emerald-300 rounded shadow-lg whitespace-nowrap border border-slate-700">
                Downtown Core • 88% Fill
              </div>
            </div>

            <div className="absolute top-[28%] left-[50%] group cursor-pointer">
              <span className="relative flex h-7 w-7 items-center justify-center">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-50" />
                <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-400 shadow-lg shadow-emerald-400/50" />
              </span>
              <div className="hidden group-hover:block absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 bg-slate-950 text-[10px] font-mono text-emerald-300 rounded shadow-lg whitespace-nowrap border border-slate-700">
                Central Depot • 94% Efficiency
              </div>
            </div>

            <div className="absolute top-[68%] left-[76%] group cursor-pointer">
              <span className="relative flex h-6 w-6 items-center justify-center">
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-400 shadow-md shadow-emerald-400/40" />
              </span>
            </div>

            <div className="absolute top-[52%] left-[34%] group cursor-pointer">
              <span className="relative flex h-6 w-6 items-center justify-center">
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-400 shadow-md shadow-emerald-400/40" />
              </span>
            </div>
          </div>

          {/* Bottom Gradient Intensity Bar */}
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-800/80">
            <span>tCO₂e</span>
            <div className="flex items-center gap-2">
              <span>Low</span>
              <div className="w-36 h-2 rounded-full bg-gradient-to-r from-emerald-500/20 via-emerald-400 to-emerald-300 border border-emerald-500/30" />
              <span>High</span>
            </div>
          </div>
        </div>

        {/* Card 3: AI Insights & Glowing Plant (lg:col-span-3) */}
        <div className="lg:col-span-3 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-400">
              <Sparkles className="w-4 h-4" />
              <span>AI Insights</span>
            </div>
            <p className="text-xs text-slate-300 mt-3 leading-relaxed">
              Emissions from organic waste decomposition and peak-hour fleet routing are the highest contributors
              this cycle.
            </p>

            <div className="mt-4 p-3 bg-slate-950/70 border border-cyan-500/20 rounded-xl">
              <p className="text-[11px] font-bold text-cyan-300 uppercase tracking-wider font-mono">
                AI Recommendation:
              </p>
              <p className="text-xs text-slate-300 mt-1 leading-snug">
                Switching Civic Center collection to early morning off-peak window could reduce urban route emissions
                by up to <strong className="text-emerald-400 font-bold">18%</strong>.
              </p>
            </div>
          </div>

          {/* Glowing Holographic Plant Graphics (matching Screenshot 191156) */}
          <div className="mt-4 py-3 flex items-center justify-center relative">
            <div className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center relative shadow-2xl shadow-emerald-500/20">
              <Leaf className="w-10 h-10 text-emerald-400 animate-pulse" />
              <div className="absolute inset-0 rounded-full border border-dashed border-emerald-400/40 animate-[spin_10s_linear_infinite]" />
            </div>
          </div>

          <button
            onClick={() => navigateTo('waste-lab')}
            className="w-full mt-2 py-2 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 hover:from-emerald-500/30 hover:to-cyan-500/30 border border-emerald-500/40 text-emerald-300 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2"
          >
            <span>Launch AI Waste Intelligence Lab</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Grid Row 2: Emissions Over Time & Forecast (exact Screenshot 191156) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Stacked Chart Card (lg:col-span-8) */}
        <div className="lg:col-span-8 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-white">Emissions & Waste Recovered Over Time</h3>
              <p className="text-xs text-slate-500">Metric tons across verified urban sectors</p>
            </div>

            {/* Timeframe selector */}
            <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
              {(['Daily', 'Weekly', 'Monthly'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTimeframe(t)}
                  className={`px-3 py-1 rounded-lg font-medium transition ${
                    timeframe === t ? 'bg-slate-800 text-emerald-400 font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Stacked Bar Chart */}
          <div className="h-56 w-full flex items-end gap-2 pt-6 pb-2 px-2 border-b border-slate-800/80">
            {[
              { label: 'May 19', s1: 42, s2: 38, s3: 30 },
              { label: 'May 21', s1: 38, s2: 44, s3: 35 },
              { label: 'May 23', s1: 45, s2: 50, s3: 40 },
              { label: 'May 25', s1: 30, s2: 32, s3: 28 },
              { label: 'May 26', s1: 52, s2: 48, s3: 42 },
              { label: 'May 28', s1: 48, s2: 42, s3: 38 },
              { label: 'May 30', s1: 60, s2: 52, s3: 45 },
              { label: 'Jun 1', s1: 35, s2: 30, s3: 25 },
              { label: 'Jun 2', s1: 55, s2: 46, s3: 38 },
              { label: 'Jun 4', s1: 48, s2: 40, s3: 35 },
              { label: 'Jun 6', s1: 42, s2: 38, s3: 32 },
              { label: 'Jun 8', s1: 50, s2: 45, s3: 36 },
              { label: 'Jun 9', s1: 38, s2: 34, s3: 28 },
              { label: 'Jun 11', s1: 45, s2: 40, s3: 34 },
            ].map((col, idx) => {
              const totalHeight = col.s1 + col.s2 + col.s3;
              return (
                <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group relative">
                  {/* Tooltip */}
                  <div className="opacity-0 group-hover:opacity-100 transition absolute bottom-full mb-2 bg-slate-950 border border-slate-700 text-[10px] font-mono px-2 py-1 rounded shadow-xl whitespace-nowrap z-10 pointer-events-none">
                    <p className="text-emerald-400">Direct: {col.s1} t</p>
                    <p className="text-cyan-400">Energy: {col.s2} t</p>
                    <p className="text-purple-400">Waste: {col.s3} t</p>
                  </div>

                  {/* Stacked Bars */}
                  <div className="w-full max-w-[14px] flex flex-col rounded-t overflow-hidden transition group-hover:brightness-125">
                    <div className="bg-purple-500/80 w-full" style={{ height: `${col.s3}%` }} />
                    <div className="bg-cyan-500/80 w-full" style={{ height: `${col.s2}%` }} />
                    <div className="bg-emerald-500/90 w-full" style={{ height: `${col.s1}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex items-center justify-between text-xs text-slate-400 mt-4 px-2">
            <div className="flex items-center gap-5">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-emerald-500" />
                <span>Scope 1 (Fleet & Direct)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-cyan-500" />
                <span>Scope 2 (Grid & Facilities)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-purple-500" />
                <span>Scope 3 (Landfill & Processing)</span>
              </div>
            </div>
            <span className="text-[11px] font-mono text-slate-500 hidden sm:inline">Daily Sensor Aggregations</span>
          </div>
        </div>

        {/* Forecast Card (lg:col-span-4) */}
        <div className="lg:col-span-4 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <span>Emissions Forecast</span>
                <Info className="w-3.5 h-3.5 text-slate-500" />
              </h3>
              <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                AI PREDICTIVE
              </span>
            </div>

            <div className="mt-3">
              <div className="flex items-baseline gap-2">
                <h2 className="text-2xl font-extrabold text-white">14,350</h2>
                <span className="text-xs font-mono text-slate-400">tCO₂e</span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">Projected for Jul 12 – Aug 12, 2024</p>
              <div className="flex items-center gap-1 text-xs text-emerald-400 font-semibold mt-1">
                <TrendingDown className="w-3 h-3" />
                <span>5.2% vs current cycle projection</span>
              </div>
            </div>
          </div>

          {/* SVG Trendline Chart */}
          <div className="my-4 relative h-32 w-full">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 300 100">
              <defs>
                <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              {/* Actual line */}
              <path
                d="M 10,75 Q 60,82 110,65 T 200,45"
                fill="none"
                stroke="#10b981"
                strokeWidth="2.5"
              />
              {/* Dashed forecast line */}
              <path
                d="M 200,45 Q 240,55 290,70"
                fill="none"
                stroke="#10b981"
                strokeWidth="2.5"
                strokeDasharray="4 4"
              />
              {/* Point on transition */}
              <circle cx="200" cy="45" r="4" fill="#38bdf8" />
            </svg>
            <div className="absolute top-2 right-4 text-[10px] font-mono text-slate-500">Forecast Target</div>
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-3 border-t border-slate-800">
            <span>Mar</span>
            <span>Apr</span>
            <span>May</span>
            <span>Jun</span>
            <span className="text-emerald-400 font-bold">Jul</span>
            <span className="text-emerald-400 font-bold">Aug</span>
          </div>
        </div>
      </div>

      {/* Grid Row 3: Top Sources, Progress to Target, Recent Alerts (exact Screenshot 191156) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
        {/* Top Emission Sources Donut (lg:col-span-4) */}
        <div className="lg:col-span-4 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5">
          <h3 className="text-sm font-bold text-white mb-4">Top Waste & Emission Sources</h3>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Donut Chart representation */}
            <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                {/* Electricity / Processing */}
                <circle cx="50" cy="50" r="38" fill="transparent" stroke="#10b981" strokeWidth="16" strokeDasharray="87.3 238.7" strokeDashoffset="0" />
                {/* Transportation */}
                <circle cx="50" cy="50" r="38" fill="transparent" stroke="#06b6d4" strokeWidth="16" strokeDasharray="62.1 238.7" strokeDashoffset="-87.3" />
                {/* Purchased Goods */}
                <circle cx="50" cy="50" r="38" fill="transparent" stroke="#a855f7" strokeWidth="16" strokeDasharray="47.0 238.7" strokeDashoffset="-149.4" />
                {/* Other Sources */}
                <circle cx="50" cy="50" r="38" fill="transparent" stroke="#f59e0b" strokeWidth="16" strokeDasharray="42.3 238.7" strokeDashoffset="-196.4" />
              </svg>
              <div className="absolute text-center">
                <span className="text-xs font-bold text-white">12,456</span>
                <span className="text-[9px] block text-slate-400 font-mono">tCO₂e</span>
              </div>
            </div>

            {/* Breakdown List */}
            <div className="space-y-2 text-xs flex-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
                  <span className="text-slate-300">Energy & Power</span>
                </div>
                <span className="font-mono text-slate-400 font-semibold">36.6%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-sm bg-cyan-500" />
                  <span className="text-slate-300">Fleet Transport</span>
                </div>
                <span className="font-mono text-slate-400 font-semibold">26.0%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-sm bg-purple-500" />
                  <span className="text-slate-300">Packaging/Plastics</span>
                </div>
                <span className="font-mono text-slate-400 font-semibold">19.7%</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" />
                  <span className="text-slate-300">Other Urban Sources</span>
                </div>
                <span className="font-mono text-slate-400 font-semibold">17.7%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Progress to Target Gauge (lg:col-span-4) */}
        <div className="lg:col-span-4 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <span>Progress to Target</span>
                <Info className="w-3.5 h-3.5 text-slate-500" />
              </h3>
              <span className="text-xs font-mono text-slate-400">Net Zero: 2040</span>
            </div>

            <div className="flex items-center justify-center my-4">
              <div className="relative w-36 h-36 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" fill="transparent" stroke="#1e293b" strokeWidth="10" />
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="transparent"
                    stroke="#10b981"
                    strokeWidth="10"
                    strokeDasharray="251.2"
                    strokeDashoffset="145.7"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute text-center">
                  <span className="text-2xl font-black text-white">42%</span>
                  <span className="text-[10px] block text-emerald-400 font-medium">Progress</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-1.5 text-xs text-slate-300 pt-3 border-t border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Remaining to offset:</span>
              <span className="font-mono font-bold text-white">7,223 tCO₂e</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Required annual rate:</span>
              <span className="font-mono text-emerald-400 font-semibold">Reduce by 3.2% / year</span>
            </div>
          </div>
        </div>

        {/* Recent Alerts (lg:col-span-4) */}
        <div className="lg:col-span-4 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-white">Recent IoT & System Alerts</h3>
            <button
              onClick={() => navigateTo('alerts')}
              className="text-xs text-emerald-400 hover:underline font-semibold"
            >
              View all
            </button>
          </div>

          <div className="space-y-3">
            {notifications.slice(0, 3).map((notif) => (
              <div
                key={notif.id}
                onClick={() => navigateTo('alerts')}
                className="p-3 bg-slate-950/60 hover:bg-slate-950 border border-slate-800/80 rounded-xl transition cursor-pointer flex items-start gap-3"
              >
                <div className="mt-0.5 shrink-0">
                  {notif.severity === 'critical' ? (
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                  ) : notif.severity === 'warning' ? (
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-200 truncate">{notif.title}</p>
                  <p className="text-[11px] text-slate-400 line-clamp-1">{notif.message}</p>
                  <span className="text-[10px] text-slate-500 font-mono mt-1 block">{notif.createdAt}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
