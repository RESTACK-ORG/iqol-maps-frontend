import React from 'react';

interface FilterOption {
  id: string;
  label: string;
  checked: boolean;
}

interface FilterGroupProps {
  title: string;
  options: FilterOption[];
  onChange: (id: string, checked: boolean) => void;
  showSelectAll?: boolean;
  onSelectAll?: () => void;
  onDeselectAll?: () => void;
}

const FilterGroup: React.FC<FilterGroupProps> = ({
  title,
  options,
  onChange,
  showSelectAll = false,
  onSelectAll,
  onDeselectAll
}) => {
  return (
    <div className="mb-3">
      {title && <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">{title}</h4>}
      {options.map((option) => (
        <label key={option.id} className="flex items-center mb-2 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={option.checked}
            onChange={(e) => onChange(option.id, e.target.checked)}
            className="mr-2"
          />
          {option.label}
        </label>
      ))}
      {showSelectAll && (
        <div className="flex gap-2 mt-3">
          <button 
            className="px-3 py-1 text-xs border border-gray-300 bg-white rounded hover:bg-gray-50 transition-colors"
            onClick={onSelectAll}
          >
            Select All
          </button>
          <button 
            className="px-3 py-1 text-xs border border-gray-300 bg-white rounded hover:bg-gray-50 transition-colors"
            onClick={onDeselectAll}
          >
            Deselect All
          </button>
        </div>
      )}
    </div>
  );
};

export default FilterGroup;