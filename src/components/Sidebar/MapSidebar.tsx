import React from 'react';
import DropdownSection from './DropdownSection';
import FilterGroup from './FilterGroup';
import type { FilterState, LayerState, POICategories } from '../../types/mapTypes';
import { rasterTileConfigs } from '../../config/rasterTileConfigs';

interface MapSidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  filters: FilterState;
  onFilterChange: (category: keyof FilterState, filters: Partial<FilterState[keyof FilterState]>) => void;
  rasterTileState: LayerState;
  onRasterTileChange: (key: string, visible: boolean) => void;
  overlayOpacity: number;
  onOpacityChange: (opacity: number) => void;
  poiCategories: POICategories;
  onPOICategoryChange: (category: keyof POICategories, checked: boolean) => void;
  searchRadius: number;
  onSearchRadiusChange: (radius: number) => void;
  searchCenter: google.maps.LatLng | null;
  onResetPOI: () => void;
  onResetFilters: () => void;
}

const MapSidebar: React.FC<MapSidebarProps> = ({
  isOpen,
  onToggle,
  filters,
  onFilterChange,
  rasterTileState,
  onRasterTileChange,
  overlayOpacity,
  onOpacityChange,
  poiCategories,
  onPOICategoryChange,
  searchRadius,
  onSearchRadiusChange,
  searchCenter,
  onResetPOI,
  onResetFilters
}) => {
  const regionOptions = [
    { id: 'urban', label: 'Urban', checked: filters.region.urban },
    { id: 'rural', label: 'Rural', checked: filters.region.rural },
    { id: 'boundary', label: 'Micromarket Boundary', checked: filters.region.boundary }
  ];

  const infrastructureOptions = [
    { id: 'metro', label: 'Metro', checked: filters.infrastructure.metro },
    { id: 'suburban', label: 'Suburban Railway', checked: filters.infrastructure.suburban },
    { id: 'sewage', label: 'Sewage Line', checked: filters.infrastructure.sewage },
    { id: 'water', label: 'Water Line', checked: filters.infrastructure.water },
    { id: 'highTension', label: 'High-Tension Wires', checked: filters.infrastructure.highTension },
    { id: 'orr', label: 'Outer Ring Road', checked: filters.infrastructure.orr },
    { id: 'nice', label: 'NICE Ring Road', checked: filters.infrastructure.nice },
    { id: 'peripheral', label: 'Peripheral Ring Road', checked: filters.infrastructure.peripheral },
    { id: 'strrProposed', label: 'Proposed Satellite Town Ring Road', checked: filters.infrastructure.strrProposed },
    { id: 'strr', label: 'Satellite Town Ring Road', checked: filters.infrastructure.strr }
  ];

  const planningAuthorityOptions = [
    { id: 'bbmp', label: 'BBMP', checked: filters.planningAuthority.bbmp },
    { id: 'bda', label: 'BDA', checked: filters.planningAuthority.bda },
    { id: 'anekal', label: 'Anekal Planning Authority', checked: filters.planningAuthority.anekal },
    { id: 'nelamangala', label: 'Nelamangala Planning Authority', checked: filters.planningAuthority.nelamangala },
    { id: 'hoskote', label: 'Hoskote Planning Authority', checked: filters.planningAuthority.hoskote },
    { id: 'biapa', label: 'BIAPA', checked: filters.planningAuthority.biapa }
  ];

  const handleSelectAllRaster = () => {
    rasterTileConfigs.forEach(config => {
      onRasterTileChange(config.key, true);
    });
  };

  const handleDeselectAllRaster = () => {
    rasterTileConfigs.forEach(config => {
      onRasterTileChange(config.key, false);
    });
  };

  return (
    <div className="relative z-10">
      <div className={`w-80 h-screen bg-white shadow-xl overflow-y-auto p-4 transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <DropdownSection title="Region">
          <FilterGroup
            title=""
            options={regionOptions}
            onChange={(id, checked) => onFilterChange('region', { [id]: checked })}
            showSelectAll={true}
            onSelectAll={() => onFilterChange('region', { urban: true, rural: true, boundary: true })}
            onDeselectAll={() => onFilterChange('region', { urban: false, rural: false, boundary: false })}
          />
        </DropdownSection>

        <DropdownSection title="CDP Maps" defaultOpen={false}>
          {rasterTileConfigs.map(({ key, label }) => (
            <label key={key} className="flex items-center mb-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={!!rasterTileState[key]?.visible}
                onChange={(e) => onRasterTileChange(key, e.target.checked)}
                className="mr-2"
              />
              {label}
            </label>
          ))}
          
          <div className="flex gap-2 mt-3">
            <button 
              className="px-3 py-1 text-xs border border-gray-300 bg-white rounded hover:bg-gray-50 transition-colors"
              onClick={handleSelectAllRaster}
            >
              Select All
            </button>
            <button 
              className="px-3 py-1 text-xs border border-gray-300 bg-white rounded hover:bg-gray-50 transition-colors"
              onClick={handleDeselectAllRaster}
            >
              Deselect All
            </button>
          </div>

          <div className="mt-3">
            <label htmlFor="overlay-opacity-slider" className="block mb-1 text-sm text-gray-700">
              Layer Opacity: <span className="font-semibold">{Math.round(overlayOpacity * 100)}%</span>
            </label>
            <input
              id="overlay-opacity-slider"
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={overlayOpacity}
              onChange={(e) => onOpacityChange(Number(e.target.value))}
              className="w-full mt-1"
            />
          </div>
        </DropdownSection>

        <DropdownSection title="Infrastructure" defaultOpen={false}>
          <FilterGroup
            title=""
            options={infrastructureOptions}
            onChange={(id, checked) => onFilterChange('infrastructure', { [id]: checked })}
            showSelectAll={true}
            onSelectAll={() => onFilterChange('infrastructure', {
              metro: true, suburban: true, sewage: true, water: true, highTension: true,
              orr: true, nice: true, peripheral: true, strrProposed: true, strr: true
            })}
            onDeselectAll={() => onFilterChange('infrastructure', {
              metro: false, suburban: false, sewage: false, water: false, highTension: false,
              orr: false, nice: false, peripheral: false, strrProposed: false, strr: false
            })}
          />
        </DropdownSection>

        <DropdownSection title="Planning Authority" defaultOpen={false}>
          <FilterGroup
            title=""
            options={planningAuthorityOptions}
            onChange={(id, checked) => onFilterChange('planningAuthority', { [id]: checked })}
            showSelectAll={true}
            onSelectAll={() => onFilterChange('planningAuthority', {
              bbmp: true, bda: true, anekal: true, nelamangala: true, hoskote: true, biapa: true
            })}
            onDeselectAll={() => onFilterChange('planningAuthority', {
              bbmp: false, bda: false, anekal: false, nelamangala: false, hoskote: false, biapa: false
            })}
          />
        </DropdownSection>

        <button 
          className="w-full p-2 mt-4 bg-red-500 text-white border-none rounded cursor-pointer text-sm hover:bg-red-600 transition-colors"
          onClick={onResetFilters}
        >
          Reset Filters
        </button>

        <DropdownSection title="Nearby Places">
          <div className="mt-3">
            <label htmlFor="radius-slider" className="block mb-1 text-sm text-gray-700">
              Radius (km): <span className="font-semibold">{searchRadius}</span>
            </label>
            <input
              id="radius-slider"
              type="range"
              min="1"
              max="20"
              value={searchRadius}
              onChange={(e) => onSearchRadiusChange(Number(e.target.value))}
              disabled={!searchCenter}
              className="w-full mt-1 disabled:opacity-50"
            />
          </div>

          <div className="mt-3">
            <label className="flex items-center mb-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={poiCategories.techParks}
                onChange={(e) => onPOICategoryChange('techParks', e.target.checked)}
                disabled={!searchCenter}
                className="mr-2 disabled:opacity-50"
              />
              Tech Parks
            </label>
            <label className="flex items-center mb-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={poiCategories.schools}
                onChange={(e) => onPOICategoryChange('schools', e.target.checked)}
                disabled={!searchCenter}
                className="mr-2 disabled:opacity-50"
              />
              Schools
            </label>
            <label className="flex items-center mb-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={poiCategories.hospitals}
                onChange={(e) => onPOICategoryChange('hospitals', e.target.checked)}
                disabled={!searchCenter}
                className="mr-2 disabled:opacity-50"
              />
              Hospitals
            </label>

            <button 
              className="w-full p-2 mt-2 bg-orange-500 text-white border-none rounded cursor-pointer text-sm hover:bg-orange-600 transition-colors"
              onClick={onResetPOI}
            >
              Reset POI
            </button>
          </div>
        </DropdownSection>
      </div>

      <button 
        className="absolute -right-10 top-5 bg-white border border-gray-300 px-2 py-2 rounded-r shadow-md hover:bg-gray-50 transition-colors z-20"
        onClick={onToggle}
      >
        {isOpen ? '← Contents' : 'Contents →'}
      </button>
    </div>
  );
};

export default MapSidebar;