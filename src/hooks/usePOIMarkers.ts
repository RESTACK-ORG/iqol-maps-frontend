/// <reference types="@types/google.maps" />
import { useCallback, useRef } from 'react';
import { type POICategories } from '../types/mapTypes';

interface POIConfig {
  [key: string]: {
    type: string;
    icon: string;
    includeTags: string[];
  };
}

const poiConfig: POIConfig = {
  hospitals: {
    type: "hospital",
    icon: "/icons/hospital_new.png",
    includeTags: [
      "Hospital", "General hospital", "Government hospital", "Private hospital",
      "Medical clinic", "Diagnostic center", "health care", "super specialty",
      "multi speciality"
    ]
  },
  schools: {
    type: "school", 
    icon: "/icons/schools.webp",
    includeTags: [
      "Preschool", "Kindergarten School", "Higher secondary school", "CBSE school",
      "ICSE School", "General education school", "School center", "Educational institution"
    ]
  },
  techParks: {
    type: "point_of_interest",
    icon: "/icons/tech_park.png",
    includeTags: [
      "tech park", "technology park", "it park", "software park", "business park",
      "epip", "infopark", "cyber", "tower"
    ]
  }
};

export const usePOIMarkers = (
  map: google.maps.Map | null,
  searchCenter: google.maps.LatLng | null,
  searchRadius: number,
  activeCategories: POICategories
) => {
  const poiMarkersRef = useRef<google.maps.Marker[]>([]);

  const clearPOIMarkers = useCallback(() => {
    poiMarkersRef.current.forEach(marker => marker.setMap(null));
    poiMarkersRef.current = [];
  }, []);

  const updatePOIMarkers = useCallback(() => {
    if (!map || !searchCenter || !window.google) return;

    clearPOIMarkers();

    if (!Object.values(activeCategories).some(Boolean)) return;

    const service = new google.maps.places.PlacesService(map);

    Object.entries(activeCategories).forEach(([category, isActive]) => {
      if (!isActive || !(category in poiConfig)) return;

      const config = poiConfig[category];
      const request = {
        location: searchCenter,
        radius: searchRadius * 1000,
        type: config.type,
        keyword: config.includeTags.join("|")
      };

      service.nearbySearch(request, (results: google.maps.places.PlaceResult[] | null, status: google.maps.places.PlacesServiceStatus) => {
        if (status === google.maps.places.PlacesServiceStatus.OK && results) {
          results.forEach((place: google.maps.places.PlaceResult) => {
            // Filter by name matching include tags
            const placeName = place.name?.toLowerCase() || '';
            const matchesIncludeTags = config.includeTags.some(tag =>
              placeName.includes(tag.toLowerCase())
            );

            if (!matchesIncludeTags) return;

            if (place.geometry?.location) {
              const marker = new google.maps.Marker({
                map,
                position: place.geometry.location,
                title: place.name,
                icon: {
                  url: config.icon,
                  scaledSize: new google.maps.Size(32, 32)
                }
              });

              // Add info window on click
              const infoWindow = new google.maps.InfoWindow({
                content: `
                  <div class="poi-info">
                    <h4>${place.name}</h4>
                    <p>${place.vicinity || 'No address available'}</p>
                    ${place.rating ? `<p>Rating: ${place.rating} ⭐</p>` : ''}
                    ${place.price_level ? `<p>Price Level: ${'$'.repeat(place.price_level)}</p>` : ''}
                  </div>
                `
              });

              marker.addListener('click', () => {
                infoWindow.open(map, marker);
              });

              poiMarkersRef.current.push(marker);
            }
          });
        }
      });
    });
  }, [map, searchCenter, searchRadius, activeCategories, clearPOIMarkers]);

  return {
    poiMarkers: poiMarkersRef.current,
    updatePOIMarkers,
    clearPOIMarkers
  };
};