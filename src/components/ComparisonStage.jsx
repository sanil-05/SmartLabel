import React from 'react';
import { Trophy, Tag, Scale, RotateCcw } from 'lucide-react';
import { API_URL } from '../services/api';

const ComparisonStage = ({ results, onReset }) => {
  // Sort results to find the "Best Deal" (lowest price per unit)
  const sortedResults = [...results].sort((a, b) => (a.price / a.weight) - (b.price / b.weight));

  const saveWinnerToCloud = async () => {
    const winner = sortedResults[0]; // The top item in your row
    
    if (!winner) return;

    try {
        const response = await fetch(`${API_URL}/save-product`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                productName: winner.name,
                price: winner.price,
                quantity: winner.quantity,
                unit: winner.unit,
                pricePerUnit: winner.pricePerUnit
            })
        });

        if (response.ok) {
            console.log("Archive Successful!");
            alert("Winner saved to your History!");
        }
    } catch (err) {
        console.error("Cloud save failed", err);
    }
};



  return (
    <div className="min-h-screen bg-slate-950 p-6">
      <div className="max-w-md mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white mb-2">Comparison Results</h1>
          <p className="text-slate-400">We found {results.length} items</p>
        </header>

        <div className="space-y-4">
          {sortedResults.map((item, index) => (
            <div 
              key={index}
              className={`p-5 rounded-2xl border-2 transition-all ${
                index === 0 ? 'border-emerald-500 bg-emerald-500/10' : 'border-slate-800 bg-slate-900'
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  {index === 0 && (
                    <span className="flex items-center gap-1 text-emerald-400 text-xs font-bold uppercase mb-2">
                      <Trophy size={14} /> Best Value
                    </span>
                  )}
                  <h3 className="text-white font-bold text-lg capitalize">{item.name}</h3>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-black text-white">₹{item.price}</p>
                  <p className="text-slate-400 text-sm">{item.weight} {item.unit}</p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-800 flex justify-between items-center text-xs">
                <div className="flex items-center gap-1 text-slate-400">
                  <Scale size={14} />
                  <span>₹{(item.price / item.weight).toFixed(2)} / {item.unit}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        {sortedResults.length > 0 && (
  <div className="mt-6 flex justify-center">
    <button 
      onClick={saveWinnerToCloud}
      className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-full shadow-lg transition-all transform active:scale-95"
    >
      💾 Archive Best Deal to Cloud
    </button>
  </div>
)}

        <button 
          onClick={onReset}
          className="w-full mt-8 bg-slate-800 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-700 transition-all"
        >
          <RotateCcw size={20} />
          Scan New Items
        </button>
      </div>
    </div>
  );
};

export default ComparisonStage;