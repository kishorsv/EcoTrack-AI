import React, { useState } from 'react';
import { Mail, ArrowLeft, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EcoTrackLogo } from '../components/EcoTrackLogo';

export const ForgotPasswordPage: React.FC = () => {
  const { navigateTo, resetPassword, showToast } = useApp();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setErrorMessage(null);

    const res = await resetPassword(email);
    setLoading(false);
    if (res.success) {
      setSent(true);
    } else {
      setErrorMessage(res.error || 'Could not send reset email. Verify the address.');
    }
  };

  return (
    <div className="min-h-screen bg-[#060a12] flex items-center justify-center p-4 relative overflow-hidden selection:bg-emerald-500/30 selection:text-emerald-300">
      <div className="absolute inset-0 bg-[radial-gradient(#10b98115_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

      <div className="w-full max-w-md bg-[#080d16]/90 border border-slate-800 rounded-3xl p-8 shadow-2xl relative z-10 backdrop-blur-2xl">
        <button
          onClick={() => navigateTo('signin')}
          className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 mb-6 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sign In</span>
        </button>

        <div className="flex flex-col items-center text-center mb-6">
          <EcoTrackLogo variant="login" size="lg" className="mb-3" />
          <h1 className="text-xl font-black text-white tracking-tight">Reset Password</h1>
          <p className="text-xs text-slate-400 mt-1">
            Enter your municipal or citizen email to receive password reset instructions
          </p>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 rounded-2xl bg-rose-950/40 border border-rose-500/50 flex items-center gap-2.5 text-xs text-rose-300 animate-fade-in">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {sent ? (
          <div className="p-5 bg-emerald-950/20 border border-emerald-500/40 rounded-2xl text-center space-y-3 animate-fade-in">
            <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-white">Reset Link Dispatched</h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              We have dispatched a password recovery link to{' '}
              <strong className="text-emerald-400 font-mono">{email}</strong>. Please check your inbox and spam folder.
            </p>
            <div className="pt-2 flex flex-col gap-2">
              <button
                onClick={() => navigateTo('signin')}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg transition"
              >
                Return to Login
              </button>
              <button
                onClick={() => setSent(false)}
                className="text-xs text-slate-400 hover:text-slate-200"
              >
                Try different email address
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[11px] font-mono text-slate-400 block mb-1">Registered Email</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="operator@ecotrack.ai"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/30 disabled:opacity-50"
            >
              {loading ? (
                <span>Dispatching Email...</span>
              ) : (
                <span>Send Password Reset Instructions</span>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
