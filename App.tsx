import React, { useState, useEffect } from 'react';
import { Workflow, Sparkles, Search, ChevronRight, AlertCircle, ArrowLeft, Bookmark, X } from 'lucide-react';
import { POPULAR_INDUSTRIES, SAMPLE_PROMPTS, ALL_INDUSTRIES_LIST } from './constants';
import { IndustryOption, AppState, WorkflowData, SavedWorkflow } from './types';
import { IndustryCard } from './components/IndustryCard';
import { Button } from './components/Button';
import { WorkflowDisplay } from './components/WorkflowDisplay';
import { SavedWorkflowsList } from './components/SavedWorkflowsList';
import { generateWorkflow } from './services/geminiService';
import LZString from 'lz-string';

const App = () => {
  const [appState, setAppState] = useState<AppState>(AppState.SELECTION);
  const [selectedIndustry, setSelectedIndustry] = useState<IndustryOption | null>(null);
  const [customIndustry, setCustomIndustry] = useState('');
  const [goal, setGoal] = useState('');
  const [workflowData, setWorkflowData] = useState<WorkflowData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedWorkflows, setSavedWorkflows] = useState<SavedWorkflow[]>([]);
  const [notification, setNotification] = useState<string | null>(null);
  const [saveConflictId, setSaveConflictId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  // Load saved workflows and check URL for shared data on mount
  useEffect(() => {
    // LocalStorage Load
    try {
      const saved = localStorage.getItem('flowarchitect_saved');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setSavedWorkflows(parsed);
        } else {
          console.warn("Saved workflows format is invalid, resetting.");
          setSavedWorkflows([]);
        }
      }
    } catch (e) {
      console.error("Failed to load saved workflows", e);
      setSavedWorkflows([]);
    }

    // URL Param Load (Share functionality)
    const params = new URLSearchParams(window.location.search);
    const sharedData = params.get('data');
    if (sharedData) {
      try {
        const decompressed = LZString.decompressFromEncodedURIComponent(sharedData);
        if (decompressed) {
          const parsedData = JSON.parse(decompressed);
          setWorkflowData(parsedData);
          setAppState(AppState.RESULT);
          showNotification("Shared workflow loaded successfully!");
          // Clean URL without refreshing
          window.history.replaceState({}, '', window.location.pathname);
        }
      } catch (e) {
        showNotification("Failed to load shared workflow.");
      }
    }
  }, []);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleIndustrySelect = (industry: IndustryOption) => {
    setSelectedIndustry(industry);
    setCustomIndustry('');
    setAppState(AppState.INPUT);
    setGoal('');
  };

  const handleCustomIndustrySelect = (name: string) => {
     setSelectedIndustry({
        id: 'custom',
        name: name,
        icon: 'Briefcase',
        category: 'Custom',
        description: 'Custom Industry Selection'
      });
      setAppState(AppState.INPUT);
  }

  const handleGenerate = async () => {
    if (!selectedIndustry || !goal.trim()) return;

    setAppState(AppState.GENERATING);
    setError(null);

    try {
      const result = await generateWorkflow(selectedIndustry.name, goal);
      setWorkflowData(result);
      setAppState(AppState.RESULT);
    } catch (err) {
      setError("Failed to generate workflow. Please try again or check your API key.");
      setAppState(AppState.ERROR);
    }
  };

  const handleReset = () => {
    setAppState(AppState.SELECTION);
    setSelectedIndustry(null);
    setWorkflowData(null);
    setError(null);
    setGoal('');
    setCustomIndustry('');
    setShowAll(false);
  };

  const initiateSaveWorkflow = () => {
    if (!workflowData) return;

    // Check for existing workflow with same title and industry
    const existing = savedWorkflows.find(
      w => w.data.title === workflowData.title && w.data.industry === workflowData.industry
    );

    if (existing) {
      setSaveConflictId(existing.id);
    } else {
      executeSave({ 
        id: Date.now().toString(), 
        data: workflowData, 
        createdAt: Date.now() 
      });
    }
  };

  const executeSave = (newWorkflow: SavedWorkflow, overwriteId?: string) => {
    let updatedWorkflows = [...savedWorkflows];
    
    if (overwriteId) {
      updatedWorkflows = updatedWorkflows.map(w => 
        w.id === overwriteId ? { ...newWorkflow, id: overwriteId } : w
      );
    } else {
      updatedWorkflows = [newWorkflow, ...savedWorkflows];
    }
    
    setSavedWorkflows(updatedWorkflows);
    localStorage.setItem('flowarchitect_saved', JSON.stringify(updatedWorkflows));
    showNotification(overwriteId ? "Workflow updated!" : "Workflow saved to library!");
    setSaveConflictId(null);
  };

  const handleOverwrite = () => {
    if (!saveConflictId || !workflowData) return;
    executeSave({
      id: saveConflictId,
      data: workflowData,
      createdAt: Date.now()
    }, saveConflictId);
  };

  const handleSaveAsNew = () => {
    if (!workflowData) return;
    
    // Create version name
    let version = 2;
    let newTitle = `${workflowData.title} v${version}`;
    
    // Check if v2, v3 etc already exist to find unique name
    while (savedWorkflows.some(w => w.data.title === newTitle && w.data.industry === workflowData.industry)) {
      version++;
      newTitle = `${workflowData.title} v${version}`;
    }

    const newData = { ...workflowData, title: newTitle };
    // Update current view to reflect new title
    setWorkflowData(newData);
    
    executeSave({
      id: Date.now().toString(),
      data: newData,
      createdAt: Date.now()
    });
  };

  const handleDeleteSaved = (id: string) => {
    const updated = savedWorkflows.filter(w => w.id !== id);
    setSavedWorkflows(updated);
    localStorage.setItem('flowarchitect_saved', JSON.stringify(updated));
  };

  const handleLoadSaved = (saved: SavedWorkflow) => {
    setWorkflowData(saved.data);
    setAppState(AppState.RESULT);
  };

  const handleShare = () => {
    if (!workflowData) return;
    try {
      const compressed = LZString.compressToEncodedURIComponent(JSON.stringify(workflowData));
      const url = `${window.location.origin}${window.location.pathname}?data=${compressed}`;
      navigator.clipboard.writeText(url);
      showNotification("Shareable link copied to clipboard!");
    } catch (e) {
      showNotification("Failed to generate link.");
    }
  };

  // Robust Search Logic
  const filteredPopular = POPULAR_INDUSTRIES.filter(ind => 
    ind.name.toLowerCase().includes(customIndustry.toLowerCase()) || 
    ind.category.toLowerCase().includes(customIndustry.toLowerCase())
  );

  // Improved Fuzzy-ish Search Sorting
  const getFilteredIndustries = () => {
    const query = customIndustry.toLowerCase();
    if (!query) return ALL_INDUSTRIES_LIST;

    const filtered = ALL_INDUSTRIES_LIST.filter(ind => 
      ind.toLowerCase().includes(query) && 
      !filteredPopular.some(p => p.name === ind) // Don't show duplicates if already in popular
    );

    // Sort by relevance: Starts with > Contains
    return filtered.sort((a, b) => {
      const aLower = a.toLowerCase();
      const bLower = b.toLowerCase();
      const aStarts = aLower.startsWith(query);
      const bStarts = bLower.startsWith(query);

      if (aStarts && !bStarts) return -1;
      if (!aStarts && bStarts) return 1;
      return a.localeCompare(b);
    });
  };

  const filteredAll = getFilteredIndustries();
  const isSearchActive = customIndustry.length > 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50 selection:bg-indigo-500/30 font-sans">
      
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-20 right-4 z-[100] animate-fade-in-up no-print">
           <div className="bg-indigo-600 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 border border-indigo-400/50">
             <Sparkles size={16} />
             {notification}
           </div>
        </div>
      )}

      {/* Save Conflict Modal */}
      {saveConflictId && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in-up no-print">
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 max-w-md w-full shadow-2xl">
             <div className="flex justify-between items-start mb-4">
               <h3 className="text-xl font-bold text-white flex items-center gap-2">
                 <AlertCircle className="text-amber-500" />
                 Workflow Exists
               </h3>
               <button onClick={() => setSaveConflictId(null)} className="text-slate-500 hover:text-white">
                 <X size={20} />
               </button>
             </div>
             <p className="text-slate-300 mb-6">
               A saved workflow with the title <span className="text-white font-semibold">"{workflowData?.title}"</span> already exists. How would you like to proceed?
             </p>
             <div className="flex flex-col gap-3">
               <Button onClick={handleOverwrite} variant="primary" className="w-full justify-between">
                 Overwrite Existing
                 <span className="text-indigo-200 text-xs font-normal">Update the old version</span>
               </Button>
               <Button onClick={handleSaveAsNew} variant="secondary" className="w-full justify-between">
                 Save as New Version
                 <span className="text-slate-400 text-xs font-normal">Create copy with new name</span>
               </Button>
               <Button onClick={() => setSaveConflictId(null)} variant="ghost" className="w-full">
                 Cancel
               </Button>
             </div>
          </div>
        </div>
      )}

      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={handleReset}>
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Workflow size={20} className="text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">Cann.on.ai Studios</span>
          </div>
          <div className="flex items-center gap-4">
             {savedWorkflows.length > 0 && appState !== AppState.SAVED_LIST && (
               <button 
                 onClick={() => setAppState(AppState.SAVED_LIST)}
                 className="text-sm font-medium text-slate-300 hover:text-white flex items-center gap-2 transition-colors"
               >
                 <Bookmark size={16} /> Saved ({savedWorkflows.length})
               </button>
             )}
             <div className="text-xs font-medium text-slate-500 bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
               v1.2.1
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        {/* State: SAVED_LIST */}
        {appState === AppState.SAVED_LIST && (
           <SavedWorkflowsList 
             workflows={savedWorkflows} 
             onLoad={handleLoadSaved} 
             onDelete={handleDeleteSaved}
             onBack={handleReset}
           />
        )}

        {/* State: SELECTION */}
        {appState === AppState.SELECTION && (
          <div className="animate-fade-in-up">
            <div className="text-center mb-12">
              <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-6 tracking-tight">
                Streamline Success.<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
                  Workflow Automation for the Top 100 Industries.
                </span>
              </h1>
              <p className="text-lg text-slate-400 max-w-2xl mx-auto">
                Stop guessing. Start executing. Select your industry to generate professional, AI-optimized operational workflows in seconds.
              </p>
            </div>

            {/* Robust Search */}
            <div className="mb-12 sticky top-20 z-40 bg-slate-950/90 py-4 backdrop-blur-sm">
               <div className="relative max-w-2xl mx-auto group">
                 <input 
                    type="text" 
                    placeholder="Search 100+ industries (e.g. 'Logistics', 'Biotech', 'Fashion')..."
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl py-4 pl-12 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all shadow-xl group-hover:border-slate-600"
                    value={customIndustry}
                    onChange={(e) => setCustomIndustry(e.target.value)}
                 />
                 <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-500" size={20} />
                 {customIndustry && (
                   <button 
                     onClick={() => setCustomIndustry('')}
                     className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-white p-1"
                   >
                     <X size={16} />
                   </button>
                 )}
               </div>
            </div>

            {/* Results Section */}
            <div>
               {/* 1. Popular Industries Grid */}
               {(filteredPopular.length > 0 || !isSearchActive) && (
                 <div className="mb-12">
                   {isSearchActive && <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4">Top Matches</h3>}
                   <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                     {filteredPopular.map((industry) => (
                       <IndustryCard 
                         key={industry.id} 
                         industry={industry} 
                         onClick={handleIndustrySelect} 
                         isSelected={false} 
                       />
                     ))}
                   </div>
                 </div>
               )}

               {/* 2. Other Industries List (With Toggle Logic) */}
               
               {/* Toggle Button (Only when not searching and not showing all) */}
               {!isSearchActive && !showAll && filteredAll.length > 0 && (
                 <div className="mt-8 text-center animate-fade-in-up">
                    <Button variant="outline" onClick={() => setShowAll(true)} className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white">
                      Explore All 100+ Industries
                    </Button>
                 </div>
               )}

               {/* The Grid of All Industries */}
               {(isSearchActive || showAll) && filteredAll.length > 0 && (
                 <div className="animate-fade-in-up mt-8">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                        {isSearchActive ? 'More Industries' : 'All Industries'}
                      </h3>
                      {showAll && !isSearchActive && (
                        <button onClick={() => setShowAll(false)} className="text-xs text-indigo-400 hover:text-indigo-300">
                          Show Less
                        </button>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                      {filteredAll.map((name) => (
                        <button
                          key={name}
                          onClick={() => handleCustomIndustrySelect(name)}
                          className="text-left px-4 py-3 bg-slate-900 border border-slate-800 rounded-lg text-slate-300 hover:bg-indigo-600 hover:text-white hover:border-indigo-500 transition-all text-sm font-medium truncate"
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                 </div>
               )}

               {/* 3. No Results / Custom */}
               {isSearchActive && filteredPopular.length === 0 && filteredAll.length === 0 && (
                  <div className="text-center py-12">
                     <p className="text-slate-400 mb-4">No specific industry found for "{customIndustry}"</p>
                     <Button onClick={() => handleCustomIndustrySelect(customIndustry)}>
                        Create Custom Workflow for "{customIndustry}"
                     </Button>
                  </div>
               )}
            </div>
            
            {!isSearchActive && !showAll && (
               <div className="mt-12 text-center">
                 <p className="text-slate-500 text-sm">Scroll or search to explore the Global Top 100 Industries.</p>
               </div>
            )}
          </div>
        )}

        {/* State: INPUT */}
        {appState === AppState.INPUT && selectedIndustry && (
          <div className="max-w-3xl mx-auto animate-fade-in-up">
            <button onClick={() => setAppState(AppState.SELECTION)} className="flex items-center text-slate-400 hover:text-white mb-8 transition-colors">
              <ArrowLeft size={16} className="mr-2" />
              Change Industry
            </button>
            
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 md:p-12 shadow-2xl">
              <div className="flex items-center gap-4 mb-8">
                 <div className="bg-indigo-600/20 p-3 rounded-xl border border-indigo-500/30">
                    <Sparkles className="text-indigo-400" size={24} />
                 </div>
                 <div>
                   <h2 className="text-2xl font-bold text-white">Define Your Goal</h2>
                   <p className="text-slate-400">Designing a workflow for <span className="text-indigo-400 font-semibold">{selectedIndustry.name}</span></p>
                 </div>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">What process do you need to organize?</label>
                  <textarea
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder={`E.g., "Create a safety protocol for high-rise window cleaning" or "Optimize the client onboarding flow"`}
                    maxLength={500}
                    className="w-full h-40 bg-slate-950 border border-slate-700 rounded-xl p-4 text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
                  />
                  <div className="flex justify-between items-center mt-2 px-1">
                     <span className={`text-xs ${goal.length < 50 ? 'text-slate-500' : (goal.length >= 100 && goal.length <= 200) ? 'text-green-400' : 'text-slate-400'}`}>
                       Recommended: 100-200 characters for best results.
                     </span>
                     <span className="text-xs font-mono text-slate-500">{goal.length}/500</span>
                  </div>
                </div>

                {SAMPLE_PROMPTS[selectedIndustry.id] && (
                  <div>
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-3">Popular Workflows</span>
                    <div className="flex flex-wrap gap-2">
                      {SAMPLE_PROMPTS[selectedIndustry.id].map((prompt, idx) => (
                        <button
                          key={idx}
                          onClick={() => setGoal(prompt)}
                          className="text-sm bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-2 rounded-lg border border-slate-700 transition-colors text-left"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-4">
                  <Button 
                    onClick={handleGenerate} 
                    isLoading={false} 
                    className="w-full h-14 text-lg"
                    disabled={!goal.trim()}
                  >
                    Generate Workflow <ChevronRight className="ml-2" size={20} />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* State: GENERATING */}
        {appState === AppState.GENERATING && (
          <div className="flex flex-col items-center justify-center py-32 animate-fade-in-up">
            <div className="relative mb-8">
              <div className="absolute inset-0 bg-indigo-500 blur-3xl opacity-20 rounded-full"></div>
              <div className="relative bg-slate-900 p-6 rounded-2xl border border-indigo-500/30 shadow-[0_0_30px_rgba(99,102,241,0.2)]">
                <Sparkles className="text-indigo-400 animate-pulse" size={48} />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Architecting your workflow...</h2>
            <p className="text-slate-400 text-center max-w-md">
              Analyzing industry standards, identifying tools, and mapping out the optimal critical path for your request.
            </p>
          </div>
        )}

        {/* State: ERROR */}
        {appState === AppState.ERROR && (
          <div className="max-w-lg mx-auto py-20 text-center animate-fade-in-up">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-500/10 mb-6">
              <AlertCircle className="text-red-500" size={32} />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Generation Failed</h2>
            <p className="text-slate-400 mb-8">{error}</p>
            <div className="flex gap-4 justify-center">
              <Button onClick={() => setAppState(AppState.INPUT)} variant="secondary">
                Edit Request
              </Button>
              <Button onClick={handleGenerate} variant="primary">
                Try Again
              </Button>
            </div>
          </div>
        )}

        {/* State: RESULT */}
        {appState === AppState.RESULT && workflowData && (
          <WorkflowDisplay 
            data={workflowData} 
            onReset={handleReset} 
            onSave={initiateSaveWorkflow}
            onShare={handleShare}
            isSaved={savedWorkflows.some(w => w.data.title === workflowData.title && w.data.industry === workflowData.industry)}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 py-12 mt-auto no-print">
         <div className="max-w-7xl mx-auto px-4 text-center text-slate-600 text-sm">
           <p>&copy; {new Date().getFullYear()} Cann.on.ai Studios. Powered by Gemini 2.0 Flash.</p>
         </div>
      </footer>
    </div>
  );
};

export default App;