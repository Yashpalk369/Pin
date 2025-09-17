import React, { useEffect } from 'react';
import { XIcon } from './icons';

interface PinPreviewModalProps {
  imageUrl: string;
  onClose: () => void;
}

export const PinPreviewModal: React.FC<PinPreviewModalProps> = ({ imageUrl, onClose }) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-80 backdrop-blur-md flex items-center justify-center z-50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative max-w-full max-h-full"
        onClick={(e) => e.stopPropagation()} // Prevent click from bubbling to the background
      >
        <img
          src={imageUrl}
          alt="Generated pin fullscreen preview"
          className="block max-h-[90vh] max-w-[90vw] object-contain rounded-lg shadow-2xl"
        />
        <button
          onClick={onClose}
          className="absolute -top-3 -right-3 bg-white dark:bg-gray-800 rounded-full p-2 text-gray-700 dark:text-gray-300 hover:text-red-500 hover:scale-110 transition-transform shadow-lg focus:outline-none focus:ring-2 focus:ring-red-500"
          aria-label="Close preview"
        >
          <XIcon className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};
