export interface GeoJsonFeature {
  type: 'Feature';
  geometry: {
    type: string;
    coordinates: any;
  };
  properties: {
    [key: string]: any;
  };
}

export interface GeoJsonData {
  type: 'FeatureCollection';
  features: GeoJsonFeature[];
}

// Sample infrastructure GeoJSON data - replace with your actual data source
const sampleInfrastructureData: GeoJsonData = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      geometry: {
        type: 'Polygon',
        coordinates: [[
          [-122.4194, 37.7749],
          [-122.4094, 37.7749],
          [-122.4094, 37.7849],
          [-122.4194, 37.7849],
          [-122.4194, 37.7749]
        ]]
      },
      properties: {
        name: 'Infrastructure Zone A',
        type: 'power_grid',
        capacity: '500MW'
      }
    },
    {
      type: 'Feature',
      geometry: {
        type: 'LineString',
        coordinates: [
          [-122.4194, 37.7749],
          [-122.4094, 37.7849],
          [-122.3994, 37.7949]
        ]
      },
      properties: {
        name: 'Power Line 1',
        type: 'transmission_line',
        voltage: '230kV'
      }
    }
  ]
};

export const loadGeoJsonData = async (): Promise<GeoJsonData | null> => {
  try {
    // In a real application, you would fetch this from an API or file
    // const response = await fetch('/api/infrastructure-data');
    // const data = await response.json();
    // return data;
    
    // For now, return sample data
    return sampleInfrastructureData;
  } catch (error) {
    console.error('Error loading GeoJSON data:', error);
    return null;
  }
};

export const validateGeoJsonData = (data: any): data is GeoJsonData => {
  return (
    data &&
    typeof data === 'object' &&
    data.type === 'FeatureCollection' &&
    Array.isArray(data.features)
  );
};