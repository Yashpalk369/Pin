import { type Crop } from 'react-image-crop';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export function urlToDataUrl(url: string): Promise<string> {
  return new Promise(async (resolve, reject) => {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const blob = await response.blob();
      if (blob.size > MAX_FILE_SIZE) {
        reject(new Error('Image from URL size exceeds 10MB. Please use a smaller image.'));
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result as string);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    } catch (e) {
      console.error(e);
      reject(new Error('Image could not be loaded from this URL. This is a common security restriction (CORS) on websites. Please try downloading the image to your device and uploading it directly.'));
    }
  });
}

export function getCroppedImg(
  image: HTMLImageElement,
  crop: Crop
): Promise<string> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');

    // When using percentage crops from react-image-crop, the values
    // must be calculated against the image's natural dimensions.
    const cropX = ((crop.x ?? 0) / 100) * image.naturalWidth;
    const cropY = ((crop.y ?? 0) / 100) * image.naturalHeight;
    const cropWidth = ((crop.width ?? 0) / 100) * image.naturalWidth;
    const cropHeight = ((crop.height ?? 0) / 100) * image.naturalHeight;

    if (cropWidth === 0 || cropHeight === 0) {
        reject(new Error('Crop dimensions cannot be zero.'));
        return;
    }

    canvas.width = cropWidth;
    canvas.height = cropHeight;
    
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      reject(new Error('No 2d context'));
      return;
    }

    ctx.drawImage(
      image,
      cropX,
      cropY,
      cropWidth,
      cropHeight,
      0,
      0,
      cropWidth,
      cropHeight
    );
    
    resolve(canvas.toDataURL('image/png'));
  });
}

/**
 * Forces an image to a specific aspect ratio by performing a center crop.
 * This function will crop parts of the image that don't fit the target ratio.
 * @param image The source HTMLImageElement.
 * @param targetAspectRatio The desired aspect ratio (e.g., 16 / 9).
 * @param outputWidth The desired width of the output image. Height is calculated from this.
 * @returns A promise that resolves with the base64 data URL of the cropped image.
 */
export function forceImageAspectRatio(
  image: HTMLImageElement,
  targetAspectRatio: number,
  outputWidth: number = 1000
): Promise<string> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    const outputHeight = Math.round(outputWidth / targetAspectRatio);
    canvas.width = outputWidth;
    canvas.height = outputHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('No 2d context'));
      return;
    }
    
    const imageWidth = image.naturalWidth;
    const imageHeight = image.naturalHeight;
    const imageAspectRatio = imageWidth / imageHeight;

    let sourceX = 0;
    let sourceY = 0;
    let sourceWidth = imageWidth;
    let sourceHeight = imageHeight;

    if (imageAspectRatio > targetAspectRatio) {
      // Image is wider than target, crop the sides
      sourceWidth = imageHeight * targetAspectRatio;
      sourceX = (imageWidth - sourceWidth) / 2;
    } else if (imageAspectRatio < targetAspectRatio) {
      // Image is taller than target, crop the top and bottom
      sourceHeight = imageWidth / targetAspectRatio;
      sourceY = (imageHeight - sourceHeight) / 2;
    }
    // If aspect ratios are the same, no crop is needed.

    ctx.drawImage(
      image,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      0,
      0,
      outputWidth,
      outputHeight
    );

    resolve(canvas.toDataURL('image/png'));
  });
}

export function loadImageFromBase64(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = (err) => reject(new Error(`Failed to load image from data URL: ${err}`));
    image.src = dataUrl;
  });
}