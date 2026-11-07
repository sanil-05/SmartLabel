import React from 'react';
import { History } from 'lucide-react';

const HistoryButton = ({ onClick }) => (
  <button 
    onClick={onClick}
    className="fixed top-6 right-6 z-50 bg-blue-600 text-white p-3 rounded-full shadow-2xl active:scale-95 transition-all"
  >
    <History size={24} />
  </button>
);

export default HistoryButton;