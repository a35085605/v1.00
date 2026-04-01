// src/ui/Tabs.tsx
import React from 'react';

interface Tab {
  key: string;
  name: string;
  state: 'active' | 'TODO';
}

interface TabsProps {
  tabs: Tab[];
  activeTab: number;
  onTabChange: (index: number) => void;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onTabChange }) => {
  return (
    <div className="flex border-b border-gray-200 bg-white">
      {tabs.map((tab, index) => (
        <button
          key={tab.key}
          onClick={() => onTabChange(index)}
          className={`
            px-6 py-3 text-sm font-medium border-b-2 transition-colors
            ${activeTab === index 
              ? 'border-blue-500 text-blue-600 bg-blue-50' 
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }
            ${tab.state === 'TODO' ? 'opacity-60 cursor-not-allowed' : ''}
          `}
          disabled={tab.state === 'TODO'}
        >
          {tab.name}
          {tab.state === 'TODO' && (
            <span className="ml-2 text-xs text-gray-400">(TODO)</span>
          )}
        </button>
      ))}
    </div>
  );
};