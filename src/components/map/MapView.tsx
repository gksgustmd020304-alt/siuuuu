'use client';

import React, { useState, useEffect, useRef } from 'react';
import { OpenSpace } from '@/types';
import { Navigation, Layers, Plus, Minus, MapPin, Eye, Compass } from 'lucide-react';
import { useGeolocation } from '@/hooks/useGeolocation';
import { getStoredConfig } from '@/lib/offlineStorage';

interface MapViewProps {
  openSpaces: OpenSpace[];
  selectedSpace: OpenSpace | null;
  onSelectSpace: (space: OpenSpace | null) => void;
}

export function MapView({ openSpaces, selectedSpace, onSelectSpace }: MapViewProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<any>(null);
  const markersRef = useRef<{ [id: string]: any }>({});
  const userMarkerRef = useRef<any>(null);

  const [mapType, setMapType] = useState<'roadmap' | 'satellite'>('roadmap');
  const [isLeafletReady, setIsLeafletReady] = useState(false);
  const { latitude, longitude, loading: gpsLoading, getCurrentLocation } = useGeolocation();

  // Initialize Leaflet Interactive Map engine dynamically on client side
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Load Leaflet CSS dynamically if not already loaded
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    // Load Leaflet Script dynamically
    const loadLeaflet = async () => {
      if ((window as any).L) {
        initMap();
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      script.onload = () => {
        initMap();
      };
      document.head.appendChild(script);
    };

    loadLeaflet();

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, []);

  const initMap = () => {
    if (!mapContainerRef.current || leafletMapRef.current) return;
    const L = (window as any).L;
    if (!L) return;

    // Busanjin-gu Center Coordinates (Seomyeon)
    const map = L.map(mapContainerRef.current, {
      center: [35.1568, 129.0560],
      zoom: 14,
      zoomControl: false,
    });

    leafletMapRef.current = map;
    setIsLeafletReady(true);

    updateTileLayer(mapType);
  };

  // Toggle Map / Satellite Tiles
  const updateTileLayer = (type: 'roadmap' | 'satellite') => {
    const map = leafletMapRef.current;
    const L = (window as any).L;
    if (!map || !L) return;

    // Remove existing tile layers
    map.eachLayer((layer: any) => {
      if (layer instanceof L.TileLayer) {
        map.removeLayer(layer);
      }
    });

    if (type === 'satellite') {
      L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
        attribution: 'Esri, Maxar, Earthstar Geographics',
        maxZoom: 19,
      }).addTo(map);
    } else {
      // Standard Roadmap with high contrast Korean place labels
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors | Busan Busanjin-gu OpenSpace',
        maxZoom: 19,
      }).addTo(map);
    }
  };

  useEffect(() => {
    if (isLeafletReady) {
      updateTileLayer(mapType);
    }
  }, [mapType, isLeafletReady]);

  // Update Markers when openSpaces change
  useEffect(() => {
    const map = leafletMapRef.current;
    const L = (window as any).L;
    if (!map || !L || !isLeafletReady) return;

    // Clear existing markers
    Object.values(markersRef.current).forEach((m: any) => m.remove());
    markersRef.current = {};

    openSpaces.forEach((space) => {
      // Custom colored pins based on survey status
      let colorClass = 'bg-amber-500 border-amber-300';
      let iconSymbol = '⚡';
      if (space.조사상태 === '조사완료') {
        colorClass = 'bg-emerald-500 border-emerald-300';
        iconSymbol = '✓';
      } else if (space.조사상태 === '문제있음') {
        colorClass = 'bg-rose-600 border-rose-300 animate-bounce';
        iconSymbol = '!';
      }

      const customIcon = L.divIcon({
        className: 'custom-leaflet-marker',
        html: `
          <div class="relative group cursor-pointer">
            <div class="w-8 h-8 rounded-full ${colorClass} text-white flex items-center justify-center font-bold text-xs shadow-lg border-2 transform transition-transform group-hover:scale-125">
              ${iconSymbol}
            </div>
            <div class="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 bg-slate-900/90 text-white text-[11px] font-semibold px-2 py-0.5 rounded-md whitespace-nowrap shadow-md pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
              ${space.건물명}
            </div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([space.위도, space.경도], { icon: customIcon }).addTo(map);

      marker.on('click', () => {
        onSelectSpace(space);
        map.flyTo([space.위도, space.경도], 16, { duration: 0.8 });
      });

      markersRef.current[space.id] = marker;
    });
  }, [openSpaces, isLeafletReady, onSelectSpace]);

  // Center map on selected space if changed externally
  useEffect(() => {
    const map = leafletMapRef.current;
    if (map && selectedSpace && isLeafletReady) {
      map.flyTo([selectedSpace.위도, selectedSpace.경도], 16, { duration: 0.8 });
    }
  }, [selectedSpace, isLeafletReady]);

  // Handle GPS location update
  const handleGPSClick = () => {
    getCurrentLocation();
  };

  useEffect(() => {
    const map = leafletMapRef.current;
    const L = (window as any).L;
    if (map && L && latitude && longitude && isLeafletReady) {
      map.flyTo([latitude, longitude], 16);

      if (userMarkerRef.current) userMarkerRef.current.remove();

      const userIcon = L.divIcon({
        className: 'user-gps-marker',
        html: `
          <div class="relative flex items-center justify-center">
            <div class="w-5 h-5 bg-sky-500 rounded-full border-2 border-white shadow-lg animate-ping absolute"></div>
            <div class="w-4 h-4 bg-sky-500 rounded-full border-2 border-white shadow-lg relative"></div>
          </div>
        `,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });

      userMarkerRef.current = L.marker([latitude, longitude], { icon: userIcon }).addTo(map);
    }
  }, [latitude, longitude, isLeafletReady]);

  const handleZoomIn = () => {
    if (leafletMapRef.current) leafletMapRef.current.zoomIn();
  };

  const handleZoomOut = () => {
    if (leafletMapRef.current) leafletMapRef.current.zoomOut();
  };

  return (
    <div className="relative w-full h-[calc(100vh-8rem)] md:h-[calc(100vh-4.5rem)] rounded-2xl overflow-hidden shadow-2xl border border-slate-800 bg-slate-950">
      
      {/* Map Container */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Floating Control Buttons */}
      <div className="absolute top-4 right-4 z-10 flex flex-col space-y-2">
        
        {/* Map / Satellite Toggle */}
        <button
          onClick={() => setMapType(mapType === 'roadmap' ? 'satellite' : 'roadmap')}
          className="p-3 bg-slate-900/90 hover:bg-slate-800 text-slate-100 rounded-xl border border-slate-700/80 shadow-xl backdrop-blur-md transition-all flex items-center space-x-2 text-xs font-semibold"
          title="지도 / 위성지도 전환"
        >
          <Layers className="w-4 h-4 text-sky-400" />
          <span>{mapType === 'roadmap' ? '위성지도' : '일반지도'}</span>
        </button>

        {/* GPS Current Location Button */}
        <button
          onClick={handleGPSClick}
          disabled={gpsLoading}
          className="p-3 bg-slate-900/90 hover:bg-slate-800 text-sky-400 rounded-xl border border-slate-700/80 shadow-xl backdrop-blur-md transition-all flex items-center justify-center"
          title="현재 위치 (GPS)"
        >
          <Navigation className={`w-4 h-4 ${gpsLoading ? 'animate-spin text-amber-400' : ''}`} />
        </button>

        {/* Zoom In & Out */}
        <div className="flex flex-col bg-slate-900/90 rounded-xl border border-slate-700/80 shadow-xl backdrop-blur-md overflow-hidden">
          <button
            onClick={handleZoomIn}
            className="p-3 hover:bg-slate-800 text-slate-200 border-b border-slate-800 transition-colors"
            title="확대"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={handleZoomOut}
            className="p-3 hover:bg-slate-800 text-slate-200 transition-colors"
            title="축소"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Map Legend (Bottom Left) */}
      <div className="absolute bottom-4 left-4 z-10 bg-slate-900/90 border border-slate-800/80 rounded-xl p-3 shadow-xl backdrop-blur-md text-xs text-slate-300 hidden sm:block">
        <div className="font-semibold text-slate-200 mb-2 flex items-center space-x-1.5">
          <MapPin className="w-3.5 h-3.5 text-sky-400" />
          <span>조사상태 범례</span>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span>
            <span>조사 완료</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-amber-500 inline-block"></span>
            <span>미조사</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-rose-600 inline-block"></span>
            <span>문제 있음</span>
          </div>
        </div>
      </div>

    </div>
  );
}
