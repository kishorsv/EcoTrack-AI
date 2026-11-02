import React from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { GOOGLE_MAPS_API_KEY } from '../../services/mapsConfig';

interface GoogleMapsProviderProps {
  children: React.ReactNode;
}

export const GoogleMapsProvider: React.FC<GoogleMapsProviderProps> = ({ children }) => {
  if (!GOOGLE_MAPS_API_KEY) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-950 p-6 text-center text-slate-400">
        <p className="text-sm font-semibold text-rose-400">Google Maps API key missing</p>
        <p className="text-xs text-slate-500 mt-1">
          Please configure VITE_GOOGLE_MAPS_API_KEY in the API & Integrations Center.
        </p>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={GOOGLE_MAPS_API_KEY}
      libraries={['places', 'geometry', 'routes', 'drawing']}
      region="US"
      language="en"
    >
      {children}
    </APIProvider>
  );
};
