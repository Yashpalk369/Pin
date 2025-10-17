import React, { useState } from 'react';
import { resolvePinToVideo, downloadVideo } from '@/services/pinterestService';

export const PinterestDownloader: React.FC = () => {
  const [pinUrl, setPinUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isResolving, setIsResolving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onResolve = async () => {
    setError(null);
    setVideoUrl(null);
    if (!pinUrl.trim()) {
      setError('Enter a Pinterest pin URL');
      return;
    }
    setIsResolving(true);
    try {
      const { url } = await resolvePinToVideo(pinUrl.trim());
      setVideoUrl(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to resolve video');
    } finally {
      setIsResolving(false);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-2xl shadow-lg">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Pinterest Video Downloader</h2>
      <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">Paste a Pinterest pin URL and download the video. No API key needed.</p>
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="url"
          placeholder="https://www.pinterest.com/pin/xxxxxxxxxxxxxx/"
          value={pinUrl}
          onChange={(e) => setPinUrl(e.target.value)}
          className="flex-1 px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={onResolve}
          disabled={isResolving || !pinUrl}
          className="px-6 py-3 rounded-lg font-semibold bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-400"
        >
          {isResolving ? 'Resolving…' : 'Get Video'}
        </button>
      </div>
      {error && (
        <div className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</div>
      )}
      {videoUrl && (
        <div className="mt-4 p-3 rounded-lg bg-gray-100 dark:bg-gray-700">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm break-all text-gray-800 dark:text-gray-200">{videoUrl}</span>
            <button
              onClick={() => downloadVideo(videoUrl)}
              className="px-4 py-2 rounded-lg font-semibold bg-green-600 text-white hover:bg-green-700"
            >
              Download
            </button>
          </div>
          <video className="mt-3 w-full rounded-lg" controls src={videoUrl} />
        </div>
      )}
    </div>
  );
};
