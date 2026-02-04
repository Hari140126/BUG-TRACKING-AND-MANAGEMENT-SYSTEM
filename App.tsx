
import React, { useState, useEffect, useMemo } from 'react';
import { User, UserRole, Bug, BugPriority, BugStatus } from './types';
import { MOCK_USERS, INITIAL_BUGS } from './constants';
import BugTable from './components/BugTable';
import BugModal from './components/BugModal';
import LoginPage from './components/LoginPage';

const App: React.FC = () => {
  // Persistence layers
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('bt_users');
    return saved ? JSON.parse(saved) : MOCK_USERS;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('bt_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [bugs, setBugs] = useState<Bug[]>(() => {
    const saved = localStorage.getItem('bt_bugs');
    return saved ? JSON.parse(saved) : INITIAL_BUGS;
  });

  const [activeTab, setActiveTab] = useState<'all' | 'my-tasks' | 'admin'>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => localStorage.setItem('bt_users', JSON.stringify(users)), [users]);
  useEffect(() => localStorage.setItem('bt_current_user', JSON.stringify(currentUser)), [currentUser]);
  useEffect(() => localStorage.setItem('bt_bugs', JSON.stringify(bugs)), [bugs]);

  const handleSignup = (name: string, password?: string) => {
    const newUser: User = {
      id: Date.now(),
      fullName: name,
      role: UserRole.TESTER, // Default pending role
      designation: 'Unassigned',
      password: password || 'password123',
      isApproved: false,
      createdAt: new Date().toISOString()
    };
    setUsers([...users, newUser]);
  };

  const handleApprove = (userId: number, role: UserRole, designation?: string) => {
    setUsers(users.map(u => u.id === userId ? { 
      ...u, 
      isApproved: true, 
      role, 
      designation: designation || (role === UserRole.TESTER ? 'Standard Tester' : 'General Developer') 
    } : u));
  };

  const handleUpdateUserRole = (userId: number, role: UserRole, designation: string) => {
    setUsers(users.map(u => u.id === userId ? { ...u, role, designation } : u));
  };

  const handleDeleteUser = (userId: number) => {
    setUsers(users.filter(u => u.id !== userId));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setActiveTab('all');
  };

  // UI States
  if (!currentUser) {
    return <LoginPage users={users} onLogin={setCurrentUser} onSignup={handleSignup} />;
  }

  if (!currentUser.isApproved && currentUser.role !== UserRole.ADMIN) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-10 text-center">
        <div className="w-24 h-24 bg-amber-100 rounded-3xl flex items-center justify-center text-amber-600 mb-6 animate-bounce">
          <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h2 className="text-3xl font-black text-slate-900 mb-2">Awaiting Approval</h2>
        <p className="text-slate-500 max-w-sm mb-8 font-medium">Hello {currentUser.fullName}! Your account has been registered but requires an Administrator's approval before you can access the tracker.</p>
        <button onClick={handleLogout} className="px-8 py-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-all">Back to Login</button>
      </div>
    );
  }

  const developers = users.filter(u => u.role === UserRole.DEVELOPER && u.isApproved);
  
  const filteredBugs = bugs.filter(b => {
    if (activeTab === 'my-tasks') return b.developerId === currentUser.id;
    return true;
  });

  const handleReportBug = (data: any) => {
    const newBug: Bug = {
      id: bugs.length + 1,
      ...data,
      status: BugStatus.OPEN,
      createdAt: new Date().toISOString(),
      testerId: currentUser.id,
      testerName: currentUser.fullName,
      developerId: null
    };
    setBugs([newBug, ...bugs]);
  };

  const stats = {
    total: bugs.length,
    critical: bugs.filter(b => b.priority === BugPriority.HIGH).length,
    active: bugs.filter(b => b.status === BugStatus.ASSIGNED).length,
    resolved: bugs.filter(b => b.status === BugStatus.RESOLVED).length,
  };

  return (
    <div className="flex min-h-screen">
      <aside className="w-72 bg-white border-r border-slate-200 flex flex-col sticky top-0 h-screen z-50">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-xl shadow-indigo-200 rotate-3">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900 leading-none">Bug Tracking System</h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">SQLite Secured</p>
            </div>
          </div>

          <nav className="space-y-2">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-4 mb-4">Navigation</p>
            <button 
              onClick={() => setActiveTab('all')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'all' ? 'sidebar-item-active' : 'text-slate-500 hover:bg-slate-50'}`}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2z" />
              </svg>
              All Reports
            </button>
            {currentUser.role !== UserRole.ADMIN && (
              <button 
                onClick={() => { setActiveTab('my-tasks'); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'my-tasks' ? 'sidebar-item-active' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
                </svg>
                My Tasks
              </button>
            )}
            {currentUser.role === UserRole.ADMIN && (
              <button 
                onClick={() => { setActiveTab('admin'); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === 'admin' ? 'sidebar-item-active' : 'text-slate-500 hover:bg-slate-50'}`}
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                User Management
              </button>
            )}
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-slate-100">
          <div className="bg-slate-50 rounded-2xl p-4">
             <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center font-black text-indigo-600">
                   {currentUser.fullName[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{currentUser.fullName}</p>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">
                    {currentUser.role}
                  </p>
                  <p className="text-[8px] font-medium text-slate-500 mt-0.5 italic">{currentUser.designation}</p>
                </div>
             </div>
             <button 
               onClick={handleLogout}
               className="w-full py-2 bg-white border border-slate-200 rounded-lg text-[10px] font-black uppercase tracking-widest text-rose-500 hover:bg-rose-50 hover:border-rose-100 transition-all"
             >
               Sign Out
             </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 p-10 max-w-6xl mx-auto custom-scrollbar overflow-y-auto">
        <header className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight capitalize">
              {activeTab === 'admin' ? 'Administrative Control' : `${activeTab.replace('-', ' ')} view`}
            </h2>
            <p className="text-slate-500 font-medium mt-1">Authorized Access: {currentUser.fullName}</p>
          </div>

          {currentUser.role === UserRole.TESTER && activeTab !== 'admin' && (
            <button 
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-xl shadow-indigo-100 flex items-center gap-2 transition-all transform active:scale-95"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              New Incident
            </button>
          )}
        </header>

        {activeTab !== 'admin' ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
              {[
                { label: 'Total Bugs', value: stats.total, color: 'indigo', icon: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
                { label: 'Critical', value: stats.critical, color: 'rose', icon: 'M12 9v2m0 4h.01' },
                { label: 'In Progress', value: stats.active, color: 'amber', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
                { label: 'Resolved', value: stats.resolved, color: 'emerald', icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
              ].map((stat) => (
                <div key={stat.label} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden group">
                  <div className={`absolute top-0 right-0 w-24 h-24 bg-${stat.color}-50 rounded-full -mr-8 -mt-8 transition-transform group-hover:scale-110`} />
                  <div className="relative z-10">
                    <div className={`w-10 h-10 rounded-xl bg-${stat.color}-100 flex items-center justify-center text-${stat.color}-600 mb-4`}>
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={stat.icon} />
                      </svg>
                    </div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
                    <p className="text-3xl font-black text-slate-900 mt-1">{stat.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <section className="animate-pop">
              <BugTable 
                bugs={filteredBugs} 
                currentUser={currentUser} 
                developers={developers}
                onResolve={(id) => setBugs(bugs.map(b => b.id === id ? { ...b, status: BugStatus.RESOLVED } : b))}
                onAssign={(id, devId) => {
                   const dev = developers.find(d => d.id === devId);
                   setBugs(bugs.map(b => b.id === id ? { ...b, developerId: devId, developerName: dev?.fullName, status: BugStatus.ASSIGNED } : b));
                }}
              />
            </section>
          </>
        ) : (
          <div className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-xl animate-pop">
            <div className="p-10 border-b border-slate-100">
              <h3 className="text-xl font-black text-slate-900">System User Directory</h3>
              <p className="text-sm font-medium text-slate-500">Manage individual roles and designations for all staff.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50/50">
                    <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Staff Member</th>
                    <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Base Role</th>
                    <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Individual Role / Designation</th>
                    <th className="px-10 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.filter(u => u.role !== UserRole.ADMIN).map(user => (
                    <tr key={user.id} className="group hover:bg-slate-50 transition-all">
                      <td className="px-10 py-6">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center font-black text-indigo-600">
                              {user.fullName[0]}
                           </div>
                           <div>
                              <p className="text-sm font-bold text-slate-900">{user.fullName}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                {!user.isApproved && (
                                  <span className="px-2 py-0.5 bg-amber-50 text-amber-600 text-[8px] font-black uppercase tracking-widest rounded-md border border-amber-100">Pending</span>
                                )}
                              </div>
                           </div>
                        </div>
                      </td>
                      <td className="px-10 py-6">
                        <select 
                          value={user.role}
                          onChange={(e) => handleUpdateUserRole(user.id, e.target.value as UserRole, user.designation || '')}
                          className="bg-transparent border-none text-xs font-bold text-slate-600 focus:ring-0 cursor-pointer hover:text-indigo-600"
                        >
                          <option value={UserRole.TESTER}>Tester</option>
                          <option value={UserRole.DEVELOPER}>Developer</option>
                        </select>
                      </td>
                      <td className="px-10 py-6">
                        <input 
                          type="text"
                          value={user.designation}
                          placeholder="e.g. Backend Dev"
                          onChange={(e) => handleUpdateUserRole(user.id, user.role, e.target.value)}
                          className="w-full max-w-[200px] px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all"
                        />
                      </td>
                      <td className="px-10 py-6 text-right space-x-2">
                        {!user.isApproved ? (
                          <div className="inline-flex gap-2">
                            <button 
                              onClick={() => handleApprove(user.id, user.role, user.designation)}
                              className="px-4 py-2 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-indigo-700 shadow-md shadow-indigo-100"
                            >
                              Approve
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mr-4">Active</span>
                        )}
                        <button 
                          onClick={() => handleDeleteUser(user.id)}
                          className="p-2 text-slate-300 hover:text-rose-500 transition-colors"
                        >
                           <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                           </svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      <BugModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={handleReportBug}
        currentUser={currentUser}
      />
    </div>
  );
};

export default App;
