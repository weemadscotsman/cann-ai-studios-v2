import React from 'react';
import { SavedWorkflow } from '../types';
import { Button } from './Button';
import { Trash2, Calendar, ArrowRight, FileText } from 'lucide-react';

interface SavedWorkflowsListProps {
  workflows: SavedWorkflow[];
  onLoad: (saved: SavedWorkflow) => void;
  onDelete: (id: string) => void;
  onBack: () => void;
}

export const SavedWorkflowsList: React.FC<SavedWorkflowsListProps> = ({ workflows, onLoad, onDelete, onBack }) => {
  return (
    <div className="max-w-4xl mx-auto animate-fade-in-up">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold text-white">Saved Workflows</h2>
        <Button variant="secondary" onClick={onBack}>
          Back to Generator
        </Button>
      </div>

      {workflows.length === 0 ? (
        <div className="text-center py-20 bg-slate-900/50 rounded-2xl border border-slate-800">
          <FileText size={48} className="mx-auto text-slate-600 mb-4" />
          <h3 className="text-xl font-medium text-slate-300 mb-2">No saved workflows found</h3>
          <p className="text-slate-500 mb-6">Generate and save a workflow to see it here.</p>
          <Button variant="primary" onClick={onBack}>
            Create New Workflow
          </Button>
        </div>
      ) : (
        <div className="grid gap-4">
          {workflows.map((item) => (
            <div 
              key={item.id}
              className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:border-indigo-500/50 transition-colors"
            >
              <div>
                <h3 className="text-xl font-bold text-white mb-1">{item.data.title}</h3>
                <div className="flex items-center gap-4 text-sm text-slate-400">
                  <span className="bg-slate-700 px-2 py-0.5 rounded text-xs text-slate-300 border border-slate-600">
                    {item.data.industry}
                  </span>
                  <div className="flex items-center gap-1">
                    <Calendar size={14} />
                    {new Date(item.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3 w-full md:w-auto">
                <Button variant="primary" size="sm" onClick={() => onLoad(item)} className="flex-1 md:flex-none">
                  Load Plan <ArrowRight size={16} className="ml-2" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => onDelete(item.id)} className="text-red-400 hover:text-red-300 hover:bg-red-500/10">
                  <Trash2 size={18} />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};