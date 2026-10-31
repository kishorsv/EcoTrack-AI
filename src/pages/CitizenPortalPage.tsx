import React, { useState } from 'react';
import {
  HeartHandshake,
  Camera,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Send,
  Trash2,
  Award,
  Sparkles,
  Filter,
  Eye,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CitizenComplaint, ComplaintStatus } from '../types';

export const CitizenPortalPage: React.FC = () => {
  const {
    complaints,
    addComplaint,
    updateComplaintStatus,
    bins,
    currentCity,
    user,
    userRole,
    userPoints,
    showToast,
  } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState<CitizenComplaint['category']>('Overflowing Bin');
  const [selectedBinId, setSelectedBinId] = useState<string>('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'report' | 'my-reports' | 'all-reports'>('report');

  const isAdminOrManager =
    userRole === 'Super Admin' || userRole === 'City Admin' || userRole === 'Operations Manager';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !location) return;

    setSubmitting(true);
    const matchedBin = bins.find((b) => b.id === selectedBinId);

    await addComplaint({
      citizenId: user?.uid || 'usr-cit-guest',
      citizenName: user?.displayName || 'Active Citizen',
      binId: selectedBinId || undefined,
      binCode: matchedBin?.code || undefined,
      title,
      description,
      location,
      category,
      imageUrl: imageUrl || undefined,
      cityId: currentCity.id,
      status: 'Submitted',
    });

    setTitle('');
    setDescription('');
    setLocation('');
    setImageUrl('');
    setSelectedBinId('');
    setSubmitting(false);
    setSelectedTab('my-reports');
  };

  const getStatusBadge = (status: ComplaintStatus) => {
    switch (status) {
      case 'Submitted':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'Acknowledged':
        return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30';
      case 'Assigned':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      case 'In Progress':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'Resolved':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      case 'Rejected':
        return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      default:
        return 'bg-slate-800 text-slate-300';
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-white tracking-tight">Citizen Cleanliness & Reporting Portal</h1>
            <span className="text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/30">
              CIVIC ENGAGEMENT
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Empowering residents of {currentCity.name} to report overflowing bins, illegal dumping, and track municipal resolution in real time.
          </p>
        </div>

        {/* Citizen Score & Points Badge */}
        <div className="flex items-center gap-3 bg-slate-900/80 border border-slate-800 px-4 py-2 rounded-2xl">
          <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center font-bold">
            <Award className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] font-mono text-slate-400 uppercase">Your Sustainability Balance</span>
            <div className="text-sm font-black text-amber-400 font-mono">{userPoints} EcoPoints</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setSelectedTab('report')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
            selectedTab === 'report'
              ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-bold shadow-md'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Submit Cleanliness Report
        </button>
        <button
          onClick={() => setSelectedTab('my-reports')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
            selectedTab === 'my-reports'
              ? 'bg-slate-800 text-emerald-400 font-bold border border-slate-700'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          My Reports ({complaints.length})
        </button>
        {isAdminOrManager && (
          <button
            onClick={() => setSelectedTab('all-reports')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
              selectedTab === 'all-reports'
                ? 'bg-slate-800 text-cyan-400 font-bold border border-slate-700'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin Review Queue ({complaints.filter((c) => c.status !== 'Resolved').length} Active)</span>
          </button>
        )}
      </div>

      {/* Tab 1: Submit Form */}
      {selectedTab === 'report' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Camera className="w-4 h-4 text-emerald-400" />
              <span>Report an Issue in {currentCity.name}</span>
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Issue Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="Overflowing Bin">Overflowing Public Bin</option>
                  <option value="Illegal Dumping">Illegal Dumping on Sidewalk/Alley</option>
                  <option value="Damaged Sensor">Damaged Sensor / Jammed Lid</option>
                  <option value="Hazardous Waste">Hazardous Waste Spillage</option>
                  <option value="Missed Collection">Missed Scheduled Collection</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Summary Title</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Bin overflowing at 4th & Market St"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Street Location</label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Near Civic Center fountain"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Related Smart Bin (Optional)</label>
                  <select
                    value={selectedBinId}
                    onChange={(e) => setSelectedBinId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="">No specific bin / General area</option>
                    {bins.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.code} — {b.name} ({b.fillLevel}%)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Detailed Description</label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the condition, spill volume, and if pedestrians are obstructed..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 resize-none"
                />
              </div>

              {/* Sample Photo selector */}
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Attach Incident Photograph</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="Enter image URL or pick preset below"
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setImageUrl(
                        'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=400&q=80'
                      )
                    }
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
                  >
                    Sample Photo
                  </button>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Verified reports earn +50 Sustainability Points</span>
                </span>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg transition active:scale-95 disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Dispatch Civic Report'}
                </button>
              </div>
            </form>
          </div>

          {/* Right Side: Cleanliness Scorecard & Nearby Stations */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-gradient-to-br from-slate-900 to-emerald-950/30 border border-emerald-500/30 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-emerald-400 uppercase font-semibold">
                  Civic Cleanliness Index
                </span>
                <span className="text-xs font-mono font-bold text-white bg-emerald-500/20 px-2 py-0.5 rounded border border-emerald-500/30">
                  {currentCity.name}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <h3 className="text-3xl font-black text-white">{currentCity.cleanlinessScore}</h3>
                <span className="text-sm font-mono text-slate-400">/ 10</span>
              </div>
              <p className="text-xs text-slate-300 leading-snug">
                Based on resolved citizen reports, automated IoT bin fill clearance speeds, and street cleanliness audits.
              </p>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-3">
              <h4 className="text-xs font-mono font-bold text-slate-400 uppercase tracking-wider">
                Nearest Public Disposal Stations
              </h4>
              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {bins.slice(0, 4).map((b) => (
                  <div key={b.id} className="p-2.5 bg-slate-950/70 border border-slate-800 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-white">{b.name}</p>
                      <p className="text-[11px] text-slate-400">{b.location}</p>
                    </div>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                        b.fillLevel >= 85 ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
                      }`}
                    >
                      {b.fillLevel}% Full
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: My Reports / All Reports Ledger */}
      {(selectedTab === 'my-reports' || selectedTab === 'all-reports') && (
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/80 text-[10px] font-mono text-slate-400 uppercase border-b border-slate-800">
                <tr>
                  <th className="p-4">Report Details & Location</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Reported By</th>
                  <th className="p-4">Status Pipeline</th>
                  <th className="p-4">Points</th>
                  <th className="p-4">Admin Dispatch Notes</th>
                  {isAdminOrManager && <th className="p-4 text-right">Update Status</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-medium">
                {complaints.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-800/40 transition">
                    <td className="p-4">
                      <p className="font-bold text-white flex items-center gap-2">
                        <span>{c.title}</span>
                        {c.binCode && (
                          <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded">
                            {c.binCode}
                          </span>
                        )}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-500" />
                        <span>{c.location}</span>
                      </p>
                    </td>

                    <td className="p-4">
                      <span className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded text-[10px] font-mono">
                        {c.category}
                      </span>
                    </td>

                    <td className="p-4 text-slate-300">
                      <p className="font-semibold">{c.citizenName}</p>
                      <p className="text-[10px] text-slate-500 font-mono">{c.createdAt}</p>
                    </td>

                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold border ${getStatusBadge(c.status)}`}>
                        {c.status}
                      </span>
                    </td>

                    <td className="p-4 font-mono font-bold text-amber-400">
                      +{c.pointsAwarded || 50} pts
                    </td>

                    <td className="p-4 text-[11px] text-slate-400 max-w-[200px] truncate">
                      {c.adminNotes || 'Queued for supervisor inspection'}
                    </td>

                    {isAdminOrManager && (
                      <td className="p-4 text-right">
                        <select
                          value={c.status}
                          onChange={(e) => updateComplaintStatus(c.id, e.target.value as ComplaintStatus)}
                          className="bg-slate-950 border border-slate-700 text-xs text-white rounded-lg px-2 py-1 focus:outline-none"
                        >
                          <option value="Submitted">Submitted</option>
                          <option value="Acknowledged">Acknowledged</option>
                          <option value="Assigned">Assigned</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                          <option value="Rejected">Rejected</option>
                        </select>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
