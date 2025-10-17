export interface VideoInfo {
  url: string;
  title: string;
  thumbnail: string;
  duration?: string;
  quality: string;
  size?: string;
}

export interface DownloadResult {
  success: boolean;
  videoInfo?: VideoInfo;
  error?: string;
}

// Extract Pinterest pin ID from URL
export function extractPinId(url: string): string | null {
  const patterns = [
    /pinterest\.com\/pin\/(\d+)/,
    /pin\.it\/([a-zA-Z0-9]+)/,
    /pinterest\.[a-z]+\/pin\/(\d+)/
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1];
    }
  }
  return null;
}

// Validate Pinterest URL
export function isValidPinterestUrl(url: string): boolean {
  const patterns = [
    /^https?:\/\/(www\.)?pinterest\.com\/pin\/\d+/,
    /^https?:\/\/pin\.it\/[a-zA-Z0-9]+/,
    /^https?:\/\/(www\.)?pinterest\.[a-z]+\/pin\/\d+/
  ];
  
  return patterns.some(pattern => pattern.test(url));
}

// Fetch video information from Pinterest
export async function getVideoInfo(pinterestUrl: string): Promise<DownloadResult> {
  try {
    if (!isValidPinterestUrl(pinterestUrl)) {
      return {
        success: false,
        error: "Invalid Pinterest URL. Please provide a valid Pinterest pin URL."
      };
    }

    const pinId = extractPinId(pinterestUrl);
    if (!pinId) {
      return {
        success: false,
        error: "Could not extract pin ID from URL."
      };
    }

    // Use a CORS proxy to fetch Pinterest data
    const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(pinterestUrl)}`;
    
    const response = await fetch(proxyUrl);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    const htmlContent = data.contents;

    // Extract video information from HTML
    const videoInfo = extractVideoFromHtml(htmlContent, pinterestUrl);
    
    if (!videoInfo) {
      return {
        success: false,
        error: "No video found in this Pinterest pin. This might be an image pin."
      };
    }

    return {
      success: true,
      videoInfo
    };

  } catch (error) {
    console.error('Error fetching video info:', error);
    return {
      success: false,
      error: "Failed to fetch video information. Please check the URL and try again."
    };
  }
}

// Extract video information from Pinterest HTML
function extractVideoFromHtml(html: string, originalUrl: string): VideoInfo | null {
  try {
    // Look for video URLs in various formats
    const videoPatterns = [
      /"video_url":"([^"]+)"/g,
      /"url":"([^"]+\.mp4[^"]*)"/g,
      /data-test-id="video-snippet"[^>]*src="([^"]+)"/g,
      /"videos":\s*{\s*"video_list":\s*{\s*"[^"]*":\s*{\s*"url":\s*"([^"]+)"/g
    ];

    let videoUrl = null;
    for (const pattern of videoPatterns) {
      const matches = html.matchAll(pattern);
      for (const match of matches) {
        if (match[1] && match[1].includes('.mp4')) {
          videoUrl = match[1].replace(/\\u002F/g, '/').replace(/\\/g, '');
          break;
        }
      }
      if (videoUrl) break;
    }

    if (!videoUrl) {
      return null;
    }

    // Extract title
    let title = "Pinterest Video";
    const titlePatterns = [
      /"title":"([^"]+)"/,
      /<title[^>]*>([^<]+)</i,
      /"description":"([^"]+)"/
    ];

    for (const pattern of titlePatterns) {
      const match = html.match(pattern);
      if (match && match[1] && match[1].trim()) {
        title = match[1].replace(/\\u[\da-f]{4}/gi, '').trim();
        if (title.length > 100) {
          title = title.substring(0, 100) + '...';
        }
        break;
      }
    }

    // Extract thumbnail
    let thumbnail = "";
    const thumbnailPatterns = [
      /"image_large_url":"([^"]+)"/,
      /"url":"([^"]+)"[^}]*"width":474/,
      /property="og:image"[^>]*content="([^"]+)"/
    ];

    for (const pattern of thumbnailPatterns) {
      const match = html.match(pattern);
      if (match && match[1]) {
        thumbnail = match[1].replace(/\\u002F/g, '/').replace(/\\/g, '');
        break;
      }
    }

    return {
      url: videoUrl,
      title: title,
      thumbnail: thumbnail,
      quality: "Original",
      duration: "Unknown"
    };

  } catch (error) {
    console.error('Error parsing HTML:', error);
    return null;
  }
}

// Download video file
export async function downloadVideo(videoInfo: VideoInfo): Promise<void> {
  try {
    // Create a temporary anchor element to trigger download
    const link = document.createElement('a');
    link.href = videoInfo.url;
    link.download = `${sanitizeFilename(videoInfo.title)}.mp4`;
    link.target = '_blank';
    
    // For CORS issues, we'll open in new tab instead of direct download
    // This allows users to save the video manually
    window.open(videoInfo.url, '_blank');
    
  } catch (error) {
    console.error('Error downloading video:', error);
    throw new Error('Failed to download video. Please try again.');
  }
}

// Sanitize filename for download
function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '_') // Replace spaces with underscores
    .substring(0, 50); // Limit length
}

// Alternative download method using fetch and blob
export async function downloadVideoAsBlob(videoInfo: VideoInfo): Promise<void> {
  try {
    const response = await fetch(videoInfo.url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `${sanitizeFilename(videoInfo.title)}.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up the blob URL
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error downloading video as blob:', error);
    // Fallback to opening in new tab
    window.open(videoInfo.url, '_blank');
  }
}