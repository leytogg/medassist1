import React from 'react';
import { XCircle } from 'lucide-react';

const Card = ({ children, className = "", onClick }) => (
  <div 
    onClick={onClick}
    className={`bg-white rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl hover:border-indigo-100 transition-all duration-300 ${className}`}
  >
    {children}
  </div>
);

export default Card;