import React, { useState } from 'react';
import CameraStage from './components/CameraStage';
import ProcessingStage from './components/ProcessingStage';
import ComparisonStage from './components/ComparisonStage'; 
import HistoryButton from './components/HistoryButton';
import HistoryScreen from './components/HistoryScreen';
function App() {
  // 'camera', 'processing', or 'results'
  const [currentStage, setCurrentStage] = useState('camera');
  const [capturedImages, setCapturedImages] = useState([]);
  const [aiResults, setAiResults] = useState([]);

  // 1. Move from Camera -> Processing
  const handleCameraComplete = (images) => {
    setCapturedImages(images);
    setCurrentStage('processing');
  };

  // 2. Move from Processing -> Results 
  const handleAiFinished = (data) => {
    console.log("Data received :",data);
    setAiResults(data);
    setCurrentStage('results');
    
  };

  // 3. Reset (Start over)
  const handleReset = () => {
    setCapturedImages([]);
    setAiResults([]);
    setCurrentStage('camera');
  };

  return (
    <div className="min-h-screen bg-slate-950 relative">
      {currentStage !== 'history' && (
        <HistoryButton onClick={() => setCurrentStage('history')} />
      )}

      {/* STAGE 1: CAMERA */}
      {currentStage === 'camera' && (
        <CameraStage onComplete={handleCameraComplete} />
      )}
      
      {/* STAGE 2: PROCESSING (AI CALL) */}
      {currentStage === 'processing' && (
        <ProcessingStage 
          images={capturedImages} 
          onFinished={handleAiFinished} 
        />
      )}

      {/* STAGE 3: RESULTS (LEADERBOARD) */}
      {currentStage === 'results' && (
        <ComparisonStage 
          results={aiResults} 
          onReset={handleReset} 
        />
      )}

      {/* STAGE 4: HISTORY (New Stage) */}
      {currentStage === 'history' && (
        <HistoryScreen onBack={() => setCurrentStage('camera')} />
      )}
    </div>
  );
}

export default App;