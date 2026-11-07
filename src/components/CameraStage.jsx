import React, { useState, useRef, useEffect } from 'react';
import { Camera, Trash2, ChevronRight, Zap } from 'lucide-react';

const CameraStage = ({ onComplete }) => {
  const [images, setImages] = useState([]);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  // 1. Initialize Camera on Mount
  useEffect(() => {
    async function setupCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }, // Uses back camera on mobile
          audio: false,
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          setIsCameraReady(true);
        }
      } catch (err) {
        console.error("Camera access denied:", err);
        alert("Please allow camera access to scan labels.");
      }
    }
    setupCamera();

    // Cleanup: Stop camera when component unmounts
    return () => {
      if (videoRef.current?.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // 2. Capture Function
  const takePhoto = () => {
    if (images.length >= 5) return; // Constraint: Max 5

    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      const dataUrl = canvas.toDataURL('image/jpeg',0.6);
      setImages([...images, dataUrl]);
    }
  };

  const handleGalleryUpload = (e) => {
  const files = Array.from(e.target.files);
  if (images.length + files.length > 5) {
    alert("You can only upload up to 5 images total.");
    return;
  }

  files.forEach(file => {
    const reader = new FileReader();
    reader.onload = (event) => {
      setImages(prev => [...prev, event.target.result]);
    };
    reader.readAsDataURL(file);
  });
};

  // 3. Remove Photo
  const removePhoto = (index) => {
    setImages(images.filter((_, i) => i !== index));
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-white font-sans">
      {/* Header */}
      <header className="p-6 flex justify-between items-center bg-slate-900/50 backdrop-blur-md">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-blue-400">SmartLabel <span className="text-white">Pro</span></h1>
          <p className="text-xs text-slate-400 uppercase tracking-widest mt-1">Batch Scan Mode</p>
        </div>
        <div className="flex items-center gap-2 bg-slate-800 px-3 py-1.5 rounded-full border border-slate-700">
          <Zap size={14} className="text-yellow-400 fill-yellow-400" />
          <span className="text-xs font-bold">{images.length}/5</span>
        </div>
      </header>

      {/* Main Viewfinder */}
      <main className="flex-1 relative flex items-center justify-center overflow-hidden">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          className="w-full h-full object-cover"
        />
        
        {/* The "Reticle" / Targeting Frame */}
        <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none">
          <div className="w-full h-full border-2 border-blue-500/50 rounded-lg relative">
            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-blue-500 -mt-1 -ml-1"></div>
            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-blue-500 -mt-1 -mr-1"></div>
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-blue-500 -mb-1 -ml-1"></div>
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-blue-500 -mb-1 -mr-1"></div>
          </div>
        </div>

        {/* Hidden Canvas for processing */}
        <canvas ref={canvasRef} className="hidden" />
      </main>

      {/* Bottom Controls Area */}
      <footer className="p-6 bg-slate-900 border-t border-slate-800">
  {/* ... (keep your existing filmstrip code) ... */}
  <div className="flex gap-3 mb-6 overflow-x-auto pb-2 min-h-[80px]">
          {images.length === 0 && (
            <div className="w-full text-center text-slate-500 italic text-sm py-4">
              Captured labels will appear here...
            </div>
          )}

    {images.map((img, idx) => (
            <div key={idx} className="relative group flex-shrink-0">
              <img src={img} alt="snap" className="w-16 h-20 object-cover rounded-lg border-2 border-slate-700 shadow-xl" />

      <button 
                onClick={() => removePhoto(idx)}
                className="absolute -top-2 -right-2 bg-red-500 rounded-full p-1 shadow-lg hover:bg-red-600 transition-colors"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>


  <div className="flex items-center justify-between gap-4">
    {/* NEW: Gallery Button */}
    <button 
      onClick={() => fileInputRef.current.click()}
      className="w-14 h-14 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center hover:bg-slate-700 transition-all active:scale-95"
    >
      <div className="flex flex-col items-center">
        <span className="text-[10px] font-bold text-slate-400 uppercase">Gallery</span>
      </div>
    </button>

    <input 
      type="file" 
      ref={fileInputRef} 
      onChange={handleGalleryUpload} 
      accept="image/*" 
      multiple 
      className="hidden" 
    />

    {/* Main Shutter */}
    <button 
      disabled={images.length >= 5}
      onClick={takePhoto}
      className={`w-20 h-20 rounded-full border-4 flex items-center justify-center transition-all shadow-2xl active:scale-90
        ${images.length >= 5 ? 'border-slate-700 bg-slate-800' : 'border-white bg-blue-600'}`}
    >
      <Camera size={32} />
    </button>

    {/* Compare Button */}
    <button 
      onClick={() => onComplete(images)}
      disabled={images.length < 2}
      className={`px-4 py-3 rounded-2xl font-bold transition-all ${images.length >= 2 ? 'bg-green-600 text-white' : 'bg-slate-800 text-slate-500'}`}
    >
      Compare
    </button>
  </div>
</footer>
    </div>
  );
};

export default CameraStage;