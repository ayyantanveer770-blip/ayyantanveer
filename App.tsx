import React, { useState, useCallback, useEffect } from 'react';
import { ImageFile, AppTab, VideoFile } from './types';
import { editImageWithPrompt } from './services/geminiService';
import { ImageUploader } from './components/ImageUploader';
import { VideoUploader } from './components/VideoUploader';
import { LoadingSpinner } from './components/LoadingSpinner';
import { SparklesIcon } from './components/icons/SparklesIcon';
import { PhotoIcon } from './components/icons/PhotoIcon';
import { VideoCameraIcon } from './components/icons/VideoCameraIcon';

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // remove the "data:image/png;base64," part
      resolve(result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });

// FIX: The original inline type for TabButton props may have been causing a TypeScript parsing issue,
// leading to an incorrect "missing children" error. Extracted the props to a separate type alias for clarity and to resolve the error.
type TabButtonProps = {
  tabName: AppTab;
  currentTab: AppTab;
  setTab: (tab: AppTab) => void;
  children: React.ReactNode;
};

const TabButton = ({ tabName, currentTab, setTab, children }: TabButtonProps) => (
  <button
      onClick={() => setTab(tabName)}
      className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
          currentTab === tabName
              ? 'bg-indigo-600 text-white'
              : 'text-gray-300 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed'
      }`}
  >
      {children}
  </button>
);
  
const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('image');
  const [originalImage, setOriginalImage] = useState<ImageFile | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [originalVideo, setOriginalVideo] = useState<VideoFile | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Cleanup object URL on component unmount or when video changes
    return () => {
      if (originalVideo) {
        URL.revokeObjectURL(originalVideo.url);
      }
    };
  }, [originalVideo]);

  const handleImageSelect = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);
    setEditedImage(null);
    try {
      const base64 = await fileToBase64(file);
      setOriginalImage({
        base64,
        mimeType: file.type,
        name: file.name,
      });
    } catch (err) {
      setError('Failed to read the image file. Please try another one.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  const handleVideoSelect = useCallback((file: File) => {
    setError(null);
    if (originalVideo) {
      URL.revokeObjectURL(originalVideo.url);
    }
    setOriginalVideo({
      url: URL.createObjectURL(file),
      mimeType: file.type,
      name: file.name,
      file: file,
    });
  }, [originalVideo]);

  const handleGenerate = async () => {
    if (!originalImage || !prompt.trim()) {
      setError('Please provide an image and a description for the new clothing.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setEditedImage(null);

    try {
      const newImageBase64 = await editImageWithPrompt(
        originalImage.base64,
        originalImage.mimeType,
        prompt
      );
      setEditedImage(newImageBase64);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Generation failed: ${errorMessage}`);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setOriginalImage(null);
    setEditedImage(null);
    if (originalVideo) {
      URL.revokeObjectURL(originalVideo.url);
    }
    setOriginalVideo(null);
    setPrompt('');
    setError(null);
    setIsLoading(false);
  };

  return (
    <div className="bg-gray-900 text-white min-h-screen flex flex-col font-sans">
      <header className="flex-shrink-0 bg-gray-900/80 backdrop-blur-sm border-b border-gray-700/50 shadow-lg sticky top-0 z-20">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <h1 className="text-xl font-bold tracking-tight text-gray-100 flex items-center gap-2">
            <SparklesIcon className="w-6 h-6 text-indigo-400" />
            AI Stylist Studio
          </h1>
          <div className="flex items-center space-x-2 p-1 bg-gray-800 rounded-lg">
              <TabButton tabName="image" currentTab={activeTab} setTab={setActiveTab}>
                  <PhotoIcon className="w-5 h-5" /> Image Editor
              </TabButton>
              <TabButton tabName="video" currentTab={activeTab} setTab={setActiveTab}>
                  <VideoCameraIcon className="w-5 h-5" /> Video Editor
              </TabButton>
          </div>
        </div>
      </header>

      <main className="flex-grow container mx-auto p-4 sm:p-6 lg:p-8 flex flex-col">
        {activeTab === 'image' ? (
          !originalImage ? (
            <div className="flex-grow flex items-center justify-center">
                <ImageUploader onImageSelect={handleImageSelect} isLoading={isLoading} />
            </div>
          ) : (
            <div className="flex-grow grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Controls Panel */}
              <div className="lg:col-span-1 bg-gray-800/50 p-6 rounded-2xl flex flex-col gap-6 h-full">
                <div>
                  <h2 className="text-lg font-semibold text-gray-200 mb-2">Original Image</h2>
                  <img src={`data:${originalImage.mimeType};base64,${originalImage.base64}`} alt="Original" className="rounded-lg w-full object-contain max-h-48" />
                </div>

                <div>
                  <label htmlFor="prompt" className="block text-lg font-semibold text-gray-200 mb-2">
                    Describe the new outfit
                  </label>
                  <textarea
                    id="prompt"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g., a stylish black leather jacket"
                    className="w-full h-32 p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                    disabled={isLoading}
                  />
                </div>

                {error && <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg text-sm">{error}</div>}

                <div className="mt-auto space-y-3">
                  <button
                    onClick={handleGenerate}
                    disabled={isLoading || !prompt.trim()}
                    className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-500 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:scale-100 disabled:cursor-not-allowed"
                  >
                    <SparklesIcon className="w-5 h-5" />
                    {isLoading ? 'Generating...' : 'Generate Style'}
                  </button>
                  <button
                    onClick={handleReset}
                    className="w-full bg-gray-600 hover:bg-gray-700 text-gray-200 font-bold py-3 px-4 rounded-lg transition-colors"
                  >
                    Start Over
                  </button>
                </div>
              </div>

              {/* Image Display */}
              <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-2">
                    <h3 className="text-center font-semibold text-gray-400">Original</h3>
                    <div className="aspect-square bg-gray-800/50 rounded-2xl p-2">
                         <img src={`data:${originalImage.mimeType};base64,${originalImage.base64}`} alt="Original" className="w-full h-full object-contain rounded-lg" />
                    </div>
                </div>
                 <div className="flex flex-col gap-2">
                    <h3 className="text-center font-semibold text-gray-400">AI Styled</h3>
                    <div className="aspect-square bg-gray-800/50 rounded-2xl p-2 relative flex items-center justify-center">
                        {isLoading && <LoadingSpinner />}
                        {editedImage ? (
                            <img src={`data:image/png;base64,${editedImage}`} alt="Edited" className="w-full h-full object-contain rounded-lg" />
                        ) : !isLoading && (
                            <div className="text-gray-500 text-center">Your generated image will appear here.</div>
                        )}
                    </div>
                </div>
              </div>
            </div>
          )
        ) : (
           !originalVideo ? (
            <div className="flex-grow flex items-center justify-center">
                <VideoUploader onVideoSelect={handleVideoSelect} isLoading={isLoading} />
            </div>
          ) : (
            <div className="flex-grow grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Video Controls Panel */}
              <div className="lg:col-span-1 bg-gray-800/50 p-6 rounded-2xl flex flex-col gap-6 h-full">
                 <div>
                  <h2 className="text-lg font-semibold text-gray-200 mb-2">Original Video</h2>
                  <video src={originalVideo.url} controls className="rounded-lg w-full" />
                </div>
                
                <div>
                  <label htmlFor="video-prompt" className="block text-lg font-semibold text-gray-200 mb-2">
                    Describe what you want to change
                  </label>
                  <textarea
                    id="video-prompt"
                    placeholder="e.g., make the sky look like a sunset"
                    className="w-full h-32 p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                    disabled={true}
                  />
                </div>

                <div className="mt-auto space-y-3">
                  <button
                    disabled={true}
                    className="w-full flex items-center justify-center gap-2 bg-indigo-600 disabled:bg-gray-500 text-white font-bold py-3 px-4 rounded-lg disabled:cursor-not-allowed"
                  >
                    <SparklesIcon className="w-5 h-5" />
                    Generate Style (Soon)
                  </button>
                  <button
                    onClick={handleReset}
                    className="w-full bg-gray-600 hover:bg-gray-700 text-gray-200 font-bold py-3 px-4 rounded-lg transition-colors"
                  >
                    Start Over
                  </button>
                </div>
              </div>

              {/* Video Display */}
              <div className="lg:col-span-2 flex flex-col gap-2">
                 <h3 className="text-center font-semibold text-gray-400">AI Styled Video (Coming Soon)</h3>
                 <div className="aspect-video bg-gray-800/50 rounded-2xl p-2 relative flex items-center justify-center">
                    <div className="text-gray-500 text-center flex flex-col items-center">
                       <VideoCameraIcon className="w-16 h-16 text-gray-600 mb-4" />
                       Your generated video will appear here.
                    </div>
                 </div>
              </div>
            </div>
           )
        )}
      </main>
    </div>
  );
};

export default App;