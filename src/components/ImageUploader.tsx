import React, { useState, useRef } from 'react';
import { createWorker } from 'tesseract.js';
import { Upload, Loader2 } from 'lucide-react';

interface ImageUploaderProps {
  onGridExtracted: (grid: number[][]) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onGridExtracted }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processImage = async (file: File) => {
    setIsProcessing(true);
    setProgress(0);
    
    try {
      // Create a canvas to draw the image and extract cells
      const img = new Image();
      const imageUrl = URL.createObjectURL(file);
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = imageUrl;
      });

      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) throw new Error('Could not get canvas context');
      
      ctx.drawImage(img, 0, 0);

      // --- Image Preprocessing for better OCR ---
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      for (let i = 0; i < data.length; i += 4) {
        // Convert to grayscale
        const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
        // Apply thresholding to make text black and background white
        const threshold = 128;
        const color = avg > threshold ? 255 : 0;
        data[i] = color;     // red
        data[i + 1] = color; // green
        data[i + 2] = color; // blue
      }
      ctx.putImageData(imageData, 0, 0);
      // ----------------------------------------

      // Initialize Tesseract worker
      const worker = await createWorker('eng', 1, {
        logger: m => {
          if (m.status === 'recognizing text') {
            setProgress(Math.round(m.progress * 100));
          }
        }
      });
      
      await worker.setParameters({
        tessedit_char_whitelist: '123456789',
      });

      const cellWidth = img.width / 9;
      const cellHeight = img.height / 9;
      const newGrid = Array(9).fill(null).map(() => Array(9).fill(0));

      // This is a simplified approach assuming the image is perfectly cropped to the grid.
      // In a real-world scenario, OpenCV would be needed to find the grid corners and warp perspective.
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          const rect = {
            left: Math.floor(c * cellWidth + cellWidth * 0.15),
            top: Math.floor(r * cellHeight + cellHeight * 0.15),
            width: Math.floor(cellWidth * 0.7),
            height: Math.floor(cellHeight * 0.7),
          };
          
          const { data: { text } } = await worker.recognize(canvas, { rectangle: rect });
          const num = parseInt(text.trim());
          if (!isNaN(num) && num >= 1 && num <= 9) {
            newGrid[r][c] = num;
          }
        }
      }

      await worker.terminate();
      URL.revokeObjectURL(imageUrl);
      
      onGridExtracted(newGrid);
    } catch (error) {
      console.error('Error processing image:', error);
      alert('خطا در پردازش تصویر. لطفاً عکسی واضح‌تر و برش خورده از جدول سودوکو آپلود کنید.');
    } finally {
      setIsProcessing(false);
      setProgress(0);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processImage(e.target.files[0]);
    }
  };

  return (
    <div className="w-full">
      <input
        type="file"
        accept="image/*"
        className="hidden"
        ref={fileInputRef}
        onChange={handleFileChange}
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={isProcessing}
        className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold transition-colors border-2 border-dashed
          ${isProcessing 
            ? 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-500' 
            : 'bg-primary-50 dark:bg-primary-900/20 border-primary-300 dark:border-primary-700 text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/40'}`}
      >
        {isProcessing ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            در حال پردازش تصویر... {progress > 0 ? `${progress}%` : ''}
          </>
        ) : (
          <>
            <Upload className="w-5 h-5" />
            آپلود تصویر سودوکو
          </>
        )}
      </button>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 text-center">
        * برای نتیجه بهتر، تصویر باید فقط شامل جدول سودوکو باشد و حاشیه‌های اضافی برش خورده باشند.
      </p>
    </div>
  );
};
