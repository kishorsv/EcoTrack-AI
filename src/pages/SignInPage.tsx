import React, { useState } from 'react';
import {
  Mail,
  Lock,
  ArrowRight,
  ShieldCheck,
  Zap,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EcoTrackLogo } from '../components/EcoTrackLogo';

export const SignInPage: React.FC = () => {
  const { loginWithGoogle, isGoogleSigningIn, loginWithEmail, loginAsDemo, navigateTo, showToast } = useApp();
  const [email, setEmail] = useState('operator@ecotrack.ai');
  const [password, setPassword] = useState('EcoTrackSecure#2026');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    const result = await loginWithEmail(email, password);
    if (!result.success) {
      // If user doesn't exist yet in Firebase Auth, offer immediate seamless demo session
      setErrorMessage(
        result.error || 'Authentication error. You may also use 1-click Operator demo access below.'
      );
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060a12] flex items-center justify-center p-4 relative overflow-hidden selection:bg-emerald-500/30 selection:text-emerald-300">
      {/* Background cyber grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#10b98115_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

      <div className="w-full max-w-md bg-[#080d16]/90 border border-slate-800 rounded-3xl p-8 shadow-2xl relative z-10 backdrop-blur-2xl">
        {/* Brand Logo */}
        <div className="flex flex-col items-center text-center mb-6">
          <button onClick={() => navigateTo('landing')} className="mb-3 hover:opacity-90 transition">
            <EcoTrackLogo variant="login" size="xl" />
          </button>
          <p className="text-xs text-slate-400">
            Sign in to access your city command dashboard & IoT telemetry
          </p>
        </div>

        {/* Error notification banner if any */}
        {errorMessage && (
          <div className="mb-4 p-3 rounded-2xl bg-rose-950/40 border border-rose-500/50 flex items-start gap-2.5 text-xs text-rose-300 animate-fade-in">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span>{errorMessage}</span>
              <button
                type="button"
                onClick={() => loginAsDemo('Super Admin')}
                className="block mt-1 font-bold text-emerald-400 hover:underline"
              >
                Sign in with Lead Operator Demo Credentials →
              </button>
            </div>
          </div>
        )}

        {/* Quick 1-Click Demo Operator Access (Seamless) */}
        <div className="mb-5">
          <button
            onClick={() => loginAsDemo('Super Admin')}
            className="w-full py-3 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition flex items-center justify-center gap-2 active:scale-95"
          >
            <Zap className="w-4 h-4 fill-slate-950" />
            <span>Launch Operator Sandbox (Instant Access)</span>
          </button>
        </div>

        <div className="relative my-5">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-800" />
          </div>
          <div className="relative flex justify-center text-[10px] font-mono">
            <span className="bg-[#080d16] px-3 text-slate-500 uppercase">Or Sign In with Credentials</span>
          </div>
        </div>

        {/* Google OAuth Firebase */}
        <button
          type="button"
          onClick={loginWithGoogle}
          disabled={isGoogleSigningIn}
          className="w-full py-2.5 bg-slate-950 hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed text-slate-200 border border-slate-700/80 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2 mb-5 active:scale-95"
        >
          {isGoogleSigningIn ? (
            <span className="flex items-center gap-2">
              <span className="w-3.5 h-3.5 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
              <span>Connecting to Google...</span>
            </span>
          ) : (
            <>
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continue with Google Account</span>
            </>
          )}
        </button>

        {/* Email & Password Form */}
        <form onSubmit={handleEmailSubmit} className="space-y-4">
          <div>
            <label className="text-[11px] font-mono text-slate-400 block mb-1">Municipal or Citizen Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="name@city.gov or user@gmail.com"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-mono text-slate-400">Password</label>
              <button
                type="button"
                onClick={() => navigateTo('forgot-password')}
                className="text-[11px] text-emerald-400 hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-10 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-0"
              />
              <span>Remember session</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/30 disabled:opacity-50"
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>Sign In to Platform</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-800/80 text-center text-xs text-slate-400">
          <span>Don't have an account yet? </span>
          <button
            onClick={() => navigateTo('signup')}
            className="text-emerald-400 font-bold hover:underline"
          >
            Create EcoTrack profile
          </button>
        </div>
      </div>
    </div>
  );
};
