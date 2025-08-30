import React from 'react';

interface MeasuringToolProps {
  isActive: boolean;
  onToggle: () => void;
}

const MeasuringTool: React.FC<MeasuringToolProps> = ({ isActive, onToggle }) => {
  return (
    <button
      className={`p-3 border rounded-lg cursor-pointer shadow-md flex items-center gap-2 text-sm transition-all ${
        isActive 
          ? 'bg-red-50 border-red-200 text-red-600 hover:bg-red-100' 
          : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
      }`}
      onClick={onToggle}
      title={isActive ? "Cancel Measuring" : "Measure Distance"}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M3 3v18h18V3H3zm16 16H5V5h14v14zM7 7h10v2H7V7zm0 4h7v2H7v-2zm0 4h10v2H7v-2z"/>
      </svg>
      {isActive ? 'Cancel' : 'Measure'}
    </button>
  );
};

export default MeasuringTool;