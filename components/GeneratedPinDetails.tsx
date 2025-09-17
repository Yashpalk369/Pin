import React, { useState } from 'react';
import { SparklesIcon, ClipboardIcon, CheckIcon } from './icons';
import type { PinDetails } from '../App';

interface GeneratedPinDetailsProps {
    details: PinDetails | null;
    isLoading: boolean;
}

const DetailSkeleton: React.FC = () => (
    <div className="space-y-3 animate-pulse">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
    </div>
)

const CopyButton: React.FC<{ textToCopy: string }> = ({ textToCopy }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(textToCopy);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <button
            onClick={handleCopy}
            className="absolute top-1/2 -translate-y-1/2 right-3 p-2 text-gray-400 hover:text-red-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-all"
            aria-label="Copy to clipboard"
        >
            {copied ? <CheckIcon className="w-5 h-5 text-green-500" /> : <ClipboardIcon className="w-5 h-5" />}
        </button>
    );
};

export const GeneratedPinDetails: React.FC<GeneratedPinDetailsProps> = ({ details, isLoading }) => {
    if (isLoading) {
        return (
            <div className="p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg">
                <h3 className="flex items-center space-x-2 text-lg font-bold text-gray-900 dark:text-white mb-4">
                    <SparklesIcon className="w-6 h-6 text-red-500" />
                    <span>Generating Pin Titles & Description...</span>
                </h3>
                <div className="space-y-6">
                    <DetailSkeleton />
                    <DetailSkeleton />
                </div>
            </div>
        );
    }
    
    if (!details) {
        return null;
    }

    return (
        <div className="p-6 sm:p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-lg">
            <h3 className="flex items-center space-x-3 text-xl font-bold text-gray-900 dark:text-white mb-6">
                <SparklesIcon className="w-6 h-6 text-red-500" />
                <span>AI-Generated Text</span>
            </h3>

            <div className="space-y-6">
                <div>
                    <h4 className="text-md font-semibold text-gray-700 dark:text-gray-300 mb-3">Suggested Titles</h4>
                    <div className="space-y-2">
                        {details.titles.map((title, index) => (
                            <div key={index} className="relative">
                                <p className="block w-full text-sm p-3 pr-12 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-800 dark:text-gray-200">
                                    {title}
                                </p>
                                <CopyButton textToCopy={title} />
                            </div>
                        ))}
                    </div>
                </div>
                <div>
                     <h4 className="text-md font-semibold text-gray-700 dark:text-gray-300 mb-3">Suggested Description</h4>
                     <div className="relative">
                        <p className="block w-full text-sm p-3 pr-12 bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
                            {details.description}
                        </p>
                         <CopyButton textToCopy={details.description} />
                    </div>
                </div>
            </div>
        </div>
    );
}