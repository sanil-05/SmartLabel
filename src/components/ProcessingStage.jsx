import React, { useEffect, useState } from 'react';
import { Loader2, Sparkles, BrainCircuit } from 'lucide-react';
import { identifyBatch } from '../services/api';

const ProcessingStage = ({ images, onFinished }) => {
  const [error, setError] = useState(null);

  useEffect(() => {
    const processImages = async () => {
      try {
        const results = await identifyBatch(images);
        onFinished(results); 
      } catch (err) {
        setError("Oops!! couldn't read the labels. Try clearer photos.");
        console.error(err);
      }
    };

    processImages();
  }, [images]);

  if (error) {
    console.log("this is the error state!!");
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-red-500/20 p-4 rounded-full mb-4">
          <BrainCircuit className="text-red-500" size={48} />
        </div>
        <h2 className="text-white text-xl font-bold mb-2">Analysis Failed</h2>
        <p className="text-slate-400 mb-6">{error}</p>
        <button 
          onClick={() => window.location.reload()}
          className="bg-white text-black px-6 py-2 rounded-xl font-bold"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-8">
      {/* Animated AI Icon */}
      <div className="relative mb-8">
        <div className="absolute inset-0 bg-blue-500 blur-3xl opacity-20 animate-pulse"></div>
        <div className="relative bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl">
          <Loader2 className="text-blue-500 animate-spin" size={64} />
        </div>
        <Sparkles className="absolute -top-2 -right-2 text-yellow-400 animate-bounce" />
      </div>

      <h2 className="text-2xl font-bold text-white mb-2"> Processing...</h2>
      <p className="text-slate-400 text-center max-w-xs">
        Extracting price, weight, and names from your {images.length} photos.
      </p>

      {/* Progress Track */}
      <div className="mt-12 w-full max-w-xs h-1.5 bg-slate-800 rounded-full overflow-hidden">
        <div className="h-full bg-blue-500 animate-[loading_2s_ease-in-out_infinite]"></div>
      </div>
      
      <p className="mt-4 text-[10px] uppercase tracking-[0.2em] text-slate-500 font-bold">
        Retail decisions made easy!
      </p>
    </div>
  );
};

export default ProcessingStage;