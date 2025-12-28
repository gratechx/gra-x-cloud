
import React from 'react';
import { Tab } from '../types';
import { Icon } from './Icon';

interface TabButtonProps {
  tab: Tab;
  activeTab: Tab;
  onClick: (tab: Tab) => void;
}

export const TabButton: React.FC<TabButtonProps> = ({ tab, activeTab, onClick }) => {
  const isActive = tab === activeTab;
  return (
    <button
      onClick={() => onClick(tab)}
      className={`flex items-center space-x-3 px-3 py-2.5 w-full text-left text-sm font-medium rounded-lg transition-all duration-200 ease-in-out
        ${isActive
          ? 'bg-gemini-blue/20 text-gemini-blue dark:text-white'
          : 'text-gemini-dark-text hover:bg-gemini-grey dark:text-gemini-light-text/70 dark:hover:bg-white/10'
        }`}
    >
      <Icon name={tab} className="w-5 h-5" />
      <span>{tab}</span>
    </button>
  );
};
