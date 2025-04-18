'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

type MapPoint = {
  lat: number;
  lon: number;
  display_name: string;
};

type RouteGeometry = {
  type: string;
  coordinates: [number, number][];
};

type LeafletMapProps = {
  pickup: MapPoint | null;
  dropoff: MapPoint | null;
  routeGeometry: RouteGeometry | null;
  routeColor: string;
};

const LeafletMap: React.FC<LeafletMapProps> = ({ pickup, dropoff, routeGeometry, routeColor }) => {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Create map instance
    mapRef.current = L.map(mapContainerRef.current).setView([51.505, -0.09], 13);

    // Add tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
    }).addTo(mapRef.current);

    // Create layers
    routeLayerRef.current = L.layerGroup().addTo(mapRef.current);
    markersLayerRef.current = L.layerGroup().addTo(mapRef.current);

    // Invalidate size after rendering to fix sizing issues
    setTimeout(() => {
      mapRef.current?.invalidateSize();
    }, 200);

    // Cleanup function
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Update map when route data changes
  useEffect(() => {
    if (!mapRef.current) return;
    
    // Clear existing layers
    if (routeLayerRef.current) routeLayerRef.current.clearLayers();
    if (markersLayerRef.current) markersLayerRef.current.clearLayers();

    // If we have both pickup and dropoff points
    if (pickup && dropoff) {
      // Add markers
      if (markersLayerRef.current) {
        // Pickup marker
        const pickupIcon = L.divIcon({
          html: `<div class="flex items-center justify-center bg-blue-500 text-white rounded-full w-8 h-8 border-2 border-white"><span>P</span></div>`,
          className: '',
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });

        L.marker([pickup.lat, pickup.lon], { icon: pickupIcon })
          .bindPopup(`<b>Pickup:</b><br>${pickup.display_name}`)
          .addTo(markersLayerRef.current);

        // Dropoff marker
        const dropoffIcon = L.divIcon({
          html: `<div class="flex items-center justify-center bg-green-500 text-white rounded-full w-8 h-8 border-2 border-white"><span>D</span></div>`,
          className: '',
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });

        L.marker([dropoff.lat, dropoff.lon], { icon: dropoffIcon })
          .bindPopup(`<b>Dropoff:</b><br>${dropoff.display_name}`)
          .addTo(markersLayerRef.current);

        // Fit map to markers
        const bounds = L.latLngBounds([
          [pickup.lat, pickup.lon],
          [dropoff.lat, dropoff.lon]
        ]);
        
        mapRef.current?.fitBounds(bounds, { padding: [50, 50] });
      }

      // Add route if available
      if (routeGeometry && routeLayerRef.current) {
        L.geoJSON(routeGeometry as any, {
          style: {
            color: routeColor,
            weight: 6,
            opacity: 0.7,
          },
        }).addTo(routeLayerRef.current);
      }
    }
  }, [pickup, dropoff, routeGeometry, routeColor]);

  return <div ref={mapContainerRef} style={{ height: '100%', width: '100%' }} />;
};

export default LeafletMap;
