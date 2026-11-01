import React from 'react';

interface EcoTrackLogoProps {
  variant?: 'full' | 'compact' | 'sidebar' | 'icon' | 'login' | 'loading';
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const EcoTrackLogo: React.FC<EcoTrackLogoProps> = ({
  variant = 'full',
  className = '',
  size = 'md',
}) => {
  // Size dimensions for the geometric emblem
  const iconDimensions = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  }[size];

  const textSizes = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-xl',
    xl: 'text-2xl',
  }[size];

  // SVG Geometric Emblem:
  // Combines a circular economy infinity/loop with a futuristic biological leaf blade
  // and central glowing AI quantum node.
  const LogoMark = (
    <div
      className={`relative ${iconDimensions} rounded-2xl bg-gradient-to-br from-[#0a1a1f] via-[#08131d] to-[#040910] p-0.5 border border-emerald-500/40 shadow-lg shadow-emerald-500/10 flex items-center justify-center group-hover:border-emerald-400 group-hover:shadow-emerald-500/20 transition-all duration-300`}
    >
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full p-1"
      >
        <defs>
          <linearGradient id="ecoGradientPrimary" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="50%" stopColor="#06b6d4" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
          <linearGradient id="ecoGradientSecondary" x1="44" y1="12" x2="12" y2="44" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
          <radialGradient id="aiCoreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#a7f3d0" stopOpacity="1" />
            <stop offset="60%" stopColor="#06b6d4" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Outer Circular Economy Ring Segment 1 */}
        <path
          d="M 24 6 C 34 6 42 14 42 24 C 42 29 40 33 36 36.5"
          stroke="url(#ecoGradientPrimary)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeDasharray="40 8"
        />

        {/* Outer Circular Economy Ring Segment 2 with arrow tip */}
        <path
          d="M 24 42 C 14 42 6 34 6 24 C 6 19 8 15 12 11.5"
          stroke="url(#ecoGradientSecondary)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeDasharray="40 8"
        />

        {/* Geometric Organic Leaf Wing (Left/Up) */}
        <path
          d="M 16 32 C 16 20 24 12 36 12 C 36 24 28 32 16 32 Z"
          fill="url(#ecoGradientPrimary)"
          fillOpacity="0.25"
          stroke="url(#ecoGradientPrimary)"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Leaf Central Bio-Circuit Vein */}
        <path
          d="M 18 30 Q 25 25 34 14"
          stroke="#34d399"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* Futuristic AI Core Node (Central pulse point) */}
        <circle cx="24" cy="24" r="4.5" fill="url(#aiCoreGlow)" />
        <circle cx="24" cy="24" r="2" fill="#ffffff" />

        {/* Satellite telemetry nodes */}
        <circle cx="36" cy="12" r="1.8" fill="#38bdf8" />
        <circle cx="12" cy="36" r="1.8" fill="#10b981" />
      </svg>
    </div>
  );

  if (variant === 'icon') {
    return <div className={`inline-flex items-center ${className}`}>{LogoMark}</div>;
  }

  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      {LogoMark}
      <div className="flex flex-col text-left">
        <div className={`font-black tracking-tight text-white flex items-center gap-1.5 ${textSizes}`}>
          <span className="bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
            EcoTrack
          </span>
          <span className="text-[10px] font-mono font-black tracking-wider uppercase px-1.5 py-0.5 rounded-md bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm shadow-emerald-500/10">
            AI
          </span>
        </div>
        {variant !== 'compact' && (
          <span className="text-[9px] font-mono tracking-wider text-slate-400 uppercase -mt-0.5 font-medium">
            Urban Eco Intelligence
          </span>
        )}
      </div>
    </div>
  );
};
