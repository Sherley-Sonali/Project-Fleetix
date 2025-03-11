"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// index.ts - Main entry point
const routeOptimizer_1 = require("./routeOptimizer");
// Example usage
const startPoint = { lat: 37.7749, lng: -122.4194 }; // San Francisco
const destinations = [
    { lat: 37.3382, lng: -121.8863 }, // San Jose
    { lat: 37.8044, lng: -122.2712 }, // Oakland
    { lat: 37.4275, lng: -122.1697 }, // Palo Alto
    { lat: 37.7749, lng: -122.4194 } // Back to San Francisco
];
(0, routeOptimizer_1.optimizeRoute)(startPoint, destinations)
    .then(result => {
    console.log('Optimized Route:', result.waypoints);
    console.log('Total Distance:', result.totalDistance);
    console.log('Total Duration:', result.totalDuration);
})
    .catch(error => {
    console.error('Error optimizing route:', error);
});
//# sourceMappingURL=index.js.map