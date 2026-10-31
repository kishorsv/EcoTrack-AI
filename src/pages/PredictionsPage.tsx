import React, { useState } from 'react';
import {
  TrendingUp,
  Clock,
  AlertTriangle,
  Sparkles,
  Calendar,
  Layers,
  ArrowRight,
  RefreshCw,
  CheckCircle2,
  BarChart2,
  ShieldAlert,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const PredictionsPage: React.FC = () => {
  const { predictions, refreshPredictions, bins, currentCity, showToast, navigateTo, collectBinNow } = useApp();
  const [forecastDays, setForecastDays] = useState<'3d' | '7d' | '14d'>('7d');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    refreshPredictions();
    setTimeout(() => {
      setIsRefreshing(false);
    }, 800);
  };

  const handleDispatchAction = (binId: string) => {
    collectBinNow(binId);
    showToast('Preventive pickup dispatched before overflow limit reached.');
  };

  const criticalCount = predictions.filter((p) => p.riskLevel === 'Critical' || p.riskLevel === 'High').length;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-white tracking-tight">AI Predictive Waste Intelligence Center</h1>
            <span className="text-[10px] font-mono font-bold bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded border border-purple-500/30">
              LSTM + GEMINI PROJECTIONS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Predict smart bin overflows, forecast zone collection demand, and detect unusual accumulation anomalies for {currentCity.name}.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold rounded-xl transition flex items-center gap-2 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-purple-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>Recalculate Models</span>
          </button>
          <button
            onClick={() => {
              showToast('Automated collection schedules updated across fleet routes.');
              navigateTo('route-planner');
            }}
            className="px-4 py-2 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-400 hover:to-indigo-400 text-white font-bold text-xs rounded-xl shadow-lg shadow-purple-500/20 flex items-center gap-2 transition active:scale-95"
          >
            <Sparkles className="w-4 h-4" />
            <span>Apply Schedules to Fleet</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Immediate Overflow Risk</span>
          <div className="text-2xl font-black text-rose-400 mt-1">{criticalCount} Stations</div>
          <span className="text-[11px] text-slate-400 font-mono">Predicted full &lt; 2.5 hours</span>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Forecasted Daily Generation</span>
          <div className="text-2xl font-black text-cyan-400 mt-1">42.8 Tons</div>
          <span className="text-[11px] text-emerald-400 font-semibold">▲ 3.2% weekend surge</span>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Model Prediction Accuracy</span>
          <div className="text-2xl font-black text-emerald-400 mt-1">96.4%</div>
          <span className="text-[11px] text-slate-400 font-mono">Validated vs sensor timestamps</span>
        </div>

        <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-2xl">
          <span className="text-[10px] font-mono text-slate-400 uppercase">Preventable Urban Spills</span>
          <div className="text-2xl font-black text-purple-400 mt-1">98.2%</div>
          <span className="text-[11px] text-slate-400">Zero sidewalk overflow goal</span>
        </div>
      </div>

      {/* High-Risk Overflow Predictions Table */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-purple-400" />
              <span>Prioritized Receptacle Overflow Trajectory</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Ranked by shortest time-to-full threshold based on real-time ultrasonic slope
            </p>
          </div>
          <span className="text-xs font-mono text-purple-300 bg-purple-500/10 px-2.5 py-1 rounded-lg border border-purple-500/20">
            AUTO-PRIORITIZED
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/80 text-[10px] font-mono text-slate-400 uppercase border-b border-slate-800">
              <tr>
                <th className="p-3.5">Receptacle ID & Location</th>
                <th className="p-3.5">Current Fill</th>
                <th className="p-3.5">Time to 100%</th>
                <th className="p-3.5">Predicted Timestamp</th>
                <th className="p-3.5">Risk Rating</th>
                <th className="p-3.5">AI Recommended Action</th>
                <th className="p-3.5 text-right">Preventive Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {predictions.map((p) => {
                const isCrit = p.riskLevel === 'Critical';
                const isHigh = p.riskLevel === 'High';

                return (
                  <tr key={p.binId} className="hover:bg-slate-800/40 transition">
                    <td className="p-3.5">
                      <p className="font-bold text-white flex items-center gap-2">
                        <span>{p.location}</span>
                        <span className="text-[10px] font-mono text-purple-400 bg-purple-500/10 px-1.5 py-0.5 rounded">
                          {p.binCode}
                        </span>
                      </p>
                    </td>

                    <td className="p-3.5 font-mono font-bold">
                      <span className={isCrit ? 'text-rose-400' : isHigh ? 'text-amber-400' : 'text-emerald-400'}>
                        {p.currentFill}%
                      </span>
                    </td>

                    <td className="p-3.5 font-mono text-slate-200">
                      {p.hoursUntilFull < 1 ? `${Math.round(p.hoursUntilFull * 60)} mins` : `${p.hoursUntilFull} hrs`}
                    </td>

                    <td className="p-3.5 font-mono text-slate-400">{p.predictedTime}</td>

                    <td className="p-3.5">
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                          isCrit
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : isHigh
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {p.riskLevel}
                      </span>
                    </td>

                    <td className="p-3.5 text-slate-300 text-[11px]">{p.recommendedAction}</td>

                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => handleDispatchAction(p.binId)}
                        className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-lg transition active:scale-95 shadow-md shadow-purple-500/10"
                      >
                        Clear Now
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Forecast Charts & Weekly Demand Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Demand Forecast (lg:col-span-7) */}
        <div className="lg:col-span-7 bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Weekly Waste Generation Forecast (Tons)</h3>
              <p className="text-xs text-slate-400">Comparing expected accumulation vs optimal depot handling capacity</p>
            </div>
            <div className="flex gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
              {(['3d', '7d', '14d'] as const).map((d) => (
                <button
                  key={d}
                  onClick={() => setForecastDays(d)}
                  className={`px-2.5 py-1 rounded-lg font-mono uppercase transition ${
                    forecastDays === d ? 'bg-purple-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="h-56 flex items-end gap-3 pt-6 pb-2 px-2 border-b border-slate-800">
            {[
              { day: 'Mon', gen: 38, capacity: 45 },
              { day: 'Tue', gen: 42, capacity: 45 },
              { day: 'Wed', gen: 40, capacity: 45 },
              { day: 'Thu', gen: 44, capacity: 45 },
              { day: 'Fri (Peak)', gen: 52, capacity: 50 },
              { day: 'Sat (Market)', gen: 56, capacity: 55 },
              { day: 'Sun', gen: 36, capacity: 45 },
            ].map((bar, i) => (
              <div key={i} className="flex-1 flex flex-col items-center h-full justify-end group relative">
                <div className="opacity-0 group-hover:opacity-100 transition absolute bottom-full mb-2 bg-slate-950 border border-slate-700 text-[10px] font-mono px-2 py-1 rounded shadow-xl whitespace-nowrap z-10 pointer-events-none">
                  <p className="text-purple-400">Predicted: {bar.gen} Tons</p>
                  <p className="text-slate-400">Capacity: {bar.capacity} Tons</p>
                </div>

                <div className="w-full max-w-[20px] flex flex-col rounded-t overflow-hidden">
                  <div
                    className={`${
                      bar.gen > bar.capacity ? 'bg-rose-500' : 'bg-purple-500'
                    } w-full transition group-hover:brightness-125`}
                    style={{ height: `${(bar.gen / 60) * 100}%` }}
                  />
                </div>
                <span className="text-[10px] font-mono text-slate-400 mt-2">{bar.day}</span>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-purple-500" />
                <span>Normal Inflow</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-rose-500" />
                <span>Capacity Surge Warning (&gt;50T)</span>
              </span>
            </div>
            <span className="text-[11px] font-mono text-purple-400 font-semibold">Gemini Predictive Model v2.4</span>
          </div>
        </div>

        {/* AI Operational Recommendations Card (lg:col-span-5) */}
        <div className="lg:col-span-5 bg-gradient-to-br from-purple-950/30 to-slate-900 border border-purple-500/30 rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-purple-300 uppercase font-mono tracking-wider">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>AI Operational Advice</span>
            </div>
            <h3 className="text-base font-bold text-white mt-1">Autonomous Dispatch Directives</h3>

            <div className="space-y-3 mt-4 text-xs text-slate-300">
              <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl">
                <span className="font-mono text-rose-400 font-bold uppercase text-[10px] block mb-1">
                  1. Early Friday Dispatch Shift
                </span>
                <p className="leading-snug">
                  Shift Route Downtown North departure 45 minutes earlier to intercept the 52-ton accumulation surge.
                </p>
              </div>

              <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl">
                <span className="font-mono text-cyan-400 font-bold uppercase text-[10px] block mb-1">
                  2. Pier 14 Secondary Receptacle
                </span>
                <p className="leading-snug">
                  Deploy an additional mobile eco-pod to Harbor Promenade due to weekend boardwalk pedestrian density.
                </p>
              </div>

              <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl">
                <span className="font-mono text-emerald-400 font-bold uppercase text-[10px] block mb-1">
                  3. Organic Composting Diversion
                </span>
                <p className="leading-snug">
                  Civic Center organic accumulation rate is up +14%. Re-route to anaerobic digester facility #2.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              showToast('Directives synced with active dispatch controllers.');
              navigateTo('route-planner');
            }}
            className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-purple-300 border border-purple-500/30 font-bold rounded-xl text-xs transition text-center"
          >
            Review Route Impact on Map
          </button>
        </div>
      </div>
    </div>
  );
};
