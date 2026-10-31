import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { SmartBin } from '../types';

interface SmartBinsMapProps {
  bins: SmartBin[];
  selectedBinId: string | null;
  onSelectBin: (id: string) => void;
  onEmptyBin: (id: string) => void;
  onInspect3D: (id: string) => void;
}

export const SmartBinsMap: React.FC<SmartBinsMapProps> = ({
  bins,
  selectedBinId,
  onSelectBin,
  onEmptyBin,
  onInspect3D,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize Map centered around San Francisco / Metropolitan Area
    const map = L.map(mapContainerRef.current, {
      center: [37.779, -122.418],
      zoom: 14,
      zoomControl: true,
      attributionControl: false,
    });

    mapInstanceRef.current = map;

    // CartoDB Dark Matter Tiles for consistent dark sci-fi aesthetic
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd',
    }).addTo(map);

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Markers whenever bins or selectedBinId change
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Remove old markers
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current.clear();

    const bounds = L.latLngBounds([]);

    bins.forEach((bin) => {
      if (!bin.latitude || !bin.longitude) return;

      const isSelected = bin.id === selectedBinId;
      const isCrit = bin.fillLevel >= 85;
      const isWarn = bin.fillLevel >= 70 && bin.fillLevel < 85;

      const strokeColor = isCrit ? '#ef4444' : isWarn ? '#f59e0b' : '#10b981';
      const bgColor = isCrit ? 'rgba(239, 68, 68, 0.25)' : isWarn ? 'rgba(245, 158, 11, 0.25)' : 'rgba(16, 185, 129, 0.25)';

      // Custom HTML Marker matching the screenshot style
      const customIcon = L.divIcon({
        className: 'custom-bin-marker',
        iconSize: [38, 38],
        iconAnchor: [19, 19],
        html: `
          <div style="
            position: relative;
            width: 38px;
            height: 38px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
          ">
            ${
              isCrit
                ? `<div style="
                    position: absolute;
                    inset: -4px;
                    border-radius: 9999px;
                    background: rgba(239, 68, 68, 0.4);
                    animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;
                  "></div>`
                : ''
            }
            <div style="
              width: 32px;
              height: 32px;
              border-radius: 10px;
              background: #091322;
              border: 2px solid ${strokeColor};
              box-shadow: 0 0 12px ${strokeColor}66;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              font-family: monospace;
              font-size: 10px;
              font-weight: bold;
              color: ${strokeColor};
              transform: ${isSelected ? 'scale(1.2)' : 'scale(1)'};
              transition: transform 0.2s ease;
            ">
              <span>${bin.fillLevel}%</span>
            </div>
          </div>
        `,
      });

      const marker = L.marker([bin.latitude, bin.longitude], { icon: customIcon }).addTo(map);

      // Custom Popup
      const popupContent = document.createElement('div');
      popupContent.className = 'p-1 text-slate-100 font-sans';
      popupContent.innerHTML = `
        <div style="font-size: 10px; font-family: monospace; color: #10b981; font-weight: bold; text-transform: uppercase;">
          ${bin.code} • ${bin.wasteType}
        </div>
        <div style="font-size: 13px; font-weight: bold; color: #ffffff; margin-top: 2px;">
          ${bin.name}
        </div>
        <div style="font-size: 11px; color: #94a3b8; margin-bottom: 8px;">
          ${bin.location}
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 11px; margin-bottom: 4px; font-family: monospace;">
          <span>Fill Level:</span>
          <span style="color: ${strokeColor}; font-weight: bold;">${bin.fillLevel}% (${bin.capacityLiters}L)</span>
        </div>
        <div style="width: 100%; height: 6px; background: #1e293b; border-radius: 9999px; overflow: hidden; margin-bottom: 8px;">
          <div style="width: ${bin.fillLevel}%; height: 100%; background: ${strokeColor};"></div>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 10px; color: #64748b; font-family: monospace; margin-bottom: 10px;">
          <span>🔋 Battery: ${bin.batteryLevel}%</span>
          <span>🌡️ Temp: ${bin.temperature}°C</span>
        </div>
        <div style="display: flex; gap: 6px;">
          <button id="btn-empty-${bin.id}" style="
            flex: 1;
            padding: 5px 8px;
            background: #10b981;
            color: #060a12;
            font-size: 11px;
            font-weight: bold;
            border: none;
            border-radius: 8px;
            cursor: pointer;
          ">
            Empty Bin
          </button>
          <button id="btn-3d-${bin.id}" style="
            padding: 5px 8px;
            background: #1e293b;
            color: #e2e8f0;
            font-size: 11px;
            font-weight: 600;
            border: 1px solid #334155;
            border-radius: 8px;
            cursor: pointer;
          ">
            View in 3D
          </button>
        </div>
      `;

      // Attach event listeners inside popup
      popupContent.querySelector(`#btn-empty-${bin.id}`)?.addEventListener('click', () => {
        onEmptyBin(bin.id);
        map.closePopup();
      });

      popupContent.querySelector(`#btn-3d-${bin.id}`)?.addEventListener('click', () => {
        onInspect3D(bin.id);
        map.closePopup();
      });

      marker.bindPopup(popupContent, {
        className: 'dark-leaflet-popup',
        maxWidth: 260,
      });

      marker.on('click', () => {
        onSelectBin(bin.id);
      });

      markersRef.current.set(bin.id, marker);
      bounds.extend([bin.latitude, bin.longitude]);
    });

    if (bins.length > 0 && bounds.isValid()) {
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
    }
  }, [bins, selectedBinId]);

  // Center on selected bin if requested
  useEffect(() => {
    if (!selectedBinId || !mapInstanceRef.current) return;
    const selectedBin = bins.find((b) => b.id === selectedBinId);
    if (selectedBin && selectedBin.latitude && selectedBin.longitude) {
      mapInstanceRef.current.panTo([selectedBin.latitude, selectedBin.longitude], {
        animate: true,
      });
      const marker = markersRef.current.get(selectedBinId);
      if (marker && !marker.isPopupOpen()) {
        marker.openPopup();
      }
    }
  }, [selectedBinId]);

  return (
    <div className="relative w-full h-[360px] lg:h-[440px] rounded-2xl overflow-hidden border border-emerald-500/30 shadow-2xl bg-[#09111c]">
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Map Legend Overlay */}
      <div className="absolute bottom-4 left-4 z-[400] bg-slate-950/85 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-800 text-[11px] font-mono text-slate-300 shadow-xl flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
          <span>Normal (&lt;70%)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          <span>Warning (70-84%)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
          <span>Critical (≥85%)</span>
        </div>
      </div>

      {/* Top right count badge */}
      <div className="absolute top-4 right-4 z-[400] bg-slate-950/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-emerald-500/30 text-xs font-mono text-emerald-400 shadow-xl">
        📍 {bins.length} Geo-Sensors Plotted
      </div>
    </div>
  );
};
