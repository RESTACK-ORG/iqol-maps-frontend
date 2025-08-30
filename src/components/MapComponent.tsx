/// <reference types="@types/google.maps" />
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useGoogleMapsScript } from '../hooks/useGoogleMapsScript';
import { useMapLayers } from '../hooks/useMapLayers';
import { usePOIMarkers } from '../hooks/usePOIMarkers';
import { useMeasuring } from '../hooks/useMeasuring';
import MapSidebar from './Sidebar/MapSidebar';
import SearchBox from './MapControls/SearchBox';
import RoutingControls from './MapControls/RoutingControls';
import MeasuringTool from './MapControls/MeasuringTool';
import type { FilterState, LayerState, POICategories, FeatureInfo, MapPosition } from '../types/mapTypes';
import { rasterTileConfigs } from '../config/rasterTileConfigs';

const MAP_POSITION: MapPosition = { lat: 12.9716, lng: 77.5946 }; // Bangalore coordinates

const MapComponent: React.FC = () => {
  // Map refs and state
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Google Maps services
  const globalInfoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  const directionsServiceRef = useRef<google.maps.DirectionsService | null>(null);
  const directionsRendererRef = useRef<google.maps.DirectionsRenderer | null>(null);
  
  // UI state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [featureInfoBox, setFeatureInfoBox] = useState<FeatureInfo | null>(null);
  const [isMeasuring, setIsMeasuring] = useState(false);
  
  // Filter states
  const [filters, setFilters] = useState<FilterState>({
    region: { urban: true, rural: true, boundary: true },
    infrastructure: {
      metro: false, suburban: false, sewage: false, water: false, highTension: false,
      orr: false, nice: false, peripheral: false, strrProposed: false, strr: false
    },
    planningAuthority: {
      bbmp: false, bda: false, anekal: false, nelamangala: false, hoskote: false, biapa: false
    }
  });
  
  // Raster tile state
  const [rasterTileState, setRasterTileState] = useState<LayerState>(
    Object.fromEntries(rasterTileConfigs.map(cfg => [cfg.key, { visible: false }]))
  );
  const [overlayOpacity, setOverlayOpacity] = useState(1.0);
  
  // Search and POI state
  const [searchCenter, setSearchCenter] = useState<google.maps.LatLng | null>(null);
  const [searchRadius, setSearchRadius] = useState(5);
  const [selectedPlace, setSelectedPlace] = useState<google.maps.places.PlaceResult | null>(null);
  const [poiCategories, setPOICategories] = useState<POICategories>({
    techParks: false, schools: false, hospitals: false
  });
  
  // Search markers
  const searchPinRef = useRef<google.maps.Marker | null>(null);
  const searchCircleRef = useRef<google.maps.Circle | null>(null);
  
  // Custom hooks
  const { initializeLayers, toggleLayer, setLayerOpacity } = useMapLayers(map);
  const { updatePOIMarkers, clearPOIMarkers } = usePOIMarkers(map, searchCenter, searchRadius, poiCategories);
  const { clearMeasuring } = useMeasuring(map, isMeasuring);
  
  // Initialize map
  const initMap = useCallback(() => {
    if (!mapRef.current || map) return;
    
    const mapInstance = new google.maps.Map(mapRef.current, {
      zoom: 10,
      center: MAP_POSITION,
      mapId: "b16ef57bb7a9dfe6",
      tilt: 0,
      heading: 0
    });
    
    setMap(mapInstance);
    
    // Initialize Google Maps services
    globalInfoWindowRef.current = new google.maps.InfoWindow();
    directionsServiceRef.current = new google.maps.DirectionsService();
    directionsRendererRef.current = new google.maps.DirectionsRenderer({ map: mapInstance });
    
    setIsLoading(false);
  }, [map]);
  
  useGoogleMapsScript(initMap);
  
  // Initialize layers when map is ready
  useEffect(() => {
    if (map) {
      initializeLayers();
    }
  }, [map, initializeLayers]);
  
  // Handle place selection from search
  const handlePlaceSelected = useCallback((place: google.maps.places.PlaceResult) => {
    if (!map || !place.geometry?.location) return;
    
    setSelectedPlace(place);
    
    // Clear existing search markers
    if (searchPinRef.current) searchPinRef.current.setMap(null);
    if (searchCircleRef.current) searchCircleRef.current.setMap(null);
    clearPOIMarkers();
    
    // Create new search pin
    searchPinRef.current = new google.maps.Marker({
      map,
      position: place.geometry.location,
      title: place.name
    });
    
    // Create search radius circle
    searchCircleRef.current = new google.maps.Circle({
      map,
      center: place.geometry.location,
      radius: searchRadius * 1000,
      fillColor: "#4285F4",
      fillOpacity: 0.15,
      strokeColor: "#4285F4",
      strokeOpacity: 0.5,
      strokeWeight: 2,
      clickable: false
    });
    
    setSearchCenter(place.geometry.location);
    map.panTo(place.geometry.location);
    map.setZoom(14);
  }, [map, searchRadius, clearPOIMarkers]);
  
  // Handle filter changes
  const handleFilterChange = useCallback((category: keyof FilterState, newFilters: Partial<FilterState[keyof FilterState]>) => {
    setFilters(prev => ({
      ...prev,
      [category]: { ...prev[category], ...newFilters }
    }));
  }, []);
  
  // Handle raster tile changes
  const handleRasterTileChange = useCallback((key: string, visible: boolean) => {
    setRasterTileState(prev => ({
      ...prev,
      [key]: { visible }
    }));
  }, []);
  
  // Handle POI category changes
  const handlePOICategoryChange = useCallback((category: keyof POICategories, checked: boolean) => {
    setPOICategories(prev => ({ ...prev, [category]: checked }));
  }, []);
  
  // Reset POI
  const handleResetPOI = useCallback(() => {
    if (searchPinRef.current) searchPinRef.current.setMap(null);
    if (searchCircleRef.current) searchCircleRef.current.setMap(null);
    clearPOIMarkers();
    setSearchCenter(null);
    setSelectedPlace(null);
    setSearchRadius(5);
    setPOICategories({ techParks: false, schools: false, hospitals: false });
  }, [clearPOIMarkers]);
  
  // Reset all filters
  const handleResetFilters = useCallback(() => {
    setFilters({
      region: { urban: true, rural: true, boundary: true },
      infrastructure: {
        metro: false, suburban: false, sewage: false, water: false, highTension: false,
        orr: false, nice: false, peripheral: false, strrProposed: false, strr: false
      },
      planningAuthority: {
        bbmp: false, bda: false, anekal: false, nelamangala: false, hoskote: false, biapa: false
      }
    });
    setFeatureInfoBox(null);
  }, []);
  
  // Update POI markers when dependencies change
  useEffect(() => {
    updatePOIMarkers();
  }, [updatePOIMarkers]);
  
  // Update search circle radius
  useEffect(() => {
    if (searchCircleRef.current && searchCenter) {
      searchCircleRef.current.setRadius(searchRadius * 1000);
      searchCircleRef.current.setCenter(searchCenter);
    }
  }, [searchRadius, searchCenter]);
  
  // Handle raster tile visibility and opacity
  useEffect(() => {
    if (!map) return;
    
    Object.entries(rasterTileState).forEach(([key, { visible }]) => {
      toggleLayer(key, visible);
      setLayerOpacity(key, overlayOpacity);
    });
  }, [map, rasterTileState, overlayOpacity, toggleLayer, setLayerOpacity]);
  
  // Handle measuring toggle
  const handleMeasuringToggle = useCallback(() => {
    if (isMeasuring) {
      clearMeasuring();
    }
    setIsMeasuring(!isMeasuring);
  }, [isMeasuring, clearMeasuring]);
  
  if (isLoading) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading map...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="h-screen w-full flex relative">
      {/* Feature info floating box */}
      {featureInfoBox && (
        <div className={`absolute bottom-8 z-10 bg-white p-4 rounded-lg shadow-lg text-sm max-w-xs border-l-4 border-blue-500 ${
          sidebarOpen ? 'left-[340px]' : 'left-8'
        }`}>
          {featureInfoBox.type === "urban" && (
            <div className="space-y-1">
              <div><span className="font-semibold">Micromarket:</span> {featureInfoBox.info.micromarket}</div>
              <div><span className="font-semibold">Submicromarket:</span> {featureInfoBox.info.submicromarket}</div>
              <div><span className="font-semibold">Zone:</span> {featureInfoBox.info.zone}</div>
              <div><span className="font-semibold">Local Government:</span> {featureInfoBox.info.localauth}</div>
              <div><span className="font-semibold">Planning Authority:</span> {featureInfoBox.info.planningAuthority}</div>
            </div>
          )}
          {featureInfoBox.type === "rural" && (
            <div className="space-y-1">
              <div><span className="font-semibold">Micromarket:</span> {featureInfoBox.info.micromarket}</div>
              <div><span className="font-semibold">Submicromarket:</span> {featureInfoBox.info.submicromarket}</div>
              <div><span className="font-semibold">Zone:</span> {featureInfoBox.info.zone}</div>
              <div><span className="font-semibold">Local Government:</span> {featureInfoBox.info.localauth}</div>
              <div><span className="font-semibold">Planning Authority:</span> {featureInfoBox.info.planningAuthority}</div>
            </div>
          )}
          {featureInfoBox.type === "bbmp" && (
            <div className="space-y-1">
              <div><span className="font-semibold">Submicromarket:</span> {featureInfoBox.info.submicromarket}</div>
              <div><span className="font-semibold">Ward Number:</span> {featureInfoBox.info.ward}</div>
              <div><span className="font-semibold">Zone:</span> {featureInfoBox.info.zone}</div>
              <div><span className="font-semibold">Local Government:</span> {featureInfoBox.info.localauth}</div>
              <div><span className="font-semibold">Planning Authority:</span> {featureInfoBox.info.planningAuthority}</div>
            </div>
          )}
        </div>
      )}
      
      {/* Sidebar */}
      <MapSidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        filters={filters}
        onFilterChange={handleFilterChange}
        rasterTileState={rasterTileState}
        onRasterTileChange={handleRasterTileChange}
        overlayOpacity={overlayOpacity}
        onOpacityChange={setOverlayOpacity}
        poiCategories={poiCategories}
        onPOICategoryChange={handlePOICategoryChange}
        searchRadius={searchRadius}
        onSearchRadiusChange={setSearchRadius}
        searchCenter={searchCenter}
        onResetPOI={handleResetPOI}
        onResetFilters={handleResetFilters}
      />
      
      {/* Map controls */}
      <div className={`absolute top-4 right-4 z-20 flex gap-2 items-start ${
        sidebarOpen ? 'left-[340px]' : 'left-4'
      }`}>
        <SearchBox
          map={map}
          placeholder="Search location..."
          onPlaceSelected={handlePlaceSelected}
          onClearSearch={handleResetPOI}
          className="px-3 py-2 border border-gray-300 rounded-lg bg-white shadow-md text-sm w-80"
        />
        
        <RoutingControls
          map={map}
          directionsService={directionsServiceRef.current}
          directionsRenderer={directionsRendererRef.current}
          originPlace={selectedPlace}
          onOriginSelected={setSelectedPlace}
        />
      </div>
      
      {/* Measuring tool */}
      <div className="absolute bottom-8 right-8 z-20">
        <MeasuringTool
          isActive={isMeasuring}
          onToggle={handleMeasuringToggle}
        />
      </div>
      
      {/* Map */}
      <div ref={mapRef} className="flex-1 h-full" />
    </div>
  );
};

export default MapComponent;