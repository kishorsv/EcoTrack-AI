import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useMapsLibrary, useMap } from '@vis.gl/react-google-maps';
import { Search, MapPin, X, Loader2, Navigation, Compass } from 'lucide-react';

interface PlacesAutocompleteSearchProps {
  onPlaceSelect?: (placeInfo: {
    name: string;
    formattedAddress: string;
    lat: number;
    lng: number;
  }) => void;
  className?: string;
  placeholder?: string;
}

export const PlacesAutocompleteSearch: React.FC<PlacesAutocompleteSearchProps> = ({
  onPlaceSelect,
  className = '',
  placeholder = 'Search cities, streets, or landmarks...',
}) => {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const geocodingLib = useMapsLibrary('geocoding');

  const [query, setQuery] = useState('');
  const [predictions, setPredictions] = useState<
    Array<{
      id: string;
      mainText: string;
      secondaryText: string;
      suggestionObj?: any;
    }>
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);

  const sessionTokenRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize or fetch autocomplete suggestions via modern Google Places API
  useEffect(() => {
    if (!placesLib || query.trim().length < 2) {
      setPredictions([]);
      setIsLoading(false);
      return;
    }

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      try {
        const { AutocompleteSessionToken, AutocompleteSuggestion } = placesLib as any;

        // Ensure session token exists
        if (!sessionTokenRef.current && AutocompleteSessionToken) {
          sessionTokenRef.current = new AutocompleteSessionToken();
        }

        setIsLoading(true);

        if (AutocompleteSuggestion && typeof AutocompleteSuggestion.fetchAutocompleteSuggestions === 'function') {
          AutocompleteSuggestion.fetchAutocompleteSuggestions({
            input: query,
            sessionToken: sessionTokenRef.current,
          })
            .then((res: any) => {
              setIsLoading(false);
              if (res && res.suggestions && res.suggestions.length > 0) {
                const list = res.suggestions.map((s: any, idx: number) => {
                  const pred = s.placePrediction;
                  return {
                    id: pred?.placeId || `sug-${idx}`,
                    mainText: pred?.mainText?.toString() || pred?.text?.toString() || query,
                    secondaryText: pred?.secondaryText?.toString() || '',
                    suggestionObj: s,
                  };
                });
                setPredictions(list);
                setIsOpen(true);
              } else {
                fallbackGeocode(query);
              }
            })
            .catch(() => {
              fallbackGeocode(query);
            });
        } else {
          fallbackGeocode(query);
        }
      } catch {
        fallbackGeocode(query);
      }
    }, 280);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [placesLib, query]);

  // Fallback geocode query for broader search robustness
  const fallbackGeocode = useCallback(
    (inputAddress: string) => {
      if (!geocodingLib) {
        setIsLoading(false);
        return;
      }
      try {
        const geocoder = new (geocodingLib as any).Geocoder();
        geocoder.geocode({ address: inputAddress }, (results: any, status: any) => {
          setIsLoading(false);
          if (status === 'OK' && results && results.length > 0) {
            const list = results.slice(0, 5).map((r: any, idx: number) => ({
              id: r.place_id || `geo-${idx}`,
              mainText: r.formatted_address.split(',')[0],
              secondaryText: r.formatted_address.split(',').slice(1).join(',').trim(),
              suggestionObj: { geocodeResult: r },
            }));
            setPredictions(list);
            setIsOpen(true);
          }
        });
      } catch {
        setIsLoading(false);
      }
    },
    [geocodingLib]
  );

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectPrediction = async (item: {
    id: string;
    mainText: string;
    secondaryText: string;
    suggestionObj?: any;
  }) => {
    setIsLoading(true);
    setIsOpen(false);

    try {
      let targetLat: number | null = null;
      let targetLng: number | null = null;
      let viewport: any = null;
      let formattedAddress = `${item.mainText}, ${item.secondaryText}`;

      // 1. Try modern Place.fetchFields()
      if (item.suggestionObj?.placePrediction?.toPlace) {
        const place = item.suggestionObj.placePrediction.toPlace();
        await place.fetchFields({
          fields: ['location', 'viewport', 'displayName', 'formattedAddress'],
        });

        if (place.location) {
          targetLat = typeof place.location.lat === 'function' ? place.location.lat() : place.location.lat;
          targetLng = typeof place.location.lng === 'function' ? place.location.lng() : place.location.lng;
        }
        if (place.viewport) {
          viewport = place.viewport;
        }
        if (place.formattedAddress) {
          formattedAddress = place.formattedAddress;
        }

        // Reset session token after fetchFields as required by GMP best practice
        sessionTokenRef.current = null;
      }
      // 2. Geocode Result fallback
      else if (item.suggestionObj?.geocodeResult?.geometry?.location) {
        const loc = item.suggestionObj.geocodeResult.geometry.location;
        targetLat = typeof loc.lat === 'function' ? loc.lat() : loc.lat;
        targetLng = typeof loc.lng === 'function' ? loc.lng() : loc.lng;
        viewport = item.suggestionObj.geocodeResult.geometry.viewport;
        formattedAddress = item.suggestionObj.geocodeResult.formatted_address;
      }
      // 3. Fallback direct geocode by address
      else if (geocodingLib) {
        const geocoder = new (geocodingLib as any).Geocoder();
        const res = await new Promise<any>((resolve, reject) => {
          geocoder.geocode({ address: formattedAddress }, (results: any, status: any) => {
            if (status === 'OK' && results && results[0]) resolve(results[0]);
            else reject(status);
          });
        });
        if (res && res.geometry?.location) {
          targetLat = typeof res.geometry.location.lat === 'function' ? res.geometry.location.lat() : res.geometry.location.lat;
          targetLng = typeof res.geometry.location.lng === 'function' ? res.geometry.location.lng() : res.geometry.location.lng;
          viewport = res.geometry.viewport;
          formattedAddress = res.formatted_address;
        }
      }

      // Smoothly pan and zoom map to the selected coordinates
      if (map && targetLat !== null && targetLng !== null) {
        if (viewport) {
          map.fitBounds(viewport, 60);
        } else {
          map.panTo({ lat: targetLat, lng: targetLng });
          map.setZoom(16);
        }

        setQuery(item.mainText);

        if (onPlaceSelect) {
          onPlaceSelect({
            name: item.mainText,
            formattedAddress,
            lat: targetLat,
            lng: targetLng,
          });
        }
      }
    } catch (err) {
      console.warn('Place resolution fallback:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < predictions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : predictions.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < predictions.length) {
        handleSelectPrediction(predictions[selectedIndex]);
      } else if (predictions.length > 0) {
        handleSelectPrediction(predictions[0]);
      } else if (query.trim()) {
        fallbackGeocode(query.trim());
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const clearSearch = () => {
    setQuery('');
    setPredictions([]);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Search Input Box */}
      <div className="relative flex items-center">
        <Search className="w-4 h-4 text-cyan-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />

        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => {
            if (predictions.length > 0) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full bg-slate-950/90 backdrop-blur-md border border-slate-700/80 rounded-xl pl-9 pr-8 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/40 shadow-xl transition"
        />

        {isLoading ? (
          <Loader2 className="w-3.5 h-3.5 text-cyan-400 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
        ) : query ? (
          <button
            onClick={clearSearch}
            className="text-slate-400 hover:text-white p-1 absolute right-2 top-1/2 -translate-y-1/2 transition"
            title="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : null}
      </div>

      {/* Autocomplete Predictions Dropdown Menu */}
      {isOpen && predictions.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-slate-950/95 backdrop-blur-xl border border-slate-700/90 rounded-xl shadow-2xl overflow-hidden z-50 max-h-72 overflow-y-auto divide-y divide-slate-800/60">
          <div className="px-3 py-1.5 bg-slate-900/60 text-[10px] font-mono text-cyan-400 flex items-center justify-between">
            <span>GOOGLE PLACES AUTOCOMPLETE</span>
            <span className="text-slate-500">{predictions.length} Suggestions</span>
          </div>

          {predictions.map((item, index) => {
            const isHighlighted = selectedIndex === index;
            return (
              <div
                key={item.id}
                onClick={() => handleSelectPrediction(item)}
                onMouseEnter={() => setSelectedIndex(index)}
                className={`p-2.5 flex items-start gap-2.5 cursor-pointer transition ${
                  isHighlighted
                    ? 'bg-cyan-500/15 text-white'
                    : 'text-slate-300 hover:bg-slate-900/80'
                }`}
              >
                <div className="w-6 h-6 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-cyan-400 shrink-0 mt-0.5">
                  <MapPin className="w-3.5 h-3.5" />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-white truncate leading-tight">
                    {item.mainText}
                  </p>
                  {item.secondaryText && (
                    <p className="text-[11px] text-slate-400 truncate mt-0.5">
                      {item.secondaryText}
                    </p>
                  )}
                </div>

                <Navigation className="w-3.5 h-3.5 text-slate-500 shrink-0 opacity-0 group-hover:opacity-100" />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
