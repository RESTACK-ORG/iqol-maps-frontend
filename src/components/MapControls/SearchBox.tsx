/// <reference types="@types/google.maps" />
import React, { useRef, useEffect } from 'react';

interface SearchBoxProps {
  map: google.maps.Map | null;
  placeholder?: string;
  onPlaceSelected: (place: google.maps.places.PlaceResult) => void;
  onClearSearch?: () => void;
  className?: string;
}

const SearchBox: React.FC<SearchBoxProps> = ({
  map,
  placeholder = "Search location...",
  onPlaceSelected,
  onClearSearch,
  className = "search-input"
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const searchBoxRef = useRef<google.maps.places.SearchBox | null>(null);

  useEffect(() => {
    if (!map || !inputRef.current || !window.google) return;

    // Initialize SearchBox
    searchBoxRef.current = new google.maps.places.SearchBox(inputRef.current);

    // Bias the SearchBox results towards current map's viewport
    map.addListener('bounds_changed', () => {
      if (searchBoxRef.current) {
        searchBoxRef.current.setBounds(map.getBounds() as google.maps.LatLngBounds);
      }
    });

    // Listen for places_changed event
    const listener = searchBoxRef.current.addListener('places_changed', () => {
      if (!searchBoxRef.current) return;
      
      const places = searchBoxRef.current.getPlaces();
      if (!places || places.length === 0) return;

      const place = places[0];
      if (!place.geometry || !place.geometry.location) return;

      onPlaceSelected(place);
    });

    return () => {
      if (listener) {
        google.maps.event.removeListener(listener);
      }
    };
  }, [map, onPlaceSelected]);

  const handleClear = () => {
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    if (onClearSearch) {
      onClearSearch();
    }
  };

  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="text"
        placeholder={placeholder}
        className={className}
      />
      {onClearSearch && (
        <button 
          type="button" 
          className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          onClick={handleClear}
          title="Clear search"
        >
          ✕
        </button>
      )}
    </div>
  );
};

export default SearchBox;