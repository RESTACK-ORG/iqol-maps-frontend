/// <reference types="@types/google.maps" />
import { useEffect, useRef } from 'react';

let isGoogleMapsLoaded = false;
let googleMapsPromise: Promise<void> | null = null;

export const useGoogleMapsScript = (callback: () => void) => {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    const loadGoogleMaps = async () => {
      if (isGoogleMapsLoaded && window.google) {
        callbackRef.current();
        return;
      }

      if (googleMapsPromise) {
        await googleMapsPromise;
        callbackRef.current();
        return;
      }

      const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
      
      if (!apiKey) {
        console.error('Google Maps API key not found. Please set VITE_GOOGLE_MAPS_API_KEY in your environment variables.');
        return;
      }

      googleMapsPromise = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry`;
        script.async = true;
        script.onload = () => {
          isGoogleMapsLoaded = true;
          resolve();
        };
        script.onerror = () => {
          reject(new Error('Failed to load Google Maps API'));
        };
        document.body.appendChild(script);
      });

      try {
        await googleMapsPromise;
        callbackRef.current();
      } catch (error) {
        console.error('Error loading Google Maps:', error);
      }
    };

    loadGoogleMaps();

    return () => {
      // Cleanup if needed
    };
  }, []);
};