
import React from 'react';
import { Bug, BugPriority, BugStatus, UserRole, User } from '../types';

interface BugTableProps {
  bugs: Bug[];
  currentUser: User;
  onResolve: (bugId: number) => void;
  onAssign: (bugId: number, developerId: number) => void;
  developers: User[];
}

const BugTable: React.FC<BugTableProps> = ({ bugs, currentUser, onResolve, onAssign, developers }) => {
  const getPriorityConfig = (priority: BugPriority) => {
    switch (priority) {
      case BugPriority.HIGH: return { bg: 'bg-rose-50', text: 'text-rose-600', dot: 'bg-rose-500' };
      case BugPriority.MEDIUM: return { bg: 'bg-amber-50', text: 'text-amber-600', dot: 'bg-amber-500' };
      case BugPriority.LOW: return { bg: 'bg-emerald-50', text: 'text-emerald-600', dot: 'bg-emerald-500' };
      default: return { bg: 'bg-slate-50', text: 'text-slate-600', dot: 'bg-slate-500' };
    }
  };

  const getStatusBadge = (status: BugStatus) => {
    switch (status) {
      case BugStatus.OPEN: return 'bg-indigo-50 text-indigo-700 border-indigo-100';
      case BugStatus.ASSIGNED: return 'bg-purple-50 text-purple-700 border-purple-100';
      case BugStatus.RESOLVED: return 'bg-emerald-50 text-emerald-700 border-emerald-100';
    }
  };

  return (
    <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden shadow-xl shadow-slate-200/50">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Ref ID</th>
              <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Issue Description</th>
              <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Priority</th>
              <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">State</th>
              <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Assignee</th>
              <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {bugs.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-8 py-24 text-center">
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center">
                      <svg className="w-10 h-10 text-slate-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-slate-800">Clear Skies!</p>
                      <p className="text-sm text-slate-500">No active reports for this view.</p>
                    </div>
                  </div>
                </td>
              </tr>
            ) : (
              bugs.map((bug) => {
                const priority = getPriorityConfig(bug.priority);
                const isAssignedToMe = currentUser.role === UserRole.DEVELOPER && bug.developerId === currentUser.id;
                
                // Logic to show assignment dropdown:
                // 1. Admin can assign/re-assign any bug that isn't resolved.
                // 2. Tester can assign bugs that are currently OPEN.
                const canAssign = (currentUser.role === UserRole.ADMIN && bug.status !== BugStatus.RESOLVED) || 
                                 (currentUser.role === UserRole.TESTER && bug.status === BugStatus.OPEN);

                return (
                  <tr 
                    key={bug.id} 
                    className={`group transition-all hover:bg-slate-50/80 ${isAssignedToMe ? 'bg-indigo-50/20' : ''}`}
                  >
                    <td className="px-8 py-6">
                      <span className="font-black text-slate-400 text-xs">#{bug.id.toString().padStart(4, '0')}</span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="max-w-xs">
                        <p className="text-sm font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors">{bug.title}</p>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-1 font-medium">{bug.description}</p>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg ${priority.bg} ${priority.text} text-[10px] font-black uppercase tracking-wider`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${priority.dot}`} />
                        {bug.priority}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className={`px-3 py-1 rounded-lg border text-[10px] font-black uppercase tracking-wider ${getStatusBadge(bug.status)}`}>
                        {bug.status}
                      </span>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        {bug.developerId ? (
                          <>
                            <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-600 border border-slate-200 shadow-sm">
                              {bug.developerName?.substring(0, 2).toUpperCase()}
                            </div>
                            <div className="flex flex-col">
                                <span className="text-xs font-bold text-slate-700 leading-none">{bug.developerName}</span>
                                {developers.find(d => d.id === bug.developerId)?.designation && (
                                    <span className="text-[9px] text-slate-400 font-medium mt-1">{developers.find(d => d.id === bug.developerId)?.designation}</span>
                                )}
                            </div>
                          </>
                        ) : (
                          <div className="flex items-center gap-2 text-slate-300">
                             <div className="w-8 h-8 rounded-xl border-2 border-dashed border-slate-200 flex items-center justify-center">
                               <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                               </svg>
                             </div>
                             <span className="text-[10px] font-black uppercase tracking-widest italic opacity-60">Unassigned</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className="flex items-center justify-end gap-3">
                        {currentUser.role === UserRole.DEVELOPER && bug.status === BugStatus.ASSIGNED && bug.developerId === currentUser.id && (
                          <button
                            onClick={() => onResolve(bug.id)}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-all shadow-lg shadow-emerald-100 hover:shadow-emerald-200"
                          >
                            Mark Fixed
                          </button>
                        )}
                        {canAssign && (
                          <div className="relative inline-block">
                            <select
                              className="appearance-none text-[10px] font-black uppercase tracking-widest border border-slate-200 rounded-lg pl-3 pr-8 py-2 bg-white text-slate-600 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all cursor-pointer hover:border-indigo-300 shadow-sm min-w-[140px]"
                              onChange={(e) => onAssign(bug.id, Number(e.target.value))}
                              value={bug.developerId || ""}
                            >
                              <option value="" disabled>{currentUser.role === UserRole.ADMIN ? 'Assign To...' : 'Dispatch To...'}</option>
                              {developers.map(dev => (
                                <option key={dev.id} value={dev.id}>{dev.fullName} ({dev.designation || dev.role})</option>
                              ))}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                              </svg>
                            </div>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BugTable;
