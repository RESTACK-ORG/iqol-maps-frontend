/// <reference types="@types/google.maps" />
import React, { useState } from 'react';
import SearchBox from './SearchBox';

interface RoutingControlsProps {
  map: google.maps.Map | null;
  directionsService: google.maps.DirectionsService | null;
  directionsRenderer: google.maps.DirectionsRenderer | null;
  originPlace: google.maps.places.PlaceResult | null;
  onOriginSelected: (place: google.maps.places.PlaceResult) => void;
}

const RoutingControls: React.FC<RoutingControlsProps> = ({
  map,
  directionsService,
  directionsRenderer,
  originPlace
  // onOriginSelected - not used in current implementation
}) => {
  const [showRouting, setShowRouting] = useState(false);
  const [destination, setDestination] = useState<google.maps.places.PlaceResult | null>(null);
  const [travelMode, setTravelMode] = useState<google.maps.TravelMode>(google.maps.TravelMode.DRIVING);
  const [routeInfo, setRouteInfo] = useState<{ distance: string; duration: string } | null>(null);

  const handleGetDirections = async () => {
    if (!directionsService || !directionsRenderer || !originPlace || !destination) {
      alert('Please select both origin and destination.');
      return;
    }

    try {
      const result = await new Promise<google.maps.DirectionsResult>((resolve, reject) => {
        directionsService.route({
          origin: originPlace.geometry!.location!,
          destination: destination.geometry!.location!,
          travelMode: travelMode
        }, (response: google.maps.DirectionsResult | null, status: google.maps.DirectionsStatus) => {
          if (status === 'OK' && response) {
            resolve(response);
          } else {
            reject(new Error(`Directions request failed: ${status}`));
          }
        });
      });

      directionsRenderer.setDirections(result);
      const leg = result.routes[0].legs[0];
      setRouteInfo({
        distance: leg.distance?.text || 'N/A',
        duration: leg.duration?.text || 'N/A'
      });
    } catch (error) {
      console.error('Error getting directions:', error);
      alert('Failed to get directions. Please try again.');
      setRouteInfo(null);
    }
  };

  const handleResetRoute = () => {
    if (directionsRenderer) {
      directionsRenderer.set('directions', null);
    }
    setDestination(null);
    setRouteInfo(null);
    setShowRouting(false);
  };

  const handleTravelModeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const mode = e.target.value as keyof typeof google.maps.TravelMode;
    setTravelMode(window.google.maps.TravelMode[mode]);
    
    // Auto-update route if both places are selected
    if (originPlace && destination) {
      setTimeout(handleGetDirections, 100);
    }
  };

  if (!showRouting) {
    return (
      <button 
        className="px-4 py-2 bg-blue-500 text-white border-none rounded-lg cursor-pointer text-sm whitespace-nowrap shadow-md hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        onClick={() => setShowRouting(true)}
        disabled={!originPlace}
      >
        Get Directions
      </button>
    );
  }

  return (
    <div className="flex gap-2 items-center">
      <SearchBox
        map={map}
        placeholder="Enter destination..."
        onPlaceSelected={setDestination}
        className="px-3 py-2 border border-gray-300 rounded-lg bg-white shadow-md text-sm min-w-48"
      />
      
      <select 
        className="px-3 py-2 border border-gray-300 rounded-lg bg-white shadow-md text-sm"
        value={Object.keys(window.google?.maps?.TravelMode || {}).find(
          key => window.google?.maps?.TravelMode?.[key as keyof typeof window.google.maps.TravelMode] === travelMode
        )}
        onChange={handleTravelModeChange}
      >
        <option value="DRIVING">Driving</option>
        <option value="WALKING">Walking</option>
        <option value="TRANSIT">Transit</option>
        <option value="BICYCLING">Bicycling</option>
      </select>

      <div className="flex gap-2">
        <button 
          className="px-3 py-2 bg-green-500 text-white border-none rounded-lg cursor-pointer text-sm hover:bg-green-600 transition-colors disabled:opacity-50"
          onClick={handleGetDirections}
          disabled={!destination}
        >
          Go
        </button>
        <button 
          className="px-3 py-2 bg-gray-500 text-white border-none rounded-lg cursor-pointer text-sm hover:bg-gray-600 transition-colors"
          onClick={handleResetRoute}
        >
          Reset
        </button>
      </div>

      {routeInfo && (
        <div className="absolute top-full mt-2 bg-white p-3 rounded-lg shadow-md text-sm border">
          <div><span className="font-semibold">Distance:</span> {routeInfo.distance}</div>
          <div><span className="font-semibold">Duration:</span> {routeInfo.duration}</div>
        </div>
      )}
    </div>
  );
};

export default RoutingControls;