/// <reference types="@types/google.maps" />

export interface MapPosition {
  lat: number;
  lng: number;
}

export interface RasterTileConfig {
  key: string;
  label: string;
  urlTemplate: string;
  minZoom: number;
  maxZoom: number;
  defaultOpacity: number;
}

export interface LayerState {
  [key: string]: {
    visible: boolean;
    opacity?: number;
  };
}

export interface FeatureInfo {
  type: 'urban' | 'rural' | 'bbmp';
  info: {
    micromarket?: string;
    submicromarket?: string;
    ward?: string;
    zone?: string;
    localauth?: string;
    planningAuthority?: string;
  };
}

export interface POICategories {
  techParks: boolean;
  schools: boolean;
  hospitals: boolean;
}

export interface FilterState {
  region: {
    urban: boolean;
    rural: boolean;
    boundary: boolean;
  };
  infrastructure: {
    metro: boolean;
    suburban: boolean;
    sewage: boolean;
    water: boolean;
    highTension: boolean;
    orr: boolean;
    nice: boolean;
    peripheral: boolean;
    strrProposed: boolean;
    strr: boolean;
  };
  planningAuthority: {
    bbmp: boolean;
    bda: boolean;
    anekal: boolean;
    nelamangala: boolean;
    hoskote: boolean;
    biapa: boolean;
  };
}

declare global {
  interface Window {
    google: typeof google;
  }
}