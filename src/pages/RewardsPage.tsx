import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  Trophy,
  Sparkles,
  Gift,
  Target,
  CheckCircle2,
  TrendingUp,
  TreePine,
  Zap,
  ShoppingBag,
  Bus,
  ShieldCheck,
  Flame,
  Star,
  Users,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const RewardsPage: React.FC = () => {
  const { challenges, claimChallengeReward, deductPoints, leaderboard, userPoints, user, showToast } = useApp();
  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [activeTab, setActiveTab] = useState<'challenges' | 'leaderboard' | 'store'>('challenges');

  const filteredChallenges = challenges.filter(
    (c) => filterCategory === 'All' || c.category === filterCategory
  );

  const handleClaim = (id: string, pts: number) => {
    claimChallengeReward(id);
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#10b981', '#06b6d4', '#f59e0b', '#8b5cf6'],
    });
  };

  const storeItems = [
    {
      id: 'store-1',
      title: 'Metro Rapid Green Transit 7-Day Pass',
      cost: 500,
      icon: <Bus className="w-6 h-6 text-emerald-400" />,
      desc: 'Free zero-emission electric bus and light rail access.',
      category: 'Transit',
    },
    {
      id: 'store-2',
      title: 'Native Urban Tree Planted in Your Name',
      cost: 800,
      icon: <TreePine className="w-6 h-6 text-emerald-400" />,
      desc: 'GPS-tagged urban rewilding tree planted with municipal certificate.',
      category: 'Ecology',
    },
    {
      id: 'store-3',
      title: '$25 Zero-Waste Bulk Grocer Voucher',
      cost: 1200,
      icon: <ShoppingBag className="w-6 h-6 text-cyan-400" />,
      desc: 'Redeemable at package-free co-ops across the metropolitan area.',
      category: 'Lifestyle',
    },
    {
      id: 'store-4',
      title: 'Solar Grid Utility Rebate ($50 Credit)',
      cost: 2000,
      icon: <Zap className="w-6 h-6 text-amber-400" />,
      desc: 'Direct credit towards monthly community renewable energy bill.',
      category: 'Energy',
    },
  ];

  const handleRedeem = (item: typeof storeItems[0]) => {
    if (userPoints < item.cost) {
      showToast(`Need ${item.cost - userPoints} more points to redeem ${item.title}`);
      return;
    }
    const success = deductPoints(item.cost, item.title);
    if (!success) return;

    showToast(`🎉 Successfully redeemed: ${item.title}! Voucher voucher delivered to ${user?.email || 'account'}`);
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 },
    });
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Award className="w-4 h-4" />
            </div>
            <h1 className="text-xl font-extrabold text-white tracking-tight">
              Sustainability Rewards & Gamification
            </h1>
            <span className="text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30">
              MODULE 10 • ECO-CREDITS
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Complete daily segregation challenges, report municipal overflows, and earn certified municipal EcoCredits.
          </p>
        </div>

        {/* User Points Badge */}
        <div className="bg-gradient-to-r from-amber-500/20 via-emerald-500/20 to-cyan-500/20 border border-amber-500/40 p-3 rounded-2xl flex items-center gap-4 shadow-xl">
          <div className="w-10 h-10 rounded-xl bg-amber-500/30 border border-amber-400/50 flex items-center justify-center text-amber-300 shrink-0">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] font-mono text-amber-300/80 uppercase font-semibold">
              Current EcoBalance
            </div>
            <div className="text-2xl font-black text-white font-mono flex items-center gap-1.5">
              <span>{userPoints.toLocaleString()}</span>
              <span className="text-xs font-sans text-amber-400 font-bold">PTS</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('challenges')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'challenges'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Target className="w-4 h-4" />
          <span>Active Quests ({challenges.filter((c) => !c.completed).length})</span>
        </button>

        <button
          onClick={() => setActiveTab('leaderboard')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'leaderboard'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Trophy className="w-4 h-4" />
          <span>City Leaderboard</span>
        </button>

        <button
          onClick={() => setActiveTab('store')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'store'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Gift className="w-4 h-4" />
          <span>Redemption Marketplace</span>
        </button>
      </div>

      {/* Tab 1: Challenges */}
      {activeTab === 'challenges' && (
        <div className="space-y-4">
          {/* Category Filter */}
          <div className="flex gap-2">
            {['All', 'Recycling', 'Reporting', 'Cleanliness', 'Community'].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  filterCategory === cat
                    ? 'bg-slate-800 text-white border border-slate-700'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredChallenges.map((ch) => {
              const pct = Math.min(100, Math.round((ch.progress / ch.maxProgress) * 100));
              const canClaim = ch.progress >= ch.maxProgress && !ch.completed;

              return (
                <div
                  key={ch.id}
                  className={`bg-[#0b1220]/80 border rounded-2xl p-4 shadow-xl flex flex-col justify-between transition-all ${
                    ch.completed
                      ? 'border-emerald-500/30 bg-emerald-950/10'
                      : canClaim
                      ? 'border-amber-500/50 bg-amber-950/20 shadow-amber-950/20'
                      : 'border-slate-800'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                        {ch.category}
                      </span>
                      <div className="flex items-center gap-1 text-xs font-mono font-bold text-amber-400">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>+{ch.points} PTS</span>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-white tracking-tight">{ch.title}</h3>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{ch.description}</p>
                    </div>

                    {/* Progress Bar */}
                    <div>
                      <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1">
                        <span>Progress</span>
                        <span>
                          {ch.progress} / {ch.maxProgress} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-800/80 rounded-full h-2 overflow-hidden border border-slate-700/60">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            ch.completed
                              ? 'bg-emerald-400'
                              : canClaim
                              ? 'bg-gradient-to-r from-amber-400 to-emerald-400'
                              : 'bg-gradient-to-r from-cyan-500 to-emerald-500'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Action button */}
                  <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-500">Expires in {ch.expiresIn}</span>

                    {ch.completed ? (
                      <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Claimed</span>
                      </span>
                    ) : canClaim ? (
                      <button
                        onClick={() => handleClaim(ch.id, ch.points)}
                        className="px-3.5 py-1.5 bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-1.5 transition transform active:scale-95"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Claim +{ch.points} pts</span>
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400 font-mono">In Progress</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 2: Leaderboard */}
      {activeTab === 'leaderboard' && (
        <div className="space-y-4">
          <div className="bg-[#0b1220]/80 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <span>City-Wide Citizen Impact Honor Roll</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Top verified waste stewards, report contributors, and circular economy leaders.
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-800/60">
              {leaderboard.map((u) => {
                const isTop3 = u.rank <= 3;
                return (
                  <div
                    key={u.rank}
                    className={`p-4 flex items-center justify-between gap-4 transition ${
                      u.isCurrentUser
                        ? 'bg-emerald-500/10 border-l-4 border-emerald-400'
                        : 'hover:bg-slate-900/40'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      {/* Rank badge */}
                      <div
                        className={`w-8 h-8 rounded-xl font-mono font-black text-xs flex items-center justify-center shrink-0 ${
                          u.rank === 1
                            ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40'
                            : u.rank === 2
                            ? 'bg-slate-300/20 text-slate-200 border border-slate-300/40'
                            : u.rank === 3
                            ? 'bg-amber-700/20 text-amber-400 border border-amber-700/40'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        #{u.rank}
                      </div>

                      {/* Avatar */}
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600/30 to-cyan-600/30 border border-emerald-500/30 flex items-center justify-center font-bold text-white text-xs shrink-0">
                        {u.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white tracking-tight">{u.name}</span>
                          {u.isCurrentUser && (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                              YOU
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                          <span className="text-emerald-400 font-semibold">{u.badge}</span>
                          <span>•</span>
                          <span>{u.complaintsResolved} reports verified</span>
                          <span>•</span>
                          <span>{u.scansVerified} MRF scans</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-base font-black text-white font-mono">
                        {u.points.toLocaleString()}
                      </div>
                      <div className="text-[10px] font-mono text-amber-400 font-semibold">ECOPOINTS</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Store */}
      {activeTab === 'store' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {storeItems.map((item) => (
              <div
                key={item.id}
                className="bg-[#0b1220]/80 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow-xl flex items-start justify-between gap-4 transition"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                    {item.icon}
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono font-bold uppercase text-slate-400 px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
                      {item.category}
                    </span>
                    <h3 className="text-sm font-bold text-white mt-1">{item.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                  </div>
                </div>

                <div className="flex flex-col items-end shrink-0 gap-2">
                  <div className="text-sm font-black text-amber-400 font-mono">
                    {item.cost} PTS
                  </div>
                  <button
                    onClick={() => handleRedeem(item)}
                    disabled={userPoints < item.cost}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      userPoints >= item.cost
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/30'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    Redeem
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
