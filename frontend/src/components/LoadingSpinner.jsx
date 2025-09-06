import React from 'react';
import { ClipLoader } from 'react-spinners';

function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center text-white p-8">
      <div className="relative">
        <ClipLoader color="#ffffff" size={80} />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl">🚁</span>
        </div>
      </div>
      
      <div className="mt-6 text-center max-w-md">
        <h3 className="text-2xl font-bold mb-2">🚁 Drone Scanning in Progress...</h3>
        <p className="text-lg text-gray-200 mb-4">
          AI-powered casualty detection system is analyzing the selected area
        </p>
        
        <div className="space-y-2 text-sm text-gray-300">
          <p>🔍 Scanning terrain and structures</p>
          <p>🤖 Running AI recognition algorithms</p>
          <p>📊 Processing thermal and visual data</p>
          <p>📍 Mapping casualty coordinates</p>
        </div>
        
        <div className="flex items-center justify-center mt-6 space-x-2">
          <div className="w-3 h-3 bg-white rounded-full animate-bounce"></div>
          <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
          <div className="w-3 h-3 bg-white rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
        </div>
        
        <div className="mt-4 text-xs text-gray-400">
          This process typically takes 3-5 seconds
        </div>
      </div>
    </div>
  );
}

export default LoadingSpinner;
