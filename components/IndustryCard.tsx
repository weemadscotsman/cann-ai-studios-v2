import React from 'react';
import { IndustryOption } from '../types';
import * as Icons from 'lucide-react';

interface IndustryCardProps {
  industry: IndustryOption;
  onClick: (industry: IndustryOption) => void;
  isSelected: boolean;
}

export const IndustryCard: React.FC<IndustryCardProps> = ({ industry, onClick, isSelected }) => {
  // Dynamically render the icon
  const IconComponent = (Icons as any)[industry.icon] || Icons.Briefcase;

  return (
    <button
      onClick={() => onClick(industry)}
      className={`relative group flex flex-col items-start p-6 rounded-xl border transition-all duration-300 w-full text-left
        ${isSelected 
          ? 'bg-indigo-600/20 border-indigo-500 ring-1 ring-indigo-500' 
          : 'bg-slate-800/50 border-slate-700/50 hover:bg-slate-800 hover:border-slate-600'
        }`}
    >
      <div className={`p-3 rounded-lg mb-4 transition-colors ${isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-slate-300 group-hover:bg-slate-600 group-hover:text-white'}`}>
        <IconComponent size={24} />
      </div>
      <h3 className="text-lg font-semibold text-white mb-1">{industry.name}</h3>
      <p className="text-sm text-slate-400 line-clamp-2">{industry.description}</p>
      
      {isSelected && (
        <div className="absolute top-4 right-4">
          <div className="h-3 w-3 bg-indigo-500 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div>
        </div>
      )}
    </button>
  );
};