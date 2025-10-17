import React, { useState } from 'react';
import { UrlInput } from './components/UrlInput';
import { VideoPreview } from './components/VideoPreview';
import { getVideoInfo, VideoInfo, DownloadResult } from './services/videoDownloader';

const App: React.FC = () => {
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleUrlSubmit = async (url: string) => {
    setIsLoading(true);
    setError(null);
    setVideoInfo(null);

    try {
      const result: DownloadResult = await getVideoInfo(url);
      
      if (result.success && result.videoInfo) {
        setVideoInfo(result.videoInfo);
      } else {
        setError(result.error || 'Failed to fetch video information');
      }
    } catch (err) {
      console.error('Error processing URL:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartOver = () => {
    setVideoInfo(null);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen font-sans text-gray-800 dark:text-gray-200">
      <main className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
        {/* Header */}
        <header className="text-center my-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-red-600 p-3 rounded-full mr-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-white">
              Pinterest Video Downloader
            </h1>
          </div>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Download Pinterest videos quickly and easily. No registration required, no API key needed. 
            Just paste the Pinterest URL and get your video instantly.
          </p>
        </header>

        <div className="space-y-8">
          {/* Features Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg text-center">
              <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-full w-fit mx-auto mb-4">
                <svg className="w-6 h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Fast & Free</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Download videos instantly without any cost or registration
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg text-center">
              <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-full w-fit mx-auto mb-4">
                <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Secure & Private</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                No data stored on our servers. Your privacy is protected
              </p>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg text-center">
              <div className="bg-purple-100 dark:bg-purple-900/30 p-3 rounded-full w-fit mx-auto mb-4">
                <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m-9 0h10a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">High Quality</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Download videos in their original quality and format
              </p>
            </div>
          </div>

          {/* Main Content */}
          {!videoInfo ? (
            <UrlInput 
              onUrlSubmit={handleUrlSubmit}
              isLoading={isLoading}
              error={error}
            />
          ) : (
            <VideoPreview 
              videoInfo={videoInfo}
              onStartOver={handleStartOver}
            />
          )}

          {/* Error Display */}
          {error && !isLoading && (
            <div className="bg-red-100 dark:bg-red-900/30 border-l-4 border-red-500 text-red-700 dark:text-red-300 p-4 rounded-md flex justify-between items-center" role="alert">
              <div>
                <p className="font-bold">Error</p>
                <p>{error}</p>
              </div>
              <button onClick={() => setError(null)} aria-label="Dismiss error">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}

          {/* How to Use Section */}
          <div className="bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-2xl shadow-lg">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
              How to Download Pinterest Videos
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                  1
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Copy Pinterest URL</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Go to Pinterest, find the video you want to download, and copy its URL from the address bar
                </p>
              </div>
              <div className="text-center">
                <div className="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                  2
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Paste & Analyze</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Paste the URL in the input field above and click "Get Video" to analyze the content
                </p>
              </div>
              <div className="text-center">
                <div className="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 font-bold text-lg">
                  3
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Download Video</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Click the download button to save the video to your device in high quality
                </p>
              </div>
            </div>
          </div>

          {/* FAQ Section */}
          <div className="bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-2xl shadow-lg">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Is this Pinterest video downloader free?
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Yes, our Pinterest video downloader is completely free to use. No registration, no hidden fees, no API key required.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  What video formats are supported?
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  We download videos in their original format from Pinterest, typically MP4, which is compatible with most devices and players.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Is it safe to use this downloader?
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Yes, our tool is safe to use. We don't store any of your data or the videos you download. Everything is processed client-side.
                </p>
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Can I download private Pinterest videos?
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  No, you can only download publicly available Pinterest videos. Private or restricted content cannot be accessed.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center mt-12 py-8 border-t border-gray-200 dark:border-gray-700">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            © 2024 Pinterest Video Downloader. This tool is not affiliated with Pinterest, Inc.
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
            Please respect copyright laws and only download videos you have permission to use.
          </p>
        </footer>
      </main>
    </div>
  );
};

export default App;