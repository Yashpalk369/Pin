import React, { useState, useEffect } from 'react';
import { KeyIcon, CheckCircleIcon, EditIcon, InfoIcon, XIcon } from './icons';

interface ApiKeyInputProps {
  initialApiKey: string;
  onSave: (apiKey: string) => void;
  onClear: () => void;
}

export const ApiKeyInput: React.FC<ApiKeyInputProps> = ({ initialApiKey, onSave, onClear }) => {
  const [apiKey, setApiKey] = useState(initialApiKey);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    setApiKey(initialApiKey);
    if (!initialApiKey) {
        setIsEditing(true);
    } else {
        setIsEditing(false);
    }
  }, [initialApiKey]);

  const handleSave = () => {
    if (apiKey.trim()) {
      onSave(apiKey.trim());
      setIsEditing(false);
    }
  };
  
  const handleEdit = () => {
      setIsEditing(true);
  }

  const handleCancel = () => {
      setApiKey(initialApiKey);
      if(initialApiKey){
          setIsEditing(false);
      }
  }

  const handleClear = () => {
      onClear();
  }

  return (
    <div className="bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-2xl shadow-lg">
       {!isEditing && initialApiKey ? (
        <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
                <CheckCircleIcon className="w-8 h-8 text-green-500" />
                <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                        Your Gemini API Key
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 font-mono bg-gray-100 dark:bg-gray-700/50 px-2 py-1 rounded-md">
                        ******************{initialApiKey.slice(-4)}
                    </p>
                </div>
            </div>
            <div className="flex items-center space-x-2">
                <button onClick={handleEdit} className="text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 flex items-center space-x-1">
                    <EditIcon className="w-4 h-4" />
                    <span>Edit</span>
                </button>
                 <button onClick={handleClear} className="text-sm font-semibold text-red-600 hover:text-red-700 dark:text-red-500 dark:hover:text-red-400 flex items-center space-x-1">
                    <XIcon className="w-4 h-4" />
                    <span>Clear</span>
                </button>
            </div>
        </div>
      ) : (
        <div className="flex items-start space-x-4">
            <div className="flex-shrink-0">
                <KeyIcon className="w-8 h-8 text-gray-400 dark:text-gray-500" />
            </div>
            <div className="flex-grow">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Your Gemini API Key
              </h2>
               <div className="mt-3">
                  <div className="flex space-x-2">
                    <input
                      type="password"
                      value={apiKey}
                      onChange={(e) => setApiKey(e.target.value)}
                      placeholder="Enter your API Key"
                      className="flex-grow w-full px-4 py-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
                      aria-label="Gemini API Key"
                    />
                    <button
                      onClick={handleSave}
                      className="px-6 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 dark:focus:ring-offset-gray-800 disabled:bg-gray-400"
                      disabled={!apiKey.trim()}
                    >
                      Save
                    </button>
                    {initialApiKey && (
                         <button
                            onClick={handleCancel}
                            className="px-4 py-2 bg-gray-200 text-gray-800 dark:bg-gray-600 dark:text-gray-200 font-semibold rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
                        >
                            Cancel
                        </button>
                    )}
                  </div>
                  <div className="flex items-center space-x-2 mt-3 text-xs text-gray-500 dark:text-gray-400">
                    <InfoIcon className="w-4 h-4" />
                    <span>
                      Your key is saved only in your browser. Get your key from{' '}
                      <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-red-500 hover:underline">
                        Google AI Studio
                      </a>.
                    </span>
                  </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};