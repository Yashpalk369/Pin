import React, { useState, useRef } from 'react';
import ReactCrop, { type Crop, centerCrop, makeAspectCrop } from 'react-image-crop';
import { getCroppedImg } from '../utils/imageHelper';
import { AspectRatio } from '../App';

interface ImageCropModalProps {
  src: string;
  onCropComplete: (base64: string) => void;
  onCancel: () => void;
  aspectRatio: AspectRatio;
}

const getAspectRatioNumber = (ratio: AspectRatio): number => {
    const [width, height] = ratio.split(':').map(Number);
    return width / height;
};

function centerAspectCrop(
  mediaWidth: number,
  mediaHeight: number,
  aspect: number,
): Crop {
  return centerCrop(
    makeAspectCrop(
      {
        unit: '%',
        width: 90,
      },
      aspect,
      mediaWidth,
      mediaHeight,
    ),
    mediaWidth,
    mediaHeight,
  );
}

export const ImageCropModal: React.FC<ImageCropModalProps> = ({ src, onCropComplete, onCancel, aspectRatio }) => {
  const [crop, setCrop] = useState<Crop>();
  const imgRef = useRef<HTMLImageElement>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const aspect = getAspectRatioNumber(aspectRatio);

  const onImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { width, height } = e.currentTarget;
    setCrop(centerAspectCrop(width, height, aspect));
  };

  const handleApplyCrop = async () => {
    if (imgRef.current && crop?.width && crop?.height) {
      setIsProcessing(true);
      const croppedBase64 = await getCroppedImg(imgRef.current, crop);
      onCropComplete(croppedBase64);
      setIsProcessing(false);
    }
  };

  const handleCenterAndFit = async () => {
    if (imgRef.current) {
        setIsProcessing(true);
        const { naturalWidth, naturalHeight } = imgRef.current;
        const imageAspect = naturalWidth / naturalHeight;

        let cropConfig: { unit: '%', width?: number, height?: number };

        // Determine whether to base the 100% on width or height to create a full crop
        if (imageAspect > aspect) {
             // Image is wider than the target aspect ratio, so we use full height and crop the sides
            cropConfig = { unit: '%', height: 100 };
        } else {
             // Image is taller than or same as the target aspect ratio, so we use full width and crop the top/bottom
            cropConfig = { unit: '%', width: 100 };
        }
        
        const fullCrop = makeAspectCrop(
            cropConfig,
            aspect,
            naturalWidth,
            naturalHeight
        );
        
        const centeredFullCrop = centerCrop(fullCrop, naturalWidth, naturalHeight);

        try {
            const croppedBase64 = await getCroppedImg(imgRef.current, centeredFullCrop);
            onCropComplete(croppedBase64);
        } catch (e) {
            console.error("Error creating full image crop:", e);
            // In case of an error, you might want to inform the user.
        } finally {
            setIsProcessing(false);
        }
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        <div className="p-4 sm:p-6 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Prepare Your Image</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">Drag to crop your image ({aspectRatio} ratio), or use 'Center &amp; Fit' to automatically perform a smart crop that fills the entire area.</p>
        </div>
        <div className="p-4 sm:p-6 flex-grow overflow-auto flex items-center justify-center">
            <ReactCrop
              crop={crop}
              onChange={(_, percentCrop) => setCrop(percentCrop)}
              aspect={aspect}
              minWidth={100}
            >
              <img ref={imgRef} src={src} onLoad={onImageLoad} alt="Image to crop" style={{ maxHeight: '60vh' }} />
            </ReactCrop>
        </div>
        <div className="p-4 sm:p-6 border-t border-gray-200 dark:border-gray-700 flex flex-wrap justify-end items-center gap-3">
            <button 
                onClick={onCancel} 
                disabled={isProcessing}
                className="px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
            >
                Cancel
            </button>
            <button 
                onClick={handleCenterAndFit} 
                disabled={isProcessing}
                className="px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-200 bg-gray-200 dark:bg-gray-600 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors disabled:opacity-50"
            >
                {isProcessing ? 'Processing...' : 'Center & Fit Image'}
            </button>
            <button 
                onClick={handleApplyCrop} 
                disabled={isProcessing}
                className="px-6 py-2 text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors disabled:bg-red-400 disabled:cursor-wait"
            >
                {isProcessing ? 'Applying...' : 'Apply Crop'}
            </button>
        </div>
      </div>
    </div>
  );
};