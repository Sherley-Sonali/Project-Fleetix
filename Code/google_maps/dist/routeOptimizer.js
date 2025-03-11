"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.optimizeRoute = optimizeRoute;
// routeOptimizer.ts - Route optimization logic
const axios_1 = __importDefault(require("axios"));
// The API key should be stored in environment variables in a real application
const API_KEY = 'YOUR_GOOGLE_MAPS_API_KEY_HERE';
/**
 * Optimizes a route through multiple destinations using Google Maps Directions API
 * @param origin The starting point
 * @param destinations Array of destination points
 * @returns A promise resolving to the optimized route information
 */
function optimizeRoute(origin, destinations) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            // Format waypoints for Google Maps API
            const waypoints = destinations.map(point => `${point.lat},${point.lng}`).join('|');
            const originStr = `${origin.lat},${origin.lng}`;
            // Use the last destination as the destination for the API call
            const destinationStr = `${destinations[destinations.length - 1].lat},${destinations[destinations.length - 1].lng}`;
            // Make request to Google Maps API
            const response = yield axios_1.default.get('https://maps.googleapis.com/maps/api/directions/json', {
                params: {
                    origin: originStr,
                    destination: destinationStr,
                    waypoints: `optimize:true|${waypoints}`,
                    key: API_KEY
                }
            });
            const data = response.data;
            if (data.status !== 'OK') {
                throw new Error(`Google Maps API error: ${data.status}`);
            }
            const route = data.routes[0];
            const legs = route.legs;
            // Extract the optimized waypoint order
            const waypointOrder = route.waypoint_order || [];
            // Construct the ordered waypoints list
            const orderedWaypoints = [origin];
            waypointOrder.forEach((index) => {
                orderedWaypoints.push(destinations[index]);
            });
            // Extract distance and duration information
            const legDistances = legs.map((leg) => leg.distance.value);
            const legDurations = legs.map((leg) => leg.duration.value);
            const totalDistance = legDistances.reduce((sum, value) => sum + value, 0);
            const totalDuration = legDurations.reduce((sum, value) => sum + value, 0);
            return {
                waypoints: orderedWaypoints,
                totalDistance,
                totalDuration,
                legDistances,
                legDurations
            };
        }
        catch (error) {
            console.error('Error in route optimization:', error);
            throw error;
        }
    });
}
//# sourceMappingURL=routeOptimizer.js.map