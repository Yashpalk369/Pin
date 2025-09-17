import React, { useRef, useState } from 'react';
import type { CreationMode, AspectRatio } from '../App';
import { urlToDataUrl } from '../utils/imageHelper';
import { PromptSuggestions } from './PromptSuggestions';
import { VisualStyleSelector } from './VisualStyleSelector';
import {
  ChevronDownIcon,
  ClipboardIcon,
  GlobeIcon,
  HeadingIcon,
  ImageIcon,
  InfoIcon,
  LightbulbIcon,
  LoaderIcon,
  RectangleHorizontalIcon,
  SlashIcon,
  SlidersIcon,
  TypeIcon,
  UploadCloudIcon,
  WandIcon,
  XIcon,
} from './icons';
import { Tooltip } from './Tooltip';

interface ImageInputProps {
  prompt: string;
  setPrompt: (prompt: string) => void;
  pinTitle: string;
  setPinTitle: (title: string) => void;
  websiteUrl: string;
  setWebsiteUrl: (url: string) => void;
  onImageSelected: (dataUrl: string) => void;
  croppedImagePreview: string | null;
  clearCroppedImage: () => void;
  setError: (error: string | null) => void;
  promptSuggestions: string[];
  isSuggesting: boolean;
  suggestionsVisible: boolean;
  creationMode: CreationMode;
  setCreationMode: (mode: CreationMode) => void;
  onEnhancePrompt: () => void;
  isEnhancing: boolean;
  onGetTextSuggestions: () => void;
  onRegenerateSuggestions: () => void;
  designStyle: string;
  setDesignStyle: (style: string) => void;
  negativePrompt: string;
  setNegativePrompt: (prompt: string) => void;
  aspectRatio: AspectRatio;
  setAspectRatio: (ratio: AspectRatio) => void;
}

