'use client';

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Globe, AlertCircle } from 'lucide-react';

const AddressGeocoder: React.FC = () => {
    const mapRef = useRef<L.Map | null>(null);
    const [address, setAddress] = useState<string>('');
    const [result, setResult] = useState<React.ReactNode>('');
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const markerRef = useRef<L.Marker | null>(null);

    useEffect(() => {
        if (mapContainerRef.current && !mapRef.current) {
            mapRef.current = L.map(mapContainerRef.current).setView([51.505, -0.09], 13);

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors',
            }).addTo(mapRef.current);

            // Fix: Ensure map resizes correctly after first render
            setTimeout(() => {
                mapRef.current?.invalidateSize();
            }, 200);
        }

        return () => {
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
            }
        };
    }, []);

    const geocodeAddress = async () => {
        if (!address.trim()) {
            alert('Please enter an address');
            return;
        }

        try {
            const encodedAddress = encodeURIComponent(address);
            const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodedAddress}&limit=1`;

            const response = await fetch(url, {
                headers: {
                    'User-Agent': 'GeocodingDemo/1.0',
                    'Accept-Language': 'en',
                },
            });

            const data = await response.json();

            if (!data || data.length === 0) {
                setResult('No results found for this address.');
                return;
            }

            const result = data[0];
            const lat = parseFloat(result.lat);
            const lon = parseFloat(result.lon);

            setResult(
                <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                        <MapPin className="text-yellow-500" size={20} />
                        <span>Found Address: {result.display_name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Globe className="text-yellow-500" size={20} />
                        <span>Coordinates: {lat}, {lon}</span>
                    </div>
                </div>
            );

            // Update map marker
            if (mapRef.current) {
                mapRef.current.setView([lat, lon], 16);

                // Remove old marker if exists
                if (markerRef.current) {
                    markerRef.current.remove();
                }

                markerRef.current = L.marker([lat, lon])
                    .bindPopup(result.display_name)
                    .addTo(mapRef.current)
                    .openPopup();
            }
        } catch (error) {
            setResult(
                <div className="flex items-center gap-2 text-red-500">
                    <AlertCircle size={20} />
                    <span>Error occurred while geocoding the address.</span>
                </div>
            );
            console.error('Error:', error);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="text-center mb-8">
                    <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-6">
                        Address
                        <span className="text-yellow-500"> Geocoding</span>
                    </h1>
                    <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-8">
                        Convert addresses into precise geographical coordinates
                    </p>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg">
                    <div className="w-full flex flex-col md:flex-row gap-4 mb-6">
                        <input
                            type="text"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder="Enter an address (e.g., Brandenburg Gate, Berlin)"
                            className="flex-1 p-3 border dark:border-gray-700 rounded-md bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                            onKeyDown={(e) => e.key === 'Enter' && geocodeAddress()}
                        />
                        <button
                            onClick={geocodeAddress}
                            className="px-6 py-3 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 transition-colors"
                        >
                            Find Location
                        </button>
                    </div>

                    <div
                        ref={mapContainerRef}
                        className="w-full rounded-xl overflow-hidden border dark:border-gray-700"
                        style={{ height: "500px" }}
                    />

                    {result && (
                        <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl text-gray-600 dark:text-gray-300">
                            <pre className="whitespace-pre-wrap font-mono text-sm">
                                {result}
                            </pre>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AddressGeocoder;
