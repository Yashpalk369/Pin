import React, { useState, useEffect } from 'react';
import { designStyleCategories, DesignStyle } from '../services/geminiService';
import { CheckCircleIcon, SparklesIcon, InfoIcon, ChevronDownIcon } from './icons';
import { Tooltip } from './Tooltip';

interface VisualStyleSelectorProps {
  selectedStyle: string;
  setSelectedStyle: (style: string) => void;
}

const StyleButton: React.FC<{ style: DesignStyle, isSelected: boolean, onClick: () => void }> = ({ style, isSelected, onClick }) => (
  <Tooltip text={style.description} className="w-full h-full">
    <button
      type="button"
      onClick={onClick}
      className={`w-full h-full relative p-2 rounded-lg border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-900 focus:ring-red-500 ${isSelected ? 'border-red-500 shadow-lg scale-105' : 'border-gray-300 dark:border-gray-600 hover:border-red-400 dark:hover:border-red-500 hover:scale-105'}`}
      aria-label={`Select ${style.name} style`}
      aria-pressed={isSelected}
    >
      {isSelected && (
        <div className="absolute -top-2 -right-2 w-6 h-6 z-10">
            <CheckCircleIcon className="w-full h-full text-red-500 bg-white dark:bg-gray-800 rounded-full" />
        </div>
      )}
      <div className={`h-16 w-full rounded-md text-sm font-bold overflow-hidden ${style.preview.bg} ${style.preview.textColor} ${style.preview.font} ${style.preview.extraClasses ?? ''}`}>
        <span className="p-1">{style.preview.content}</span>
      </div>
      <p className="text-xs text-center mt-2 font-medium text-gray-600 dark:text-gray-400 truncate">{style.name}</p>
    </button>
  </Tooltip>
);

export const VisualStyleSelector: React.FC<VisualStyleSelectorProps> = ({ selectedStyle, setSelectedStyle }) => {
  const [openCategories, setOpenCategories] = useState<string[]>(['Modern & Versatile']);
  const [overflowingCategories, setOverflowingCategories] = useState<string[]>(['Modern & Versatile']);

  const toggleCategory = (categoryName: string) => {
    const isCurrentlyOpen = openCategories.includes(categoryName);
    
    if (isCurrentlyOpen) {
      // Closing: remove from both immediately for overflow:hidden to apply correctly.
      setOpenCategories(prev => prev.filter(name => name !== categoryName));
      setOverflowingCategories(prev => prev.filter(name => name !== categoryName));
    } else {
      // Opening: Add to openCategories to start the animation.
      // The useEffect will handle enabling overflow after the animation completes.
      setOpenCategories(prev => [...prev, categoryName]);
    }
  };

  useEffect(() => {
    // Find categories that have been opened but haven't had overflow enabled yet.
    const categoriesToEnableOverflow = openCategories.filter(name => !overflowingCategories.includes(name));

    if (categoriesToEnableOverflow.length > 0) {
      const timer = setTimeout(() => {
        setOverflowingCategories(prev => [...prev, ...categoriesToEnableOverflow]);
      }, 500); // This duration must match the transition duration in the className

      return () => clearTimeout(timer);
    }
  }, [openCategories, overflowingCategories]);

  return (
    <div>
      <Tooltip text="Choose a specific visual aesthetic for your pin, or select 'Let AI Decide' for a creative surprise. The style influences colors, fonts, and overall mood.">
        <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 cursor-help">
          <span>Design Style</span>
          <InfoIcon className="w-4 h-4 text-gray-400 dark:text-gray-500" />
        </label>
      </Tooltip>
      <div className="space-y-4">
         {/* Automatic Option always visible */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
            <Tooltip text="Let our AI choose the best design style for your prompt. This is great for creative surprises and unique results!" className="w-full h-full">
                <button
                    type="button"
                    onClick={() => setSelectedStyle('automatic')}
                    className={`w-full h-full group relative p-2 rounded-lg border-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-gray-900 focus:ring-red-500 ${selectedStyle === 'automatic' ? 'border-red-500 shadow-lg scale-105' : 'border-gray-300 dark:border-gray-600 hover:border-red-400 dark:hover:border-red-500 hover:scale-105'}`}
                    aria-pressed={selectedStyle === 'automatic'}
                >
                    {selectedStyle === 'automatic' && (
                        <div className="absolute -top-2 -right-2 w-6 h-6 z-10">
                            <CheckCircleIcon className="w-full h-full text-red-500 bg-white dark:bg-gray-800 rounded-full" />
                        </div>
                    )}
                    <div className="h-16 w-full flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-md bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-red-50 to-gray-200 dark:from-red-900/30 dark:to-gray-700 overflow-hidden">
                        <SparklesIcon className="w-8 h-8 text-red-400 transition-transform group-hover:scale-125" />
                    </div>
                    <p className="text-xs text-center mt-2 font-medium text-gray-600 dark:text-gray-400 truncate">Let AI Decide</p>
                </button>
            </Tooltip>
        </div>

        {/* Collapsible Style Categories */}
        <div className="space-y-2">
            {designStyleCategories.map((category) => {
                const isOpen = openCategories.includes(category.name);
                const canOverflow = overflowingCategories.includes(category.name);
                return (
                    <div key={category.name} className="border-t border-gray-200 dark:border-gray-700 first:border-t-0">
                        <button
                            type="button"
                            onClick={() => toggleCategory(category.name)}
                            className="w-full flex justify-between items-center py-3 text-left text-sm font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-lg px-2"
                            aria-expanded={isOpen}
                            aria-controls={`category-${category.name}`}
                        >
                            <span>{category.name}</span>
                            <ChevronDownIcon className={`w-5 h-5 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                        </button>
                        <div
                            id={`category-${category.name}`}
                            className={`grid ${isOpen && canOverflow ? 'overflow-visible' : 'overflow-hidden'} transition-all duration-500 ease-in-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
                        >
                            <div className="min-h-0">
                                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4 pt-2 pb-4">
                                {category.styles.map((style: DesignStyle) => (
                                    <StyleButton
                                    key={style.id}
                                    style={style}
                                    isSelected={selectedStyle === style.id}
                                    onClick={() => setSelectedStyle(style.id)}
                                    />
                                ))}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
      </div>
    </div>
  );
};