// client.ts - Client-side code for the web interface
import { MapVisualizer } from './mapVisualizer';
import { optimizeRoute } from './routeOptimizer';

document.addEventListener('DOMContentLoaded', () => {
  // Initialize map
  const mapVisualizer = new MapVisualizer('map');
  
  // Set up event listeners
  const optimizeButton = document.getElementById('optimize') as HTMLButtonElement;
  const startInput = document.getElementById('start') as HTMLInputElement;
  const waypointsTextarea = document.getElementById('waypoints') as HTMLTextAreaElement;
  const summaryElement = document.getElementById('summary') as HTMLDivElement;
  
  optimizeButton.addEventListener('click', async () => {
    try {
      // Parse starting point
      const startCoords = parseCoordinates(startInput.value) || { lat: 37.7749, lng: -122.4194 };
      
      // Parse waypoints
      const waypointsText = waypointsTextarea.value.trim();
      const waypointsArray = waypointsText.split('\n')
        .filter(line => line.trim() !== '')
        .map(line => parseCoordinates(line))
        .filter(coords => coords !== null) as { lat: number, lng: number }[]; // Type assertion to avoid null
      
      if (waypointsArray.length < 2) {
        alert('Please enter at least two waypoints');
        return;
      }
      
      // Show loading state
      optimizeButton.disabled = true;
      optimizeButton.textContent = 'Optimizing...';
      summaryElement.innerHTML = 'Calculating optimal route...';
      
      // Optimize the route
      const result = await optimizeRoute(startCoords, waypointsArray);
      
      // Display the route on the map
      try {
        await mapVisualizer.displayRoute(
          startCoords,
          result.waypoints.slice(1, -1), // Remove start and end points
          result.waypoints[result.waypoints.length - 1]
        );
      } catch (mapError) {
        console.warn('Map display error:', mapError);
        // Continue even if map display fails
      }
      
      // Display results
      const distanceInKm = (result.totalDistance / 1000).toFixed(2);
      const durationInMinutes = Math.round(result.totalDuration / 60);
      
      summaryElement.innerHTML = `
        <p><strong>Total Distance:</strong> ${distanceInKm} km</p>
        <p><strong>Estimated Duration:</strong> ${durationInMinutes} minutes</p>
        <p><strong>Optimized Order:</strong></p>
        <ol>
          ${result.waypoints.map(point => 
            `<li>Lat: ${point.lat.toFixed(4)}, Lng: ${point.lng.toFixed(4)}</li>`
          ).join('')}
        </ol>
      `;
      
      // Reset button state
      optimizeButton.disabled = false;
      optimizeButton.textContent = 'Optimize Route';
      
    } catch (error) {
      console.error('Error:', error);
      // Fix for TS18046: Handle error as unknown type
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'An unknown error occurred';
        
      summaryElement.innerHTML = `<p style="color: red">Error: ${errorMessage}</p>`;
      optimizeButton.disabled = false;
      optimizeButton.textContent = 'Optimize Route';
    }
  });
  
  // Helper function to parse coordinates from string
  function parseCoordinates(coordString: string): { lat: number, lng: number } | null {
    try {
      const parts = coordString.split(',');
      if (parts.length === 2) {
        const lat = parseFloat(parts[0].trim());
        const lng = parseFloat(parts[1].trim());
        
        if (!isNaN(lat) && !isNaN(lng)) {
          return { lat, lng };
        }
      }
      return null;
    } catch (e) {
      return null;
    }
  }
});