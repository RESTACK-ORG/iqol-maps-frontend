/// <reference types="@types/google.maps" />
import { useCallback, useRef } from 'react';
import { rasterTileConfigs } from '../config/rasterTileConfigs';

export const useMapLayers = (map: google.maps.Map | null) => {
  const layersRef = useRef<{ [key: string]: google.maps.Data | google.maps.ImageMapType }>({});

  const initializeLayers = useCallback(() => {
    if (!map) return;

    // Initialize raster tile layers
    rasterTileConfigs.forEach(({ key, urlTemplate, minZoom, maxZoom, defaultOpacity }) => {
      const tileLayer = new google.maps.ImageMapType({
        getTileUrl: (coord, zoom) => {
          if (zoom < minZoom || zoom > maxZoom) return null;
          return urlTemplate.replace("{z}", zoom.toString()).replace("{x}", coord.x.toString()).replace("{y}", coord.y.toString());
        },
        tileSize: new google.maps.Size(256, 256),
        minZoom,
        maxZoom,
        name: key,
        opacity: defaultOpacity
      });
      layersRef.current[key] = tileLayer;
    });

    // Initialize GeoJSON data layers
    const dataLayers = [
      "BBMPLayer", "urbanLayer", "ruralLayer", "boundryLayer", "infraLayer2",
      "suburbLayer", "labelLayer", "metroLayer", "orrLayer", "NICELayer", 
      "peripheralLayer", "strrproposedLayer", "strrLayer"
    ];
    
    dataLayers.forEach(name => {
      layersRef.current[name] = new google.maps.Data();
    });

    // Set default visible layers
    if (layersRef.current.BBMPLayer) (layersRef.current.BBMPLayer as google.maps.Data).setMap(map);
    if (layersRef.current.urbanLayer) (layersRef.current.urbanLayer as google.maps.Data).setMap(map);
    if (layersRef.current.ruralLayer) (layersRef.current.ruralLayer as google.maps.Data).setMap(map);
    if (layersRef.current.boundryLayer) (layersRef.current.boundryLayer as google.maps.Data).setMap(map);

    // Load GeoJSON data
    loadLayerGeoJSON(layersRef.current.BBMPLayer as google.maps.Data, "http://localhost:3000/api/bbmp");
    loadLayerGeoJSON(layersRef.current.urbanLayer as google.maps.Data, "http://localhost:3000/api/urban");
    loadLayerGeoJSON(layersRef.current.ruralLayer as google.maps.Data, "http://localhost:3000/api/rural");
    loadLayerGeoJSON(layersRef.current.boundryLayer as google.maps.Data, "micromarket boundry.geojson");
    loadLayerGeoJSON(layersRef.current.labelLayer as google.maps.Data, "labels_boundry.geojson");

    // Initialize infrastructure overlays
    const infraOverlays = [
      {
        key: "sewage",
        url: "https://api.mapbox.com/styles/v1/truestate2025/cmc912qp902se01qxcb1iebcm/tiles/256/{z}/{x}/{y}@2x?access_token=pk.eyJ1IjoidHJ1ZXN0YXRlMjAyNSIsImEiOiJjbTd4Y3lyZTEwNGplMmtzYXlyOWdkdmt6In0.E8a2NQ9oaAK40Jl6Q0Kagw"
      },
      {
        key: "water",
        url: "https://api.mapbox.com/styles/v1/truestate2025/cmcacbirb03cj01sm2n9fgdck/tiles/256/{z}/{x}/{y}@2x?access_token=pk.eyJ1IjoidHJ1ZXN0YXRlMjAyNSIsImEiOiJjbTd4Y3lyZTEwNGplMmtzYXlyOWdkdmt6In0.E8a2NQ9oaAK40Jl6Q0Kagw"
      },
    ];

    infraOverlays.forEach(({ key, url }) => {
      layersRef.current[key] = new google.maps.ImageMapType({
        getTileUrl: (coord, zoom) => url.replace("{z}", zoom.toString()).replace("{x}", coord.x.toString()).replace("{y}", coord.y.toString()),
        tileSize: new google.maps.Size(256, 256),
        name: key,
        maxZoom: 20,
        opacity: 1.0
      });
    });

  }, [map]);

  const loadLayerGeoJSON = (layer: google.maps.Data, file: string) => {
    if (!(layer as any).dataLoaded) {
      layer.loadGeoJson(file, undefined, () => {
        (layer as any).dataLoaded = true;
      });
    }
  };

  const toggleLayer = useCallback((layerKey: string, visible: boolean) => {
    if (!map) return;
    
    const layer = layersRef.current[layerKey];
    if (!layer) return;

    if (layer instanceof google.maps.Data) {
      layer.setMap(visible ? map : null);
    } else if (layer instanceof google.maps.ImageMapType) {
      const overlays = map.overlayMapTypes.getArray();
      const index = overlays.indexOf(layer);
      
      if (visible && index === -1) {
        map.overlayMapTypes.insertAt(0, layer);
      } else if (!visible && index > -1) {
        map.overlayMapTypes.removeAt(index);
      }
    }
  }, [map]);

  const setLayerOpacity = useCallback((layerKey: string, opacity: number) => {
    const layer = layersRef.current[layerKey];
    if (layer && layer instanceof google.maps.ImageMapType) {
      layer.setOpacity(opacity);
    }
  }, []);

  return {
    layers: layersRef.current,
    initializeLayers,
    toggleLayer,
    setLayerOpacity
  };
};