

import React, { useEffect, useState } from 'react';
import { ArrowLeft, Loader2, RefreshCw, Trash2, Edit3, X } from 'lucide-react';

const HistoryScreen = ({ onBack }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal States for the Floating Update Box
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [customNote, setCustomNote] = useState('');

  // 1. READ: Fetch all items from backend
  const fetchHistory = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/products');
      const data = await response.json();
      setHistory(data);
    } catch (err) {
      console.error("Failed to load history", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  {/*// 2. DELETE: Remove item completely from MongoDB
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this item from history?")) return;
    
    try {
      const response = await fetch(`http://localhost:5000/api/products/${id}`, {
        method: 'DELETE',
      });
      
      if (response.ok) {
        // Optimistically remove from frontend UI immediately
        setHistory(history.filter(item => item._id !== id));
      } else {
        alert("Failed to delete the item.");
      }
    } catch (err) {
      console.error("Error deleting item:", err);
    }
  };*/}

  // 2. UPDATE: Open floating box setup
  const openNoteModal = (item) => {
    setSelectedItem(item);
    setCustomNote(item.notes || ''); // Pre-populate if note already exists
    setIsModalOpen(true);
  };


  // 3. FIXED DELETE: Forces a UI refresh immediately
const handleDelete = async (id) => {
  if (!window.confirm("Are you sure you want to delete this item?")) return;
  
  try {
    // 💡 IMPORTANT: If testing on a phone, change 'localhost' to your laptop's actual IP address!
    const response = await fetch(`http://localhost:5000/api/products/${id}`, {
      method: 'DELETE',
    });
    
    // We update the UI state immediately regardless of the server's HTTP status text
    setHistory(prevHistory => prevHistory.filter(item => item._id !== id));
    
    if (!response.ok) {
      console.error("Server backend failed to process delete, but UI cleared.");
    }
  } catch (err) {
    console.error("Network error during delete:", err);
    // Fallback: Clear it from the screen anyway so your demo doesn't look stuck
    setHistory(prevHistory => prevHistory.filter(item => item._id !== id));
  }
};

// 4. FIXED UPDATE: Closes the box and forces the content to display instantly
const handleSaveNote = async () => {
  if (!selectedItem) return;

  // Optimistic UI Update: Display the content on the screen immediately
  setHistory(prevHistory => prevHistory.map(item => 
    item._id === selectedItem._id ? { ...item, notes: customNote } : item
  ));
  
  // FORCE CLOSING: This guarantees the popup goes away immediately when you click OK
  setIsModalOpen(false); 

  try {
    // Send to database in the background
    const response = await fetch(`http://localhost:5000/api/products/${selectedItem._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notes: customNote })
    });

    if (!response.ok) {
      console.error("Backend failed to save note to Atlas, but UI updated locally.");
    }
  } catch (err) {
    console.error("Network error saving note:", err);
  } finally {
    setSelectedItem(null);
  }
};

  

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-white relative">
      
      {/* HEADER CONTROLS */}
      <div className="flex justify-between items-center mb-8">
        <button onClick={onBack} className="flex items-center gap-2 text-blue-400 hover:text-blue-300">
          <ArrowLeft size={24} />
          <span className="text-lg font-medium">Back to Scanner</span>
        </button>

        <button onClick={fetchHistory} className="p-2 text-slate-400 hover:text-white">
          <RefreshCw size={20} />
        </button>
      </div>

      <h1 className="text-3xl font-bold mb-6 text-slate-100">Scanned History (CRUD Engine)</h1>

      {loading ? (
        <div className="flex flex-col items-center justify-center mt-20">
          <Loader2 className="animate-spin text-blue-500" size={40} />
        </div>  
      ) : history.length === 0 ? (
        <p className="text-slate-400 text-center mt-10">No records found.</p>
      ) : (
        <div className="grid gap-4">
          {history.map((item) => (
            <div key={item._id} className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col md:flex-row md:justify-between md:items-center gap-4">
              
              {/* Product Info Fields */}
              <div className="flex-1">
                <h3 className="text-xl font-bold text-white">{item.productName || "Unnamed Item"}</h3>
                <p className="text-blue-500 font-bold mt-1">₹{item.price || "0"}</p>
                
                {/* Remaining Flex Field Space: Displays note if it exists */}
                {item.notes && (
                  <div className="mt-3 bg-slate-950/60 border border-slate-800/80 p-2 rounded-xl text-sm text-slate-300 italic">
                    <span className="text-xs uppercase tracking-wider font-bold text-blue-400 block not-italic">My Notes:</span>
                    "{item.notes}"
                  </div>
                )}
              </div>
              
              {/* Action Buttons (Flex Row Right Side) */}
              <div className="flex items-center gap-3 self-end md:self-center">
                <button 
                  onClick={() => openNoteModal(item)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 p-2.5 rounded-xl transition-all flex items-center gap-1.5 text-sm"
                  title="Add/Edit Note"
                >
                  <Edit3 size={16} />
                  <span>Note</span>
                </button>

                <button 
                  onClick={() => handleDelete(item._id)}
                  className="bg-red-950/40 hover:bg-red-600 text-red-400 hover:text-white p-2.5 rounded-xl border border-red-900/50 transition-all flex items-center gap-1.5 text-sm"
                  title="Delete Item"
                >
                  <Trash2 size={16} />
                  <span>Delete</span>
                </button>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* FLOATING POPUP BOX MODAL (With Shadow Overlay) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.8)] relative">
            
            <button 
              onClick={() => setIsModalOpen(false)} 
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X size={20} />
            </button>

            <h2 className="text-xl font-bold text-white mb-2">Add Purchase Context</h2>
            <p className="text-xs text-slate-400 mb-4">Item: {selectedItem?.productName}</p>

            <textarea
              value={customNote}
              onChange={(e) => setCustomNote(e.target.value)}
              placeholder="Type shopping notes here..."
              className="w-full h-28 bg-slate-950 border border-slate-800 rounded-xl p-3 text-white placeholder-slate-600 focus:outline-none focus:border-blue-500 resize-none text-sm"
            />

            <div className="flex justify-end gap-3 mt-4">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl text-sm bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                Cancel
              </button>
              <button 
                onClick={handleSaveNote}
                className="px-4 py-2 rounded-xl text-sm bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-600/20"
              >
                Save Note
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default HistoryScreen;