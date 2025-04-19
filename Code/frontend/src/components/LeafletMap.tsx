'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css'; // Important: Don't forget this import

type MapPoint = {
  lat: number;
  lon: number;
  display_name: string;
  type?: string;
  order?: number;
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
      // Check if we have multiple waypoints
      const hasMultipleWaypoints = pickup.coordinates?.allWaypoints?.pickups?.length > 0 || 
                                  pickup.coordinates?.allWaypoints?.dropoffs?.length > 0;
      
      if (hasMultipleWaypoints) {
        // Create marker container for easier bounds calculation
        const allMarkers = [];
        
        // Display all pickup points
        if (pickup.coordinates?.allWaypoints?.pickups) {
          const pickups = pickup.coordinates.allWaypoints.pickups;
          pickups.forEach((point, index) => {
            // Create appropriate icon - bold for first pickup
            const icon = createMarkerIcon(`P${point.order}`, '#3B82F6', index === 0 ? 'bold' : 'normal');
            
            // Create marker and popup content
            const marker = L.marker([point.lat, point.lon], { icon });
            const popupContent = `<b>Pickup ${point.order}</b><br>${point.display_name}`;
            marker.bindPopup(popupContent);
            
            // Add to map
            markersLayerRef.current?.addLayer(marker);
            allMarkers.push(marker);
          });
        }
        
        // Display all dropoff points
        if (pickup.coordinates?.allWaypoints?.dropoffs) {
          const dropoffs = pickup.coordinates.allWaypoints.dropoffs;
          dropoffs.forEach((point, index) => {
            // Create appropriate icon - bold for last dropoff
            const isLast = index === dropoffs.length - 1;
            const icon = createMarkerIcon(`D${point.order}`, '#10B981', isLast ? 'bold' : 'normal');
            
            // Create marker and popup content
            const marker = L.marker([point.lat, point.lon], { icon });
            const popupContent = `<b>Dropoff ${point.order}</b><br>${point.display_name}`;
            marker.bindPopup(popupContent);
            
            // Add to map
            markersLayerRef.current?.addLayer(marker);
            allMarkers.push(marker);
          });
        }
        
        // Add route line
        if (routeGeometry) {
          const routeLine = L.geoJSON(routeGeometry as any, {
            style: {
              color: routeColor,
              weight: 5,
              opacity: 0.8,
              lineJoin: 'round'
            }
          });
          
          routeLayerRef.current?.addLayer(routeLine);
          
          // Create bounds to fit all markers and route
          if (allMarkers.length > 0) {
            const group = L.featureGroup([...allMarkers, routeLine]);
            mapRef.current.fitBounds(group.getBounds(), {
              padding: [50, 50],
              maxZoom: 15
            });
          }
        } else {
          // If no route available, just fit to markers
          if (allMarkers.length > 0) {
            const group = L.featureGroup(allMarkers);
            mapRef.current.fitBounds(group.getBounds(), {
              padding: [50, 50],
              maxZoom: 15
            });
          }
        }
      } else {
        // Original simple point-to-point case
        const pickupIcon = createMarkerIcon('P', '#3b82f6', 'bold');
        const dropoffIcon = createMarkerIcon('D', '#10b981', 'bold');

        const pickupMarker = L.marker([pickup.lat, pickup.lon], { icon: pickupIcon })
          .bindPopup(`<b>Pickup:</b><br>${pickup.display_name}`);
        
        const dropoffMarker = L.marker([dropoff.lat, dropoff.lon], { icon: dropoffIcon })
          .bindPopup(`<b>Dropoff:</b><br>${dropoff.display_name}`);

        markersLayerRef.current?.addLayer(pickupMarker);
        markersLayerRef.current?.addLayer(dropoffMarker);

        if (routeGeometry) {
          const routeLine = L.geoJSON(routeGeometry as any, {
            style: {
              color: routeColor,
              weight: 6,
              opacity: 0.9,
              lineJoin: 'round',
              dashArray: null
            }
          });
          
          routeLayerRef.current?.addLayer(routeLine);

          const group = new L.FeatureGroup([pickupMarker, dropoffMarker, routeLine]);
          mapRef.current.fitBounds(group.getBounds(), {
            padding: [50, 50],
            maxZoom: 17
          });
        } else {
          const group = new L.FeatureGroup([pickupMarker, dropoffMarker]);
          mapRef.current.fitBounds(group.getBounds(), {
            padding: [50, 50]
          });
        }
      }
    }
  }, [pickup, dropoff, routeGeometry, routeColor]);

  // Helper function to create custom marker icons
  const createMarkerIcon = (text: string, color: string, weight: 'normal' | 'bold' = 'normal') => {
    return L.divIcon({
      html: `
        <div 
          style="
            background-color: ${color}; 
            color: white; 
            display: flex; 
            align-items: center; 
            justify-content: center; 
            border-radius: 50%; 
            width: 32px; 
            height: 32px; 
            border: 2px solid white; 
            font-weight: ${weight};
            font-size: 14px;
          "
        >
          ${text}
        </div>
      `,
      className: '',
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });
  };

  return (
    <div 
      ref={mapContainerRef} 
      className="w-full h-full min-h-[400px]"
    />
  );
};

export default LeafletMap;