import React from 'react';
import { DownloadIcon, EyeIcon } from './icons';
import { AspectRatio } from '../App';
import type { GeneratedPin } from '../services/geminiService';


interface GeneratedPinsDisplayProps {
  pins: GeneratedPin[];
  aspectRatio: AspectRatio;
  onPreview: (imageUrl: string) => void;
}

const aspectRatioClasses: Record<AspectRatio, string> = {
    '2:3': 'aspect-[2/3]',
    '1:1': 'aspect-square',
    '9:16': 'aspect-[9/16]',
    '4:5': 'aspect-[4/5]',
};

export const GeneratedPinsDisplay: React.FC<GeneratedPinsDisplayProps> = ({ pins, aspectRatio, onPreview }) => {
  const handleDownload = (dataUrl: string, index: number) => {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `pinterest-pin-${index + 1}.png`; // Browser will handle extension if mime type is different
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const containerClass = aspectRatio === '9:16' 
    ? "inline-grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4" 
    : "inline-grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8";

  return (
    <div className={containerClass}>
      {pins.map((pin, index) => (
        <div key={index} className="group relative bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden transform transition-all duration-300 hover:shadow-2xl hover:-translate-y-2">
          <img
            src={pin.imageData}
            alt={`Generated Pin ${index + 1}`}
            className={`w-full h-auto object-cover ${aspectRatioClasses[aspectRatio]}`}
          />
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-300 flex flex-col items-center justify-center p-2 space-y-3">
            <div className="flex items-center space-x-3 opacity-0 group-hover:opacity-100 transform scale-90 group-hover:scale-100 transition-all duration-300">
              <button
                onClick={() => onPreview(pin.imageData)}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-white/90 text-gray-800 text-xs font-semibold rounded-full shadow-md backdrop-blur-sm hover:bg-white"
                aria-label="Preview Pin"
              >
                <EyeIcon className="w-4 h-4" />
                <span>Preview</span>
              </button>
              <button
                onClick={() => handleDownload(pin.imageData, index)}
                className="flex items-center space-x-1.5 px-3 py-1.5 bg-white/90 text-gray-800 text-xs font-semibold rounded-full shadow-md backdrop-blur-sm hover:bg-white"
                aria-label="Download Pin"
              >
                <DownloadIcon className="w-4 h-4" />
                <span>Download</span>
              </button>
            </div>
            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 delay-150">
                <p className="text-white text-xs font-medium bg-black/50 rounded-full px-3 py-1 backdrop-blur-sm">
                Style: <span className="font-bold">{pin.styleName}</span>
                </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};