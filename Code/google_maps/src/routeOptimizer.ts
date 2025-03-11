// routeOptimizer.ts - Route optimization logic
import axios from 'axios';

// The API key should be stored in environment variables in a real application
const API_KEY = 'YOUR_GOOGLE_MAPS_API_KEY_HERE';

interface LatLng {
  lat: number;
  lng: number;
}

interface RouteResult {
  waypoints: LatLng[];
  totalDistance: number; // in meters
  totalDuration: number; // in seconds
  legDistances: number[];
  legDurations: number[];
}

/**
 * Optimizes a route through multiple destinations using Google Maps Directions API
 * @param origin The starting point
 * @param destinations Array of destination points
 * @returns A promise resolving to the optimized route information
 */
export async function optimizeRoute(
  origin: LatLng,
  destinations: LatLng[]
): Promise<RouteResult> {
  try {
    // Format waypoints for Google Maps API
    const waypoints = destinations.map(point => 
      `${point.lat},${point.lng}`
    ).join('|');
    
    const originStr = `${origin.lat},${origin.lng}`;
    // Use the last destination as the destination for the API call
    const destinationStr = `${destinations[destinations.length - 1].lat},${destinations[destinations.length - 1].lng}`;
    
    // Make request to Google Maps API
    const response = await axios.get(
      'https://maps.googleapis.com/maps/api/directions/json',
      {
        params: {
          origin: originStr,
          destination: destinationStr,
          waypoints: `optimize:true|${waypoints}`,
          key: API_KEY
        }
      }
    );
    
    const data = response.data;
    
    if (data.status !== 'OK') {
      throw new Error(`Google Maps API error: ${data.status}`);
    }
    
    const route = data.routes[0];
    const legs = route.legs;
    
    // Extract the optimized waypoint order
    const waypointOrder = route.waypoint_order || [];
    
    // Construct the ordered waypoints list
    const orderedWaypoints: LatLng[] = [origin];
    
    waypointOrder.forEach((index: number) => {
      orderedWaypoints.push(destinations[index]);
    });
    
    // Extract distance and duration information
    const legDistances = legs.map((leg: any) => leg.distance.value);
    const legDurations = legs.map((leg: any) => leg.duration.value);
    
    const totalDistance = legDistances.reduce((sum: number, value: number) => sum + value, 0);
    const totalDuration = legDurations.reduce((sum: number, value: number) => sum + value, 0);
    
    return {
      waypoints: orderedWaypoints,
      totalDistance,
      totalDuration,
      legDistances,
      legDurations
    };
  } catch (error) {
    console.error('Error in route optimization:', error);
    throw error;
  }
}