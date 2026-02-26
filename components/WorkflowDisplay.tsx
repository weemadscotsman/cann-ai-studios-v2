import React from 'react';
import { WorkflowData } from '../types';
import { Clock, Users, Wrench, CheckCircle2, Download, Printer, Target, TrendingUp, ShieldAlert, FileText, Share2, Save, DollarSign, AlertTriangle, Briefcase, Coins, ArrowDown } from 'lucide-react';
import { Button } from './Button';

interface WorkflowDisplayProps {
  data: WorkflowData;
  onReset: () => void;
  onSave: () => void;
  onShare: () => void;
  isSaved?: boolean;
}

export const WorkflowDisplay: React.FC<WorkflowDisplayProps> = ({ data, onReset, onSave, onShare, isSaved }) => {
  
  const handleDownload = () => {
    // Generate Markdown content
    let md = `# ${data.title}\n\n`;
    md += `**Industry:** ${data.industry} | **Difficulty:** ${data.difficulty} | **Duration:** ${data.totalDuration} | **Budget:** ${data.budget}\n\n`;
    md += `## Executive Summary\n${data.executiveSummary}\n\n`;
    md += `## Commercial Strategy\n**Monetization:** ${data.monetizationStrategy}\n**ROI Timeline:** ${data.profitabilityTimeframe}\n\n`;
    
    md += `## Strategic Objectives\n`;
    data.keyObjectives?.forEach(obj => md += `- ${obj}\n`);
    md += `\n## Key Performance Indicators (KPIs)\n`;
    data.kpis?.forEach(kpi => md += `- ${kpi}\n`);
    
    md += `\n## Risk Management\n`;
    data.risks?.forEach(r => md += `- **Risk:** ${r.risk}\n  **Mitigation:** ${r.mitigation}\n`);
    
    md += `\n## Team Structure\n`;
    data.roles?.forEach(role => {
      md += `### ${role.title} (${role.count})\n`;
      md += `*${role.description}*\n`;
      role.responsibilities?.forEach(resp => md += `- ${resp}\n`);
      md += `\n`;
    });
    
    md += `\n## Execution Plan\n`;
    data.steps?.forEach((step, idx) => {
      md += `### ${idx + 1}. ${step.title}\n`;
      md += `**Owner:** ${step.role} | **Time:** ${step.estimatedTime} | **Cost:** ${step.estimatedCost}\n\n`;
      md += `${step.description}\n\n`;
      md += `**Tools:** ${step.tools?.join(', ')}\n\n`;
      md += `**Checklist:**\n`;
      step.checklist?.forEach(item => md += `- [ ] ${item}\n`);
      md += `\n---\n\n`;
    });

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.title.replace(/\s+/g, '_')}_Plan.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (!data) return null;

  return (
    <div className="w-full max-w-6xl mx-auto pb-20 animate-fade-in-up print:pb-0 print:max-w-none">
      
      {/* Header Actions - Hidden in Print */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 print:hidden">
         <Button variant="ghost" onClick={onReset} className="text-slate-400 pl-0 hover:pl-2 transition-all">
           &larr; Back to Dashboard
         </Button>
         <div className="flex flex-wrap gap-3">
             <Button variant="outline" size="sm" onClick={onShare}>
               <Share2 size={16} className="mr-2" />
               Share Link
             </Button>
             <Button variant="outline" size="sm" onClick={onSave} disabled={isSaved}>
               <Save size={16} className="mr-2" />
               {isSaved ? 'Saved' : 'Save to Library'}
             </Button>
             <Button variant="outline" size="sm" onClick={() => window.print()}>
               <Printer size={16} className="mr-2" />
               Print
             </Button>
             <Button variant="primary" size="sm" onClick={handleDownload}>
               <FileText size={16} className="mr-2" />
               Download MD
             </Button>
         </div>
      </div>

      {/* Document Container */}
      <div className="bg-white text-slate-900 rounded-xl shadow-2xl overflow-hidden print:shadow-none print:rounded-none">
        
        {/* Cover Page Header */}
        <div className="bg-slate-900 text-white p-8 md:p-12 print:bg-white print:text-black print:p-0 print:border-b-2 print:border-black">
          <div className="flex items-center gap-3 mb-4 print:hidden">
            <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold uppercase tracking-wider border border-indigo-500/30">
              {data.industry}
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-700 text-slate-300 text-xs font-bold uppercase tracking-wider border border-slate-600">
              {data.difficulty}
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight leading-tight">{data.title}</h1>
          
          {/* High Level Metrics Bar */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 p-4 bg-slate-800/50 rounded-lg border border-slate-700 print:bg-white print:border-t print:border-b print:border-black print:rounded-none">
            <div className="flex flex-col">
               <span className="text-slate-400 text-xs uppercase tracking-wider mb-1">Total Duration</span>
               <span className="font-mono text-white text-lg font-semibold print:text-black">{data.totalDuration}</span>
            </div>
            <div className="flex flex-col">
               <span className="text-slate-400 text-xs uppercase tracking-wider mb-1">Est. Budget</span>
               <span className="font-mono text-white text-lg font-semibold print:text-black">{data.budget}</span>
            </div>
            <div className="flex flex-col">
               <span className="text-slate-400 text-xs uppercase tracking-wider mb-1">Team Size</span>
               <span className="font-mono text-white text-lg font-semibold print:text-black">{data.roles?.length || 0} Roles</span>
            </div>
            <div className="flex flex-col">
               <span className="text-slate-400 text-xs uppercase tracking-wider mb-1">Complexity</span>
               <span className="font-mono text-white text-lg font-semibold print:text-black">{data.steps?.length || 0} Phases</span>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-8 md:p-12 space-y-12">

          {/* 1. Strategy & Commercials */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
             <div className="lg:col-span-2">
                <h2 className="text-2xl font-bold text-slate-900 border-b-2 border-slate-200 pb-2 mb-4">1. Executive Summary</h2>
                <p className="text-lg leading-relaxed text-slate-700 whitespace-pre-line">{data.executiveSummary}</p>
             </div>
             <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100 print:border-black print:bg-white">
                <h3 className="flex items-center gap-2 text-lg font-bold text-indigo-900 mb-4">
                  <Coins className="text-indigo-600" /> Commercial Viability
                </h3>
                <div className="space-y-4">
                   <div>
                      <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Monetization Strategy</div>
                      <p className="text-sm font-medium text-indigo-950">{data.monetizationStrategy || "Efficiency Gain & Cost Reduction"}</p>
                   </div>
                   <div>
                      <div className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">ROI / Profitability</div>
                      <p className="text-sm font-medium text-indigo-950">{data.profitabilityTimeframe || "Variable based on execution"}</p>
                   </div>
                </div>
             </div>
          </div>

          {/* 2. Objectives & KPIs */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-8 print:block print:space-y-6">
             <div className="print:break-inside-avoid">
                <h3 className="flex items-center gap-2 text-xl font-bold text-slate-900 mb-4">
                  <Target className="text-indigo-600" /> Key Objectives
                </h3>
                <ul className="space-y-3">
                  {data.keyObjectives?.map((obj, i) => (
                    <li key={i} className="flex items-start gap-2 text-slate-700">
                      <CheckCircle2 size={18} className="text-green-600 mt-1 shrink-0" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
             </div>
             <div className="print:break-inside-avoid">
                <h3 className="flex items-center gap-2 text-xl font-bold text-slate-900 mb-4">
                  <TrendingUp className="text-indigo-600" /> Success Metrics (KPIs)
                </h3>
                <ul className="space-y-3">
                  {data.kpis?.map((kpi, i) => (
                    <li key={i} className="flex items-start gap-2 text-slate-700">
                      <div className="h-2 w-2 rounded-full bg-indigo-600 mt-2 shrink-0"></div>
                      <span className="font-medium">{kpi}</span>
                    </li>
                  ))}
                </ul>
             </div>
          </section>

          {/* 3. Risks */}
          <section className="print:break-inside-avoid">
             <h3 className="flex items-center gap-2 text-xl font-bold text-slate-900 mb-6">
               <ShieldAlert className="text-red-600" /> Risk Management
             </h3>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
               {data.risks?.map((risk, i) => (
                 <div key={i} className="flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow print:shadow-none print:border-slate-300 print:break-inside-avoid">
                    <div className="bg-red-50 p-4 border-b border-red-100 flex items-start gap-3">
                        <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={20} />
                        <h4 className="font-semibold text-red-900 leading-tight">{risk.risk}</h4>
                    </div>
                    <div className="p-4 bg-slate-50/50 flex-grow">
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Mitigation Strategy</div>
                        <p className="text-sm text-slate-700">{risk.mitigation}</p>
                    </div>
                 </div>
               ))}
             </div>
          </section>

          {/* 4. Team Structure */}
          <section className="print:break-inside-avoid">
             <h2 className="text-2xl font-bold text-slate-900 border-b-2 border-slate-200 pb-2 mb-6">2. Team Resources</h2>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {data.roles?.map((role, i) => (
                  <div key={i} className="border border-slate-200 rounded-lg p-5 bg-slate-50 print:break-inside-avoid">
                    <div className="flex justify-between items-start mb-3">
                       <div>
                           <h4 className="font-bold text-lg text-slate-800">{role.title}</h4>
                           <p className="text-sm text-slate-500 italic mt-1">{role.description}</p>
                       </div>
                       <span className="bg-indigo-100 text-indigo-800 text-xs font-bold px-2 py-1 rounded shrink-0 ml-2">{role.count}</span>
                    </div>
                    <div className="border-t border-slate-200 pt-3 mt-2">
                        <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Key Responsibilities</h5>
                        <ul className="text-sm text-slate-600 space-y-1">
                        {role.responsibilities?.map((resp, j) => (
                            <li key={j} className="flex items-start gap-2">
                            <span className="text-slate-400">•</span> {resp}
                            </li>
                        ))}
                        </ul>
                    </div>
                  </div>
                ))}
             </div>
          </section>

          {/* 5. Execution Plan (Visual Timeline) */}
          <section>
            <h2 className="text-2xl font-bold text-slate-900 border-b-2 border-slate-200 pb-2 mb-8 print:break-before-page">3. Execution Critical Path</h2>
            
            <div className="space-y-0">
              {data.steps?.map((step, index) => (
                <div key={step.id || index} className="relative pl-8 md:pl-0 print:pl-0 print:break-inside-avoid group">
                  
                  {/* Timeline Connecting Line (Desktop) */}
                  {index !== (data.steps?.length || 0) - 1 && (
                     <div className="hidden md:block absolute left-[8.333%] top-14 bottom-[-4rem] w-0.5 bg-indigo-100 z-0 print:hidden"></div>
                  )}

                  {/* Step Container */}
                  <div className="flex flex-col md:flex-row gap-6 relative z-10">
                    
                    {/* Number & Role Column */}
                    <div className="md:w-1/6 flex flex-col items-center md:items-end text-center md:text-right pr-6 print:w-auto print:mb-2 print:pr-0 print:items-start">
                       <div className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-lg mb-2 border-4 border-white print:border print:border-black print:text-black print:bg-white print:shadow-none print:w-10 print:h-10">
                         {index + 1}
                       </div>
                       <div className="hidden md:block">
                           <div className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-0.5">Owner</div>
                           <div className="text-sm font-semibold text-slate-700">{step.role}</div>
                           <div className="mt-2 text-xs font-medium text-slate-400 bg-slate-50 px-2 py-1 rounded-full inline-block">{step.estimatedTime}</div>
                       </div>
                    </div>

                    {/* Content Column */}
                    <div className="md:w-5/6 bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow mb-8 print:shadow-none print:border-black print:p-0 print:border-0 print:mb-8">
                       <div className="flex flex-col md:flex-row md:justify-between md:items-start mb-4 gap-2">
                          <div>
                              <h3 className="text-xl font-bold text-slate-900">{step.title}</h3>
                              {/* Mobile Only Metadata */}
                              <div className="md:hidden flex gap-2 mt-2">
                                <span className="inline-flex items-center text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                                    <Users size={12} className="mr-1" /> {step.role}
                                </span>
                                <span className="inline-flex items-center text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                                    <Clock size={12} className="mr-1" /> {step.estimatedTime}
                                </span>
                              </div>
                          </div>
                          <div className="flex gap-2">
                            <span className="inline-flex items-center text-sm font-medium text-slate-500 bg-emerald-50 text-emerald-700 border border-emerald-100 px-3 py-1 rounded-full print:border-slate-300 print:text-slate-600">
                                <DollarSign size={14} className="mr-1.5" /> {step.estimatedCost}
                            </span>
                          </div>
                       </div>
                       
                       <p className="text-slate-700 mb-6 leading-relaxed">
                         {step.description}
                       </p>

                       {/* Tools & Checklist Grid */}
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 rounded-lg p-5 border border-slate-100 print:bg-white print:border-0 print:p-0">
                          
                          {/* Checklist */}
                          <div>
                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                              <CheckCircle2 size={14} /> Action Checklist
                            </h4>
                            <ul className="space-y-2">
                              {step.checklist?.map((item, k) => (
                                <li key={k} className="flex items-start gap-2 text-sm text-slate-700">
                                  <div className="mt-1 h-4 w-4 rounded border border-slate-300 bg-white flex items-center justify-center shadow-sm print:border-black"></div>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Tools */}
                          <div>
                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                              <Wrench size={14} /> Tools & Resources
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {step.tools?.map((tool, t) => (
                                <span key={t} className="text-xs bg-white border border-slate-200 text-slate-700 px-2 py-1 rounded font-medium shadow-sm print:shadow-none print:border-slate-400">
                                  {tool}
                                </span>
                              ))}
                            </div>
                          </div>

                       </div>
                    </div>

                  </div>
                </div>
              ))}
              
              {/* End Node */}
              <div className="hidden md:flex flex-row gap-6">
                 <div className="w-1/6 flex justify-end pr-6">
                    <div className="w-12 h-12 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-lg border-4 border-white z-10">
                        <ArrowDown size={20} />
                    </div>
                 </div>
                 <div className="w-5/6 pt-3">
                    <span className="text-slate-400 text-sm font-semibold uppercase tracking-wider">Deployment Complete</span>
                 </div>
              </div>

            </div>
          </section>

          {/* Sign off area for print */}
          <section className="hidden print:block mt-12 pt-12 border-t-2 border-slate-200 break-inside-avoid">
             <div className="flex justify-between">
                <div className="w-1/3 border-t border-black pt-2">
                  <p className="text-sm font-bold">Approved By</p>
                </div>
                <div className="w-1/3 border-t border-black pt-2">
                  <p className="text-sm font-bold">Date</p>
                </div>
             </div>
             <p className="text-center text-xs text-slate-500 mt-8">Generated by Cann.on.ai Studios FlowArchitect</p>
          </section>

        </div>
      </div>
      
      <div className="mt-12 text-center print:hidden">
         <Button onClick={onReset} variant="outline" size="lg" className="border-slate-700 text-slate-300 hover:bg-slate-800">
           Create Another Plan
         </Button>
      </div>
    </div>
  );
};