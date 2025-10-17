import React, { useState, useEffect, useRef } from 'react';
import { ImageInput } from './components/ImageInput';
import { ImageCropModal } from './components/ImageCropModal';
import { GeneratedPinsDisplay } from './components/GeneratedPinsDisplay';
import { LoadingOverlay } from './components/LoadingOverlay';
import { ApiKeyInput } from './components/ApiKeyInput';
import { generatePins, generatePromptSuggestions, enhancePrompt, generateTextOnlySuggestions, generatePinDetails, designStyles, type GeneratedPin } from './services/geminiService';
import { SparklesIcon, XCircleIcon, RotateCcwIcon, TimerIcon } from './components/icons';
import { GeneratedPinDetails } from './components/GeneratedPinDetails';
import { checkRateLimit, recordApiCall } from './services/rateLimiter';
import { PinPreviewModal } from './components/PinPreviewModal';
import { PinterestDownloader } from './components/PinterestDownloader';

export type CreationMode = 'text-image' | 'text-only';
export type PinDetails = { titles: string[], description: string };
export type AspectRatio = '2:3' | '1:1' | '9:16' | '4:5';

const App: React.FC = () => {
  const [apiKey, setApiKey] = useState<string>('');
  const [prompt, setPrompt] = useState<string>('');
  const [pinTitle, setPinTitle] = useState<string>('');
  const [websiteUrl, setWebsiteUrl] = useState<string>('');
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [generatedPins, setGeneratedPins] = useState<GeneratedPin[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [promptSuggestions, setPromptSuggestions] = useState<string[]>([]);
  const [isSuggesting, setIsSuggesting] = useState<boolean>(false);
  const [suggestionsVisible, setSuggestionsVisible] = useState<boolean>(false);
  const [isEnhancing, setIsEnhancing] = useState<boolean>(false);
  const [creationMode, setCreationMode] = useState<CreationMode>('text-image');
  
  // New Features State
  const [designStyle, setDesignStyle] = useState<string>('automatic');
  const [negativePrompt, setNegativePrompt] = useState<string>('');
  const [pinCount, setPinCount] = useState<number>(2);
  const [pinDetails, setPinDetails] = useState<PinDetails | null>(null);
  const [isGeneratingDetails, setIsGeneratingDetails] = useState<boolean>(false);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('2:3');
  const [rateLimitInfo, setRateLimitInfo] = useState<{ limited: boolean; timeToWait: number }>({ limited: false, timeToWait: 0 });
  const [previewingPinUrl, setPreviewingPinUrl] = useState<string | null>(null);


  const resultsRef = useRef<HTMLDivElement>(null);
  const prevPinsLength = useRef(0);


  useEffect(() => {
    const storedApiKey = localStorage.getItem('gemini_api_key');
    if (storedApiKey) {
      setApiKey(storedApiKey);
    }
  }, []);
  
  // Countdown timer for rate limiting
  useEffect(() => {
    if (rateLimitInfo.limited && rateLimitInfo.timeToWait > 0) {
      const timer = setInterval(() => {
        setRateLimitInfo(prev => {
          const newTimeToWait = prev.timeToWait - 1;
          if (newTimeToWait <= 0) {
            return { limited: false, timeToWait: 0 };
          }
          return { ...prev, timeToWait: newTimeToWait };
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [rateLimitInfo]);

  // Auto-scroll to results
  useEffect(() => {
    // Scroll to results only when pins are *first* generated (i.e., from 0 to >0)
    if (generatedPins.length > 0 && prevPinsLength.current === 0) {
      setTimeout(() => { // Using a small timeout to ensure the DOM is fully painted
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
    // Update the ref for the next render
    prevPinsLength.current = generatedPins.length;
  }, [generatedPins]);


  const handleApiKeySave = (key: string) => {
    setApiKey(key);
    localStorage.setItem('gemini_api_key', key);
  };
  
  const handleApiKeyClear = () => {
    setApiKey('');
    localStorage.removeItem('gemini_api_key');
  }

  const handleImageSelected = (dataUrl: string) => {
    setImageToCrop(dataUrl);
    setError(null);
  };
  
  const handleModeChange = (mode: CreationMode) => {
    if (mode !== creationMode) {
      setSuggestionsVisible(false);
      setPromptSuggestions([]);
    }
    setCreationMode(mode);
    setRateLimitInfo({ limited: false, timeToWait: 0 }); // Reset rate limit display on mode change
  };

  const handleCropComplete = async (base64: string) => {
    setCroppedImage(base64);
    setImageToCrop(null);
    setPromptSuggestions([]); 
    setSuggestionsVisible(true);

    if (apiKey) {
      setIsSuggesting(true);
      try {
        const suggestions = await generatePromptSuggestions(apiKey, base64);
        setPromptSuggestions(suggestions);
      } catch (e) {
        console.error("Failed to get prompt suggestions from image:", e);
      } finally {
        setIsSuggesting(false);
      }
    }
  };
  
  const handleGetTextSuggestions = async () => {
     if (!apiKey) {
      setError("Please save your Gemini API key to get suggestions.");
      return;
    }
    setPromptSuggestions([]);
    setSuggestionsVisible(true);
    setIsSuggesting(true);
    try {
      const suggestions = await generateTextOnlySuggestions(apiKey, prompt);
      setPromptSuggestions(suggestions);
    } catch (e) {
      console.error("Failed to get text-only prompt suggestions:", e);
      setError("Could not fetch suggestions. Please try again.");
    } finally {
      setIsSuggesting(false);
    }
  }

  const handleRegenerateSuggestions = async () => {
    if (!apiKey) {
      setError("Please save your Gemini API key to get suggestions.");
      return;
    }
    setPromptSuggestions([]);
    setIsSuggesting(true);
    setError(null);

    try {
      let suggestions: string[];
      if (creationMode === 'text-image' && croppedImage) {
        suggestions = await generatePromptSuggestions(apiKey, croppedImage);
      } else if (creationMode === 'text-only') {
        suggestions = await generateTextOnlySuggestions(apiKey, prompt);
      } else {
        setIsSuggesting(false);
        return;
      }
      setPromptSuggestions(suggestions);
    } catch (e) {
      console.error("Failed to regenerate prompt suggestions:", e);
      setError("Could not fetch new suggestions. Please try again.");
    } finally {
      setIsSuggesting(false);
    }
  };

  const handleEnhancePrompt = async () => {
    if (!apiKey) {
      setError("Please save your Gemini API key to enhance prompts.");
      return;
    }
     if (!prompt) {
      setError("Please enter a prompt to enhance.");
      return;
    }
    setError(null);
    setIsEnhancing(true);
    try {
      const enhanced = await enhancePrompt(apiKey, prompt);
      setPrompt(enhanced);
    } catch(e) {
       console.error("Failed to enhance prompt:", e);
       setError("Could not enhance the prompt. Please try again.");
    } finally {
        setIsEnhancing(false);
    }
  };

  const handleCropCancel = () => {
    setImageToCrop(null);
  };

  const clearCroppedImage = () => {
    setCroppedImage(null);
    setPromptSuggestions([]);
    setPrompt('');
    setSuggestionsVisible(false);
  };

  const handleStartOver = () => {
    setGeneratedPins([]);
    setCroppedImage(null);
    setPromptSuggestions([]);
    setPrompt('');
    setPinTitle('');
    setWebsiteUrl('');
    setError(null);
    setPinDetails(null);
    setNegativePrompt('');
    setDesignStyle('automatic');
    setPinCount(2);
    setSuggestionsVisible(false);
    setAspectRatio('2:3');
    setRateLimitInfo({ limited: false, timeToWait: 0 });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerateClick = async (append = false) => {
    if (!apiKey) {
        setError("Please save your Gemini API key before generating pins.");
        return;
    }
    if (!prompt) {
      setError("Please provide a design prompt.");
      return;
    }
    if (creationMode === 'text-image' && !croppedImage) {
        setError("Please provide an image for Text + Image mode.");
        return;
    }

    // Check rate limit before proceeding
    const limitCheck = checkRateLimit(creationMode, pinCount);
    if (limitCheck.limited) {
        setRateLimitInfo(limitCheck);
        setError(`You've reached the generation limit. Please wait a moment.`);
        return;
    }

    setError(null);
    setIsLoading(true);
    setPromptSuggestions([]);
    setSuggestionsVisible(false);
    if (!append) {
      setGeneratedPins([]);
      setPinDetails(null);
    }

    let newPins: GeneratedPin[] = [];
    try {
      recordApiCall(creationMode, pinCount); // Record the call only on attempt
      const pins = await generatePins(apiKey, prompt, creationMode === 'text-image' ? croppedImage! : undefined, pinTitle, websiteUrl, pinCount, designStyle, negativePrompt, aspectRatio);
      newPins = append ? [...generatedPins, ...pins] : pins;
      setGeneratedPins(newPins);
    } catch (e) {
       if (e instanceof Error) {
            if (e.message.includes('GEMINI_QUOTA_EXCEEDED')) {
                 setError("Quota Exceeded: You've reached the free daily limit for the Gemini API. To continue, please enable billing on your Google Cloud project or try again tomorrow.");
            } else if (e.message.includes('Failed to fetch')) {
                 setError("Network error: Failed to connect. Please check your internet connection, disable any ad-blockers/VPNs, and try again. The service will retry automatically once.");
            } else {
                 setError(e.message);
            }
        } else {
            setError("An unknown error occurred.");
        }
    } finally {
      setIsLoading(false);
    }
      
    // After pins are generated and main loader is gone, fetch the titles/descriptions
    if (newPins.length > 0) {
      setIsGeneratingDetails(true);
      try {
        const details = await generatePinDetails(apiKey, prompt);
        setPinDetails(details);
      } catch (e) {
        console.error("Could not generate pin details:", e);
        // Don't show an error to the user, this is a non-critical enhancement
      } finally {
        setIsGeneratingDetails(false);
      }
    }
  };

  const pinCountOptions: number[] = [1, 2, 3, 4, 5];

  // Dynamic UI Theming
  const defaultStyle = { preview: { bg: 'bg-red-600', textColor: 'text-white', hoverBg: 'hover:bg-red-700', ringColor: 'focus:ring-red-300 dark:focus:ring-red-800' } };
  const activeStyle = designStyles.find(s => s.id === designStyle)?.preview || defaultStyle.preview;
  const generateButtonClasses = `${activeStyle.bg} ${activeStyle.textColor} ${activeStyle.hoverBg} ${activeStyle.ringColor}`;

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen font-sans text-gray-800 dark:text-gray-200">
      {isLoading && <LoadingOverlay />}
      {imageToCrop && (
        <ImageCropModal
          src={imageToCrop}
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
          aspectRatio={aspectRatio}
        />
      )}
      {previewingPinUrl && (
        <PinPreviewModal 
            imageUrl={previewingPinUrl}
            onClose={() => setPreviewingPinUrl(null)}
        />
      )}
      <main className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
        <header className="text-center my-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-white">
            AI Pinterest Pin Generator
          </h1>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
            Turn your images or ideas into stunning, share-worthy Pinterest pins in seconds.
          </p>
        </header>

        <div className="space-y-8">
          <PinterestDownloader />
            <ApiKeyInput 
                initialApiKey={apiKey}
                onSave={handleApiKeySave}
                onClear={handleApiKeyClear}
            />
           
          <div className="bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-2xl shadow-lg">
             <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Create Your Pin</h2>
            <ImageInput
              prompt={prompt}
              setPrompt={setPrompt}
              pinTitle={pinTitle}
              setPinTitle={setPinTitle}
              websiteUrl={websiteUrl}
              setWebsiteUrl={setWebsiteUrl}
              onImageSelected={handleImageSelected}
              croppedImagePreview={croppedImage}
              clearCroppedImage={clearCroppedImage}
              setError={setError}
              promptSuggestions={promptSuggestions}
              isSuggesting={isSuggesting}
              suggestionsVisible={suggestionsVisible}
              creationMode={creationMode}
              setCreationMode={handleModeChange}
              onEnhancePrompt={handleEnhancePrompt}
              isEnhancing={isEnhancing}
              onGetTextSuggestions={handleGetTextSuggestions}
              onRegenerateSuggestions={handleRegenerateSuggestions}
              designStyle={designStyle}
              setDesignStyle={setDesignStyle}
              negativePrompt={negativePrompt}
              setNegativePrompt={setNegativePrompt}
              aspectRatio={aspectRatio}
              setAspectRatio={setAspectRatio}
            />
            
            <div className="mt-8 space-y-4">
               <div>
                  <label className="block text-sm font-medium text-center text-gray-700 dark:text-gray-300 mb-2">
                    Number of Pins to Generate
                  </label>
                   <div className="flex justify-center space-x-2">
                      {pinCountOptions.map(count => {
                         const isActive = pinCount === count;
                         const activeClasses = `${activeStyle.bg} ${activeStyle.textColor} shadow`;
                         const inactiveClasses = 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600';
                        return (
                         <button
                           key={count}
                           onClick={() => setPinCount(count)}
                           className={`px-6 py-2 rounded-lg font-semibold text-sm transition-colors ${isActive ? activeClasses : inactiveClasses}`}
                          >
                           {count} Pin{count > 1 ? 's' : ''}
                         </button>
                        )
                      })}
                    </div>
                </div>

              <button
                onClick={() => handleGenerateClick()}
                disabled={!prompt || (creationMode === 'text-image' && !croppedImage) || isLoading || !apiKey || rateLimitInfo.limited}
                className={`w-full flex items-center justify-center space-x-3 px-8 py-4 text-lg font-bold rounded-xl transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 disabled:bg-gray-400 disabled:dark:bg-gray-600 disabled:cursor-not-allowed disabled:transform-none ${generateButtonClasses}`}
              >
                <SparklesIcon className="w-6 h-6" />
                <span>Generate {pinCount} Pin{pinCount > 1 ? 's' : ''}</span>
              </button>
              {rateLimitInfo.limited && (
                  <div className="flex items-center justify-center space-x-2 text-center text-yellow-600 dark:text-yellow-400 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                      <TimerIcon className="w-5 h-5"/>
                      <p className="text-sm font-semibold">
                          Please wait {rateLimitInfo.timeToWait}s before generating more pins.
                      </p>
                  </div>
              )}
            </div>
          </div>

          {error && (
            <div className="bg-red-100 dark:bg-red-900/30 border-l-4 border-red-500 text-red-700 dark:text-red-300 p-4 rounded-md flex justify-between items-center" role="alert">
              <div>
                <p className="font-bold">Error</p>
                <p>{error}</p>
              </div>
              <button onClick={() => setError(null)} aria-label="Dismiss error">
                <XCircleIcon className="w-6 h-6" />
              </button>
            </div>
          )}

          {generatedPins.length > 0 && (
            <div ref={resultsRef} className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-center mb-6 text-gray-900 dark:text-white">Your Generated Pins</h2>
                <div className="text-center">
                    <GeneratedPinsDisplay 
                        pins={generatedPins} 
                        aspectRatio={aspectRatio}
                        onPreview={setPreviewingPinUrl}
                    />
                </div>
              </div>

              <GeneratedPinDetails details={pinDetails} isLoading={isGeneratingDetails} />

               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
                 <button
                  onClick={handleStartOver}
                  className="w-full flex items-center justify-center space-x-3 px-8 py-4 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white text-lg font-bold rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-gray-300 dark:focus:ring-gray-600"
                >
                  <RotateCcwIcon className="w-6 h-6" />
                  <span>Start Over</span>
                </button>
                <button
                  onClick={() => handleGenerateClick(true)}
                  disabled={isLoading || !apiKey || rateLimitInfo.limited}
                  className={`w-full flex items-center justify-center space-x-3 px-8 py-4 text-lg font-bold rounded-xl transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 disabled:bg-gray-400 disabled:dark:bg-gray-600 disabled:cursor-not-allowed disabled:transform-none ${generateButtonClasses}`}
                >
                  <SparklesIcon className="w-6 h-6" />
                  <span>Generate {pinCount} More</span>
                </button>
              </div>
               {rateLimitInfo.limited && (
                  <div className="flex items-center justify-center space-x-2 text-center text-yellow-600 dark:text-yellow-400 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                      <TimerIcon className="w-5 h-5"/>
                      <p className="text-sm font-semibold">
                          Please wait {rateLimitInfo.timeToWait}s before generating more pins.
                      </p>
                  </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;