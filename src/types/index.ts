export interface InfrastructureFeature {
  id: string;
  name: string;
  type: 'power_grid' | 'transmission_line' | 'substation' | 'pipeline' | 'cell_tower';
  coordinates: {
    lat: number;
    lng: number;
  };
  properties: {
    [key: string]: any;
  };
}

export interface MapConfig {
  center: {
    lat: number;
    lng: number;
  };
  zoom: number;
  apiKey: string;
}

declare global {
  interface Window {
    google: typeof google;
  }
}