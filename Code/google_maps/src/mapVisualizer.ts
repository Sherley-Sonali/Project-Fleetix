// mapVisualizer.ts - Component for visualizing the optimized route
export class MapVisualizer {
    private map: google.maps.Map;
    private directionsService: google.maps.DirectionsService;
    private directionsRenderer: google.maps.DirectionsRenderer;
    
    /**
     * Initializes the map visualization
     * @param mapElementId The ID of the HTML element to render the map in
     */
    constructor(mapElementId: string) {
      const mapElement = document.getElementById(mapElementId);
      
      if (!mapElement) {
        throw new Error(`Map element with ID "${mapElementId}" not found`);
      }
      
      // Initialize Google Maps
      this.map = new google.maps.Map(mapElement, {
        zoom: 10,
        center: { lat: 37.7749, lng: -122.4194 } // Default center (San Francisco)
      });
      
      // Initialize directions services
      this.directionsService = new google.maps.DirectionsService();
      this.directionsRenderer = new google.maps.DirectionsRenderer({
        map: this.map,
        suppressMarkers: false
      });
    }
    
    /**
     * Displays a route on the map
     * @param origin Starting point
     * @param waypoints Intermediate waypoints
     * @param destination Final destination
     */
    public displayRoute(
      origin: google.maps.LatLngLiteral,
      waypoints: google.maps.LatLngLiteral[],
      destination: google.maps.LatLngLiteral
    ): Promise<google.maps.DirectionsResult | null> { // Updated return type to include null
      const waypointsFormatted = waypoints.map(point => ({
        location: new google.maps.LatLng(point.lat, point.lng),
        stopover: true
      }));
      
      const request: google.maps.DirectionsRequest = {
        origin: new google.maps.LatLng(origin.lat, origin.lng),
        destination: new google.maps.LatLng(destination.lat, destination.lng),
        waypoints: waypointsFormatted,
        optimizeWaypoints: true,
        travelMode: google.maps.TravelMode.DRIVING
      };
      
      return new Promise((resolve, reject) => {
        this.directionsService.route(request, (result, status) => {
          if (status === google.maps.DirectionsStatus.OK && result) {
            this.directionsRenderer.setDirections(result);
            resolve(result);
          } else {
            reject(new Error(`Directions request failed: ${status}`));
          }
        });
      });
    }
    
    /**
     * Centers the map on a specific location
     * @param center The coordinates to center on
     */
    public centerMap(center: google.maps.LatLngLiteral): void {
      this.map.setCenter(center);
    }
    
    /**
     * Adjusts the zoom level of the map
     * @param zoomLevel The zoom level to set
     */
    public setZoom(zoomLevel: number): void {
      this.map.setZoom(zoomLevel);
    }
  }