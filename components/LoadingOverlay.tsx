import React, { useState, useEffect } from 'react';
import { SparklesIcon } from './icons';

const messages = [
  "Warming up the design studio...",
  "Mixing the perfect color palette...",
  "Finding the trendiest fonts...",
  "Sketching out creative layouts...",
  "Adding a touch of AI magic...",
  "Brewing a fresh pot of creativity...",
  "Consulting with our AI design guru...",
  "Stretching the digital canvas...",
  "Aligning pixels with cosmic precision...",
  "Generating viral-worthy visuals...",
  "Polishing the pins until they sparkle...",
  "Composing a visual symphony...",
  "Almost there, finalizing the masterpiece!",
];

export const LoadingOverlay: React.FC = () => {
    const [messageIndex, setMessageIndex] = useState(0);

    useEffect(() => {
        const intervalId = setInterval(() => {
            setMessageIndex((prevIndex) => (prevIndex + 1) % messages.length);
        }, 2500);

        return () => clearInterval(intervalId);
    }, []);

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-80 backdrop-blur-sm flex flex-col items-center justify-center z-50 transition-opacity duration-300">
        <div className="flex items-center justify-center space-x-4">
            <SparklesIcon className="w-10 h-10 text-red-400 animate-pulse" />
            <div className="w-10 h-10 border-4 border-red-500 border-dashed rounded-full animate-spin"></div>
            <SparklesIcon className="w-10 h-10 text-red-400 animate-pulse" />
        </div>
        <p className="text-white text-xl font-semibold mt-8 text-center px-4">{messages[messageIndex]}</p>
        <p className="text-gray-400 text-sm mt-2">This may take a minute or two.</p>
    </div>
  );
};
