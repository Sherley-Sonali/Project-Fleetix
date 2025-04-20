import React, { useRef, useEffect } from 'react';
import { MapPin, X } from 'lucide-react';

interface LocationSuggestion {
    place_id: number;
    display_name: string;
    lat: string;
    lon: string;
}

interface LocationModalProps {
    isDarkMode: boolean;
    showLocationModal: boolean;
    setShowLocationModal: (show: boolean) => void;
    locationType: 'pickup' | 'dropoff';
    searchAddress: string;
    setSearchAddress: (value: string) => void;
    selectedLocation: LocationSuggestion | null;
    setSelectedLocation: (location: LocationSuggestion | null) => void;
    suggestions: LocationSuggestion[];
    setSuggestions: (suggestions: LocationSuggestion[]) => void;
    showSuggestions: boolean;
    setShowSuggestions: (show: boolean) => void;
    isLoading: boolean;
    fetchSuggestions: (query: string) => Promise<void>;
    clearSearch: () => void;
    handleSuggestionClick: (suggestion: LocationSuggestion) => void;
    applySelectedLocation: () => void;
}

const LocationModal: React.FC<LocationModalProps> = ({
    isDarkMode,
    showLocationModal,
    setShowLocationModal,
    locationType,
    searchAddress,
    setSearchAddress,
    selectedLocation,
    suggestions,
    setSuggestions,
    showSuggestions,
    setShowSuggestions,
    isLoading,
    fetchSuggestions,
    clearSearch,
    handleSuggestionClick,
    applySelectedLocation
}) => {
    const suggestionsRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        // Close suggestions when clicking outside
        const handleClickOutside = (event: MouseEvent) => {
            if (
                suggestionsRef.current &&
                !suggestionsRef.current.contains(event.target as Node) &&
                inputRef.current &&
                !inputRef.current.contains(event.target as Node)
            ) {
                setShowSuggestions(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []); // Remove dependency on setShowSuggestions as it's stable

    const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setSearchAddress(value);

        // Debounce the API call
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }

        debounceTimerRef.current = setTimeout(() => {
            fetchSuggestions(value);
        }, 300);
    };

    if (!showLocationModal) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl w-full max-w-lg p-6`}>
                <div className="flex justify-between items-center mb-4">
                    <h3 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        Select {locationType === 'pickup' ? 'Pickup' : 'Dropoff'} Location
                    </h3>
                    <button
                        onClick={() => setShowLocationModal(false)}
                        className={`${isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="relative mb-6">
                    <div className="relative">
                        <input
                            ref={inputRef}
                            type="text"
                            placeholder="Enter address or location name"
                            value={searchAddress}
                            onChange={handleAddressChange}
                            className={`w-full p-3 pr-10 border ${isDarkMode
                                ? 'bg-gray-700 border-gray-600 text-white'
                                : 'bg-white border-gray-300 text-gray-900'} rounded-md focus:ring-2 focus:ring-green-500 focus:border-transparent`}
                        />
                        {searchAddress && (
                            <button
                                onClick={clearSearch}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    {/* Suggestions dropdown */}
                    {showSuggestions && suggestions.length > 0 && (
                        <div
                            ref={suggestionsRef}
                            className={`absolute z-50 w-full mt-1 rounded-md shadow-lg ${isDarkMode ? 'bg-gray-700 border border-gray-600' : 'bg-white border border-gray-200'} max-h-60 overflow-auto`}
                        >
                            <ul className="py-1">
                                {suggestions.map((suggestion) => (
                                    <li
                                        key={suggestion.place_id}
                                        onClick={() => handleSuggestionClick(suggestion)}
                                        className={`px-4 py-2 cursor-pointer flex items-start gap-2 ${isDarkMode ? 'hover:bg-gray-600 text-gray-200' : 'hover:bg-gray-100 text-gray-700'}`}
                                    >
                                        <MapPin size={18} className="text-green-500 mt-1 flex-shrink-0" />
                                        <span className="truncate">{suggestion.display_name}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

                {selectedLocation && (
                    <div className={`p-4 mb-6 rounded-md ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                        <div className="flex items-start gap-2 mb-2">
                            <MapPin size={18} className="text-green-500 mt-1 flex-shrink-0" />
                            <span className={`${isDarkMode ? 'text-white' : 'text-gray-800'} font-medium`}>Selected Location:</span>
                        </div>
                        <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-600'} pl-6`}>{selectedLocation.display_name}</p>
                        <div className="flex items-center gap-2 mt-2 pl-6">
                            <span className={`${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                                Coordinates: {parseFloat(selectedLocation.lat).toFixed(4)}, {parseFloat(selectedLocation.lon).toFixed(4)}
                            </span>
                        </div>
                    </div>
                )}

                <div className="flex justify-end space-x-3">
                    <button
                        onClick={() => setShowLocationModal(false)}
                        className={`px-4 py-2 rounded ${isDarkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={applySelectedLocation}
                        disabled={!selectedLocation}
                        className={`px-4 py-2 rounded ${selectedLocation
                            ? isDarkMode ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-green-500 text-white hover:bg-green-600'
                            : isDarkMode ? 'bg-gray-600 text-gray-400 cursor-not-allowed' : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            }`}
                    >
                        Apply Location
                    </button>
                </div>
            </div>
        </div>
    );
};

export default LocationModal;