const AspectRatioSelector: React.FC<{
  selectedRatio: AspectRatio,
  onSelectRatio: (ratio: AspectRatio) => void
}> = ({ selectedRatio, onSelectRatio }) => {
  const ratios: { id: AspectRatio, name: string, label: string }[] = [
    { id: '2:3', name: 'Pinterest Pin', label: '2:3' },
    { id: '1:1', name: 'Square', label: '1:1' },
    { id: '9:16', name: 'Stories', label: '9:16' },
    { id: '4:5', name: 'Portrait', label: '4:5' }
  ];

  return (
    <div>
      <Tooltip text="Choose the final dimensions for your pin. '2:3' is standard for Pinterest, while others are great for stories or square posts.">
        <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 cursor-help">
          <RectangleHorizontalIcon className="w-4 h-4" />
          <span>Aspect Ratio</span>
          <InfoIcon className="w-4 h-4 text-gray-400 dark:text-gray-500" />
        </label>
      </Tooltip>
      <div className="flex bg-gray-100 dark:bg-gray-700/50 rounded-lg p-1 space-x-1">
        {ratios.map(ratio => (
          <button
            key={ratio.id}
            onClick={() => onSelectRatio(ratio.id)}
            className={`flex-1 py-2.5 rounded-md text-sm font-semibold transition-all text-center ${selectedRatio === ratio.id ? 'bg-white dark:bg-gray-800 shadow text-red-600' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
          >
            <span className="font-bold">{ratio.label}</span>
            <span className="hidden sm:inline text-xs ml-1.5 text-gray-500 dark:text-gray-400">{ratio.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};


export const ImageInput: React.FC<ImageInputProps> = ({
  prompt,
  setPrompt,
  pinTitle,
  setPinTitle,
  websiteUrl,
  setWebsiteUrl,
  onImageSelected,
  croppedImagePreview,
  clearCroppedImage,
  setError,
  promptSuggestions,
  isSuggesting,
  suggestionsVisible,
  creationMode,
  setCreationMode,
  onEnhancePrompt,
  isEnhancing,
  onGetTextSuggestions,
  onRegenerateSuggestions,
  designStyle,
  setDesignStyle,
  negativePrompt,
  setNegativePrompt,
  aspectRatio,
  setAspectRatio,
}) => {
  const [advancedVisible, setAdvancedVisible] = useState(false);
  
  // State for image input methods
  const [uploadMethod, setUploadMethod] = useState<'upload' | 'url' | 'paste'>('upload');
  const [imageUrl, setImageUrl] = useState('');
  const [isLoadingUrl, setIsLoadingUrl] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Handlers for image input
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        setError('Image file size exceeds 10MB. Please use a smaller image.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        onImageSelected(event.target?.result as string);
      };
      reader.readAsDataURL(file);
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
        if (file.size > 10 * 1024 * 1024) { // 10MB limit
            setError('Image file size exceeds 10MB. Please use a smaller image.');
            return;
        }
      const reader = new FileReader();
      reader.onload = (event) => {
        onImageSelected(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl) return;
    setIsLoadingUrl(true);
    setError(null);
    try {
        const dataUrl = await urlToDataUrl(imageUrl);
        onImageSelected(dataUrl);
    } catch (err) {
        if (err instanceof Error) {
            setError(err.message);
        } else {
            setError('An unknown error occurred while fetching the image URL.');
        }
    } finally {
        setIsLoadingUrl(false);
    }
  };

  // Handler for the onPaste event
  const handlePasteFromEvent = (e: React.ClipboardEvent<HTMLDivElement>) => {
      e.preventDefault();
      setError(null);
      const items = e.clipboardData.items;
      let foundImage = false;
      for (let i = 0; i < items.length; i++) {
          if (items[i].type.startsWith('image/')) {
              const blob = items[i].getAsFile();
              if (blob) {
                  if (blob.size > 10 * 1024 * 1024) {
                      setError('Pasted image is too large (over 10MB). Tip: Images from the clipboard can be larger than the original file. Please try saving the image and using the \'Upload\' tab.');
                      return;
                  }
                  const reader = new FileReader();
                  reader.onload = (event) => onImageSelected(event.target?.result as string);
                  reader.readAsDataURL(blob);
                  foundImage = true;
                  break;
              }
          }
      }
      if (!foundImage) setError('No image found on clipboard.');
  };

  // Handler for the paste button click
  const handlePasteFromButton = async () => {
      setError(null);
      try {
          const clipboardItems = await navigator.clipboard.read();
          let foundImage = false;
          for (const item of clipboardItems) {
              const imageType = item.types.find(type => type.startsWith('image/'));
              if (imageType) {
                  const blob = await item.getType(imageType);
                  if (blob.size > 10 * 1024 * 1024) {
                      setError('Pasted image is too large (over 10MB). Tip: Images from the clipboard can be larger than the original file. Please try saving the image and using the \'Upload\' tab.');
                      return;
                  }
                  const reader = new FileReader();
                  reader.onload = (event) => onImageSelected(event.target?.result as string);
                  reader.readAsDataURL(blob);
                  foundImage = true;
                  break;
              }
          }
          if (!foundImage) setError('No image found on clipboard.');
      } catch (err) {
          console.error('Clipboard API error:', err);
          setError('Failed to paste image. Please grant clipboard permissions in your browser.');
      }
  };


  return (
    <div className="space-y-6">
       <div className="flex justify-center bg-gray-100 dark:bg-gray-700/50 rounded-lg p-1.5">
          <button
            onClick={() => setCreationMode('text-image')}
            className={`w-1/2 py-2.5 rounded-md text-sm font-semibold flex items-center justify-center space-x-2 transition-all duration-300 ${
              creationMode === 'text-image' ? 'bg-red-600 shadow text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            <ImageIcon className="w-5 h-5" />
            <span>Text + Image</span>
          </button>
          <button
            onClick={() => setCreationMode('text-only')}
            className={`w-1/2 py-2.5 rounded-md text-sm font-semibold flex items-center justify-center space-x-2 transition-all duration-300 ${
              creationMode === 'text-only' ? 'bg-red-600 shadow text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            <TypeIcon className="w-5 h-5" />
            <span>Text Only</span>
          </button>
      </div>

      {creationMode === 'text-image' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Start with an Image
          </label>
          {croppedImagePreview ? (
            <div className="relative group w-48 mx-auto">
              <img
                src={croppedImagePreview}
                alt="Cropped preview"
                className="rounded-lg shadow-md w-full"
              />
              <button
                onClick={clearCroppedImage}
                className="absolute -top-2 -right-2 bg-white dark:bg-gray-800 rounded-full p-1 text-gray-600 dark:text-gray-300 hover:text-red-500 hover:scale-110 transition-transform shadow-md"
                aria-label="Clear image"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex bg-gray-100 dark:bg-gray-700/50 rounded-lg p-1 space-x-1">
                <button
                    onClick={() => setUploadMethod('upload')}
                    className={`flex-1 py-2 rounded-md text-sm font-semibold flex items-center justify-center space-x-2 transition-all ${
                    uploadMethod === 'upload' ? 'bg-white dark:bg-gray-800 shadow text-red-600' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                    aria-pressed={uploadMethod === 'upload'}
                >
                    <UploadCloudIcon className="w-5 h-5" />
                    <span>Upload</span>
                </button>
                <button
                    onClick={() => setUploadMethod('paste')}
                    className={`flex-1 py-2 rounded-md text-sm font-semibold flex items-center justify-center space-x-2 transition-all ${
                    uploadMethod === 'paste' ? 'bg-white dark:bg-gray-800 shadow text-red-600' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                    aria-pressed={uploadMethod === 'paste'}
                >
                    <ClipboardIcon className="w-5 h-5" />
                    <span>Paste</span>
                </button>
                <button
                    onClick={() => setUploadMethod('url')}
                    className={`flex-1 py-2 rounded-md text-sm font-semibold flex items-center justify-center space-x-2 transition-all ${
                    uploadMethod === 'url' ? 'bg-white dark:bg-gray-800 shadow text-red-600' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                    aria-pressed={uploadMethod === 'url'}
                >
                    <GlobeIcon className="w-5 h-5" />
                    <span>From URL</span>
                </button>
              </div>

              {uploadMethod === 'upload' && (
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${
                    isDragging ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : 'border-gray-300 dark:border-gray-600 hover:border-red-400 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                  }`}
                >
                  <UploadCloudIcon className="w-12 h-12 text-gray-400 dark:text-gray-500 mb-3" />
                  <p className="text-gray-700 dark:text-gray-300 font-semibold">
                    Drag &amp; drop or <span className="text-red-500">click to upload</span>
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">PNG, JPG, or WEBP (Max 10MB)</p>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    accept="image/png, image/jpeg, image/webp"
                    className="hidden"
                  />
                </div>
              )}
              
               {uploadMethod === 'paste' && (
                <div
                    onPaste={handlePasteFromEvent}
                    tabIndex={0}
                    className="flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-xl border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                >
                    <ClipboardIcon className="w-12 h-12 text-gray-400 dark:text-gray-500 mb-4" />
                    <button
                        type="button"
                        onClick={handlePasteFromButton}
                        className="mb-2 px-6 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 dark:focus:ring-offset-gray-800"
                    >
                        Paste from Clipboard
                    </button>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Or press <kbd className="px-1.5 py-0.5 border border-gray-300 dark:border-gray-500 rounded-md bg-gray-100 dark:bg-gray-900 font-sans font-semibold">Ctrl</kbd> + <kbd className="px-1.5 py-0.5 border border-gray-300 dark:border-gray-500 rounded-md bg-gray-100 dark:bg-gray-900 font-sans font-semibold">V</kbd>
                    </p>
                </div>
              )}

              {uploadMethod === 'url' && (
                <div className="pt-2">
                  <form onSubmit={handleUrlSubmit}>
                      <label htmlFor="image-url" className="sr-only">Image URL</label>
                      <div className="flex space-x-2">
                          <input 
                              id="image-url"
                              type="url"
                              value={imageUrl}
                              onChange={(e) => setImageUrl(e.target.value)}
                              placeholder="Paste an image URL"
                              className="flex-grow w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
                              required
                          />
                          <button type="submit" disabled={isLoadingUrl} className="px-6 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed">
                              {isLoadingUrl ? 'Loading...' : 'Load'}
                          </button>
                      </div>
                  </form>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
                    Note: Some URLs may not work due to web security (CORS). If an error occurs, use the Upload or Paste tabs.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div>
        <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {creationMode === 'text-image' ? "What should the pin say?" : "What should the pin be about?"}
        </label>
        <div className="relative">
          <textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., 'Easy Weeknight Dinner Recipes', 'DIY Home Decor Ideas', 'Summer Fashion Trends'"
            rows={3}
            className="w-full p-4 pr-28 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
          />
           <Tooltip text="Let AI rewrite your prompt to be more descriptive and detailed, which can lead to better image results." className="absolute top-3 right-3">
               <button 
                    onClick={onEnhancePrompt} 
                    disabled={isEnhancing || !prompt}
                    className="flex items-center space-x-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-semibold rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-label="Enhance prompt with AI"
                >
                  {isEnhancing ? <LoaderIcon className="w-4 h-4 animate-spin" /> : <WandIcon className="w-4 h-4" />}
                  <span>Enhance</span>
               </button>
           </Tooltip>
        </div>
      </div>
      
      {creationMode === 'text-only' && (
          <button
            onClick={onGetTextSuggestions}
            disabled={isSuggesting}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 text-sm font-semibold rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
          >
            <LightbulbIcon className="w-5 h-5" />
            <span>{prompt ? 'Suggest variations based on my idea' : 'Suggest ideas for me'}</span>
          </button>
      )}

      {suggestionsVisible && (
        <PromptSuggestions
          isLoading={isSuggesting}
          suggestions={promptSuggestions}
          onSuggestionClick={(suggestion) => setPrompt(suggestion)}
          onRegenerate={onRegenerateSuggestions}
        />
      )}

      <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
        <Tooltip text="Click to reveal more settings like Pin Title, Website URL, Negative Prompts, and Design Style." className="w-full">
            <button
              onClick={() => setAdvancedVisible(!advancedVisible)}
              className="flex items-center w-full text-left text-sm font-semibold text-gray-600 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
            >
              <SlidersIcon className="w-5 h-5 mr-3 text-gray-500 dark:text-gray-400" />
              <span>Advanced Options</span>
              <ChevronDownIcon className={`w-5 h-5 ml-auto transition-transform duration-300 ${advancedVisible ? 'rotate-180' : ''}`} />
            </button>
        </Tooltip>

        {advancedVisible && (
          <div className="mt-6 space-y-6">
            <div>
              <Tooltip text="Add a title that will be embedded directly onto the pin image.">
                <label htmlFor="pin-title" className="flex items-center space-x-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 cursor-help">
                  <HeadingIcon className="w-4 h-4" />
                  <span>Pin Title (optional)</span>
                  <InfoIcon className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                </label>
              </Tooltip>
              <input
                id="pin-title"
                type="text"
                value={pinTitle}
                onChange={(e) => setPinTitle(e.target.value)}
                placeholder="e.g., 'My Awesome Recipe'"
                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
              />
            </div>

            <div>
              <Tooltip text="Add your website or blog URL, which will be embedded onto the pin image, usually at the bottom.">
                <label htmlFor="website-url" className="flex items-center space-x-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 cursor-help">
                  <GlobeIcon className="w-4 h-4" />
                  <span>Website URL (optional)</span>
                   <InfoIcon className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                </label>
              </Tooltip>
              <input
                id="website-url"
                type="text"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="e.g., 'yourwebsite.com'"
                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
              />
            </div>
            
            <div>
              <Tooltip text="Describe elements or concepts to exclude from the generated images. For example: 'blurry, ugly, bad text, extra fingers, watermark'.">
                <label htmlFor="negative-prompt" className="flex items-center space-x-2 text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 cursor-help">
                  <SlashIcon className="w-4 h-4" />
                  <span>Negative Prompt (optional)</span>
                   <InfoIcon className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                </label>
              </Tooltip>
              <input
                id="negative-prompt"
                type="text"
                value={negativePrompt}
                onChange={(e) => setNegativePrompt(e.target.value)}
                placeholder="e.g., 'blurry, ugly, bad text, extra fingers'"
                className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
              />
            </div>

            <AspectRatioSelector selectedRatio={aspectRatio} onSelectRatio={setAspectRatio} />

            <VisualStyleSelector selectedStyle={designStyle} setSelectedStyle={setDesignStyle} />
          </div>
        )}
      </div>
    </div>
  );
};