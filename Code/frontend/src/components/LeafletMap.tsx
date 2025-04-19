'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css'; // Important: Don't forget this import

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

const LeafletMap: React.FC<LeafletMapProps> = ({ pickup, dropoff, routeGeometry, routeColor = '#10B981' }) => {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const routeLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Create map instance with default Hyderabad coordinates
    mapRef.current = L.map(mapContainerRef.current).setView([17.3850, 78.4867], 13);

    // Add tile layer with better contrast
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      detectRetina: true,
    }).addTo(mapRef.current);

    // Create layers
    routeLayerRef.current = L.layerGroup().addTo(mapRef.current);
    markersLayerRef.current = L.layerGroup().addTo(mapRef.current);

    // Fix potential tile loading issues
    setTimeout(() => {
      mapRef.current?.invalidateSize();
    }, 0);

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
    routeLayerRef.current?.clearLayers();
    markersLayerRef.current?.clearLayers();

    if (pickup && dropoff) {
      // Create custom markers
      const pickupIcon = L.divIcon({
        html: `<div class="flex items-center justify-center bg-blue-500 text-white rounded-full w-8 h-8 border-2 border-white font-bold">P</div>`,
        className: '',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const dropoffIcon = L.divIcon({
        html: `<div class="flex items-center justify-center bg-green-500 text-white rounded-full w-8 h-8 border-2 border-white font-bold">D</div>`,
        className: '',
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      // Add markers to layer
      const pickupMarker = L.marker([pickup.lat, pickup.lon], { icon: pickupIcon })
        .bindPopup(`<b>Pickup:</b><br>${pickup.display_name}`);
      
      const dropoffMarker = L.marker([dropoff.lat, dropoff.lon], { icon: dropoffIcon })
        .bindPopup(`<b>Dropoff:</b><br>${dropoff.display_name}`);

      markersLayerRef.current?.addLayer(pickupMarker);
      markersLayerRef.current?.addLayer(dropoffMarker);

      // Add route if available
      if (routeGeometry) {
        const routeLine = L.geoJSON(routeGeometry as any, {
          style: {
            color: routeColor,
            weight: 6,
            opacity: 0.9,
            lineJoin: 'round',
            dashArray: null // Ensure solid line
          }
        });
        
        routeLayerRef.current?.addLayer(routeLine);

        // Fit map to show both markers and route with padding
        const group = new L.FeatureGroup([pickupMarker, dropoffMarker, routeLine]);
        mapRef.current.fitBounds(group.getBounds(), {
          padding: [50, 50],
          maxZoom: 17 // Prevent over-zooming
        });
      } else {
        // If no route, just fit to markers
        const group = new L.FeatureGroup([pickupMarker, dropoffMarker]);
        mapRef.current.fitBounds(group.getBounds(), {
          padding: [50, 50]
        });
      }
    }
  }, [pickup, dropoff, routeGeometry, routeColor]);

  return (
    <div 
      ref={mapContainerRef} 
      className="w-full h-full min-h-[400px]"
    />
  );
};

export default LeafletMap;