
import React, { useState } from 'react';
import { BugPriority, User } from '../types';

interface BugModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (bug: { title: string; description: string; priority: BugPriority }) => void;
  currentUser: User;
}

const BugModal: React.FC<BugModalProps> = ({ isOpen, onClose, onSubmit, currentUser }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<BugPriority>(BugPriority.MEDIUM);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) return;
    onSubmit({ title, description, priority });
    setTitle('');
    setDescription('');
    setPriority(BugPriority.MEDIUM);
    onClose();
  };

  const priorityConfigs = {
    [BugPriority.LOW]: 'border-emerald-200 text-emerald-600 hover:bg-emerald-50 active:bg-emerald-100',
    [BugPriority.MEDIUM]: 'border-amber-200 text-amber-600 hover:bg-amber-50 active:bg-amber-100',
    [BugPriority.HIGH]: 'border-rose-200 text-rose-600 hover:bg-rose-50 active:bg-rose-100',
  };

  const priorityActiveConfigs = {
    [BugPriority.LOW]: 'bg-emerald-600 border-emerald-600 text-white shadow-emerald-200',
    [BugPriority.MEDIUM]: 'bg-amber-600 border-amber-600 text-white shadow-amber-200',
    [BugPriority.HIGH]: 'bg-rose-600 border-rose-600 text-white shadow-rose-200',
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden animate-pop">
        <div className="px-10 py-8 bg-slate-50/50 flex justify-between items-center border-b border-slate-100">
          <div>
            <h3 className="text-2xl font-black text-slate-900 tracking-tight">Report Incident</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Tester Workflow</p>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white border border-slate-200 text-slate-400 hover:text-rose-500 hover:border-rose-100 transition-all shadow-sm"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-10 space-y-8">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Subject</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Brief summary of the issue..."
              className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-900 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-300"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Observations</label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What steps did you take to find this?..."
              className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-900 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all resize-none placeholder:text-slate-300"
            />
          </div>

          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 text-center block">Urgency Level</label>
            <div className="grid grid-cols-3 gap-4">
              {Object.values(BugPriority).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`py-3 px-4 text-[10px] font-black uppercase tracking-widest rounded-xl border-2 transition-all ${
                    priority === p 
                    ? `${priorityActiveConfigs[p]} shadow-lg transform -translate-y-1` 
                    : `${priorityConfigs[p]} bg-white`
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 flex gap-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-4 px-6 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black uppercase tracking-widest rounded-2xl transition-all"
            >
              Discard
            </button>
            <button
              type="submit"
              className="flex-1 py-4 px-6 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black uppercase tracking-widest rounded-2xl shadow-xl shadow-indigo-100 transition-all hover:-translate-y-1 active:translate-y-0"
            >
              Submit Report
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BugModal;
