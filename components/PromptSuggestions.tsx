import React from 'react';
import { SparklesIcon, RotateCcwIcon } from './icons';

interface PromptSuggestionsProps {
  isLoading: boolean;
  suggestions: string[];
  onSuggestionClick: (suggestion: string) => void;
  onRegenerate: () => void;
}

const SkeletonSuggestion: React.FC = () => (
    <div className="w-full h-10 bg-gray-200 dark:bg-gray-700 rounded-lg animate-pulse"></div>
);

export const PromptSuggestions: React.FC<PromptSuggestionsProps> = ({ isLoading, suggestions, onSuggestionClick, onRegenerate }) => {
  return (
    <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
      <div className="flex items-center justify-between mb-3">
        <h3 className="flex items-center space-x-2 text-sm font-semibold text-gray-800 dark:text-gray-200">
          <SparklesIcon className="w-5 h-5 text-red-500" />
          <span>AI-Powered Prompt Ideas</span>
        </h3>
        <button
          onClick={onRegenerate}
          disabled={isLoading}
          className="p-1.5 text-gray-500 dark:text-gray-400 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          aria-label="Regenerate suggestions"
        >
          <RotateCcwIcon className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>
      <div className="space-y-2">
        {isLoading && (
          <>
            <SkeletonSuggestion />
            <SkeletonSuggestion />
            <SkeletonSuggestion />
          </>
        )}
        {!isLoading && suggestions.map((suggestion, index) => (
          <button
            key={index}
            onClick={() => onSuggestionClick(suggestion)}
            className="w-full text-left p-3 bg-white dark:bg-gray-800 rounded-lg hover:bg-red-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-600 hover:border-red-400 dark:hover:border-red-500 transition-all duration-200 transform hover:scale-[1.02]"
          >
            <p className="text-sm text-gray-700 dark:text-gray-300">"{suggestion}"</p>
          </button>
        ))}
        {!isLoading && suggestions.length === 0 && (
             <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-2">No suggestions could be generated for this image.</p>
        )}
      </div>
    </div>
  );
};