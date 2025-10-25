import React, { useRef } from 'react';
import { VideoCameraIcon } from './icons/VideoCameraIcon';

interface VideoUploaderProps {
  onVideoSelect: (file: File) => void;
  isLoading: boolean;
}

export const VideoUploader: React.FC<VideoUploaderProps> = ({ onVideoSelect, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onVideoSelect(file);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex items-center justify-center w-full h-full">
      <div
        onClick={handleClick}
        role="button"
        tabIndex={0}
        onKeyPress={(e) => e.key === 'Enter' && handleClick()}
        className="flex flex-col items-center justify-center w-full h-full max-w-lg p-8 border-2 border-dashed rounded-2xl border-gray-600 hover:border-indigo-500 bg-gray-800/50 hover:bg-gray-800/80 transition-all duration-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <VideoCameraIcon className="w-16 h-16 text-gray-500 mb-4" />
        <p className="mb-2 text-lg text-gray-400">
          <span className="font-semibold text-indigo-400">Click to upload</span> or drag and drop
        </p>
        <p className="text-sm text-gray-500">MP4, MOV, WEBM, etc.</p>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="video/*"
          disabled={isLoading}
        />
      </div>
    </div>
  );
};