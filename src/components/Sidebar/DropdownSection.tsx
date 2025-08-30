import React, { useState } from 'react';

interface DropdownSectionProps {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

const DropdownSection: React.FC<DropdownSectionProps> = ({ 
  title, 
  defaultOpen = true, 
  children 
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="mb-4 border border-gray-200 rounded-lg">
      <div 
        className="p-3 bg-gray-50 cursor-pointer flex justify-between items-center rounded-t-lg hover:bg-gray-100 transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        <h3 className="m-0 text-sm font-semibold text-gray-700">{title}</h3>
        <span className={`text-xs text-gray-500 transition-transform duration-200 ${
          isOpen ? 'rotate-180' : ''
        }`}>
          ▼
        </span>
      </div>
      {isOpen && (
        <div className="p-3">
          {children}
        </div>
      )}
    </div>
  );
};

export default DropdownSection;