import React, { useState, useRef, useEffect } from 'react';
import type { BrandKit } from '../types';
import { HeartHandshakeIcon, XIcon, InfoIcon, RotateCcwIcon, UploadCloudIcon } from './icons';
import { Tooltip } from './Tooltip';

interface BrandKitManagerProps {
  brandKit: BrandKit;
  onSave: (newBrandKit: BrandKit) => void;
}

// A more visually appealing color input component
const ColorInput: React.FC<{ label: string; color: string; onChange: (color: string) => void }> = ({ label, color, onChange }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{label}</label>
    <div className="relative flex items-center h-12 w-full border border-gray-300 dark:border-gray-600 rounded-lg group transition-all hover:border-red-400 dark:hover:border-red-500 focus-within:ring-2 focus-within:ring-red-500">
      <div 
        className="absolute left-0 top-0 h-full w-12 z-0 rounded-l-md" 
        style={{ backgroundColor: color }} 
      />
      <input
        type="color"
        value={color}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 w-full h-full cursor-pointer opacity-0 z-20"
        aria-label={`${label} color picker`}
      />
      <span className="relative z-10 pl-16 pr-4 font-mono text-sm text-gray-800 dark:text-gray-200">{color.toUpperCase()}</span>
    </div>
  </div>
);


export const BrandKitManager: React.FC<BrandKitManagerProps> = ({ brandKit, onSave }) => {
  const [localBrandKit, setLocalBrandKit] = useState<BrandKit>(brandKit);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);


  useEffect(() => {
    setLocalBrandKit(brandKit);
  }, [brandKit]);

  const handleEnabledChange = (enabled: boolean) => {
    const newKit = { ...localBrandKit, enabled };
    setLocalBrandKit(newKit);
    onSave(newKit); // Save immediately on toggle
  };

  const handleColorChange = (key: 'primary' | 'secondary' | 'accent', color: string) => {
    const newKit = { ...localBrandKit, colors: { ...localBrandKit.colors, [key]: color } };
    setLocalBrandKit(newKit);
    onSave(newKit); // Save immediately on color change
  };
  
  const processAndSaveLogo = (file: File) => {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit for logo
        alert('Logo file size should not exceed 2MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const newKit = { ...localBrandKit, logo: event.target?.result as string };
        setLocalBrandKit(newKit);
        onSave(newKit);
      };
      reader.readAsDataURL(file);
  }

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processAndSaveLogo(file);
    }
  };
  
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
       processAndSaveLogo(file);
    }
  };


  const handleClearLogo = () => {
    const newKit = { ...localBrandKit, logo: null };
    setLocalBrandKit(newKit);
    onSave(newKit);
  };
  
  const handleReset = () => {
    const defaultKit = { enabled: false, logo: null, colors: { primary: '#000000', secondary: '#FFFFFF', accent: '#FF0000' } };
    setLocalBrandKit(defaultKit);
    onSave(defaultKit);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <Tooltip text="Save your brand's logo and colors to automatically apply them to your pin designs for consistent branding.">
          <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 dark:text-gray-300 cursor-help">
            <HeartHandshakeIcon className="w-5 h-5 text-gray-500" />
            <span className="font-semibold">Brand Kit</span>
            <InfoIcon className="w-4 h-4 text-gray-400 dark:text-gray-500" />
          </label>
        </Tooltip>
        <div className="flex items-center space-x-3">
             <Tooltip text="Reset Brand Kit to default settings.">
                <button
                  onClick={handleReset}
                  className="p-1.5 text-gray-400 hover:text-red-500 dark:text-gray-500 dark:hover:text-red-400 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                  aria-label="Reset Brand Kit"
                >
                  <RotateCcwIcon className="w-4 h-4" />
                </button>
            </Tooltip>
            <Tooltip text={localBrandKit.enabled ? "Disable Brand Kit" : "Enable Brand Kit"}>
                <button
                    onClick={() => handleEnabledChange(!localBrandKit.enabled)}
                    className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900 ${
                    localBrandKit.enabled ? 'bg-red-600' : 'bg-gray-200 dark:bg-gray-600'
                    }`}
                    role="switch"
                    aria-checked={localBrandKit.enabled}
                >
                    <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                        localBrandKit.enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                    />
                </button>
            </Tooltip>
        </div>
      </div>

      <div className="p-6 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
        {!localBrandKit.enabled && (
            <div className="text-center">
                <div className="flex justify-center items-center mx-auto w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-700">
                    <HeartHandshakeIcon className="w-6 h-6 text-gray-500 dark:text-gray-400" />
                </div>
                <h4 className="mt-4 text-md font-semibold text-gray-800 dark:text-gray-200">Activate Your Brand Kit</h4>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Enable to automatically apply your logo and colors for consistent branding.</p>
            </div>
        )}

        {localBrandKit.enabled && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-6">
                {/* Logo Section */}
                <div className="md:col-span-1 space-y-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Brand Logo <span className="text-gray-400 font-normal">(optional)</span></label>
                    {localBrandKit.logo ? (
                        <div className="relative group w-full pt-[100%] bg-gray-100 dark:bg-gray-700 rounded-lg">
                            <img src={localBrandKit.logo} alt="Brand logo preview" className="absolute inset-0 w-full h-full object-contain p-2" />
                            <button
                                onClick={handleClearLogo}
                                className="absolute -top-2 -right-2 bg-white dark:bg-gray-800 rounded-full p-1 text-gray-600 dark:text-gray-300 hover:text-red-500 hover:scale-110 transition-transform shadow-md opacity-0 group-hover:opacity-100"
                                aria-label="Clear logo"
                            >
                                <XIcon className="w-5 h-5" />
                            </button>
                        </div>
                    ) : (
                         <div
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                          onClick={() => fileInputRef.current?.click()}
                          className={`flex flex-col items-center justify-center w-full pt-[100%] relative border-2 border-dashed rounded-xl cursor-pointer transition-colors ${
                            isDragging ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : 'border-gray-300 dark:border-gray-600 hover:border-red-400 hover:bg-gray-100 dark:hover:bg-gray-700/50'
                          }`}
                        >
                          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                             <UploadCloudIcon className="w-10 h-10 text-gray-400 dark:text-gray-500 mb-2" />
                             <p className="text-sm text-gray-600 dark:text-gray-300 font-semibold">
                                Click or drag file
                             </p>
                             <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">PNG or JPG (Max 2MB)</p>
                          </div>
                          <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleLogoUpload}
                            accept="image/png, image/jpeg, image/webp"
                            className="hidden"
                          />
                        </div>
                    )}
                </div>

                {/* Colors Section */}
                <div className="md:col-span-2 space-y-4">
                    <ColorInput label="Primary" color={localBrandKit.colors.primary} onChange={(c) => handleColorChange('primary', c)} />
                    <ColorInput label="Secondary" color={localBrandKit.colors.secondary} onChange={(c) => handleColorChange('secondary', c)} />
                    <ColorInput label="Accent" color={localBrandKit.colors.accent} onChange={(c) => handleColorChange('accent', c)} />
                </div>
            </div>
        )}
      </div>
    </div>
  );
};