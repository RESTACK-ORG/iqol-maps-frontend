/// <reference types="@types/google.maps" />
import { useCallback, useRef, useEffect } from 'react';

export const useMeasuring = (map: google.maps.Map | null, isActive: boolean) => {
  const measuringPointsRef = useRef<google.maps.LatLng[]>([]);
  const measuringLineRef = useRef<google.maps.Polyline | null>(null);
  const measuringInfoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  const clickListenerRef = useRef<google.maps.MapsEventListener | null>(null);

  const clearMeasuring = useCallback(() => {
    if (measuringLineRef.current) {
      measuringLineRef.current.setMap(null);
      measuringLineRef.current = null;
    }
    if (measuringInfoWindowRef.current) {
      measuringInfoWindowRef.current.close();
    }
    measuringPointsRef.current = [];
  }, []);

  const handleMapClick = useCallback((event: google.maps.MapMouseEvent) => {
    if (!map || !event.latLng) return;

    measuringPointsRef.current.push(event.latLng);

    if (measuringPointsRef.current.length === 2) {
      // Clear existing line
      if (measuringLineRef.current) {
        measuringLineRef.current.setMap(null);
      }

      // Create new polyline
      measuringLineRef.current = new google.maps.Polyline({
        path: measuringPointsRef.current,
        strokeColor: "#FF0000",
        strokeOpacity: 1.0,
        strokeWeight: 3,
        map: map,
      });

      // Calculate distance
      const distance = google.maps.geometry.spherical.computeDistanceBetween(
        measuringPointsRef.current[0],
        measuringPointsRef.current[1]
      );

      // Show info window at midpoint
      const midpoint = new google.maps.LatLng(
        (measuringPointsRef.current[0].lat() + measuringPointsRef.current[1].lat()) / 2,
        (measuringPointsRef.current[0].lng() + measuringPointsRef.current[1].lng()) / 2
      );

      if (!measuringInfoWindowRef.current) {
        measuringInfoWindowRef.current = new google.maps.InfoWindow();
      }

      const distanceKm = (distance / 1000).toFixed(2);
      const distanceM = Math.round(distance);
      
      measuringInfoWindowRef.current.setContent(`
        <div class="measuring-info">
          <strong>Distance:</strong><br/>
          ${distanceKm} km<br/>
          ${distanceM} meters
        </div>
      `);
      measuringInfoWindowRef.current.setPosition(midpoint);
      measuringInfoWindowRef.current.open(map);

      // Reset points for next measurement
      measuringPointsRef.current = [];
    }
  }, [map]);

  useEffect(() => {
    if (!map) return;

    if (isActive) {
      // Add click listener for measuring
      clickListenerRef.current = map.addListener('click', handleMapClick);
      
      // Change cursor to crosshair
      map.getDiv().style.cursor = 'crosshair';
    } else {
      // Remove click listener
      if (clickListenerRef.current) {
        google.maps.event.removeListener(clickListenerRef.current);
        clickListenerRef.current = null;
      }
      
      // Reset cursor
      map.getDiv().style.cursor = '';
      
      // Clear measuring elements
      clearMeasuring();
    }

    return () => {
      if (clickListenerRef.current) {
        google.maps.event.removeListener(clickListenerRef.current);
      }
      if (map) {
        map.getDiv().style.cursor = '';
      }
    };
  }, [map, isActive, handleMapClick, clearMeasuring]);

  return {
    clearMeasuring
  };
};