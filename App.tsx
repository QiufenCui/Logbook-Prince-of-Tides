import React, { useState, useEffect } from 'react';
import { ViewState, SeaServiceEntry, Vessel, User } from './types';
import { getEntries, saveEntry, deleteEntry, getVessels, saveVessel, deleteVessel, getCurrentUser, loginUser, logoutUser } from './services/storageService';
import { Dashboard } from './components/Dashboard';
import { Logbook } from './components/Logbook';
import { TripTracker } from './components/TripTracker';
import { VesselManager } from './components/VesselManager';
import { AuthLogin } from './components/AuthLogin';
import { LogEntryEditor } from './components/LogEntryEditor';
import { LogEntryViewer } from './components/LogEntryViewer';
import { Anchor, LayoutDashboard, BookOpen, Ship, Timer, Cloud, LogOut } from 'lucide-react';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<ViewState | 'edit-entry' | 'view-entry'>('dashboard');
  const [entries, setEntries] = useState<SeaServiceEntry[]>([]);
  const [vessels, setVessels] = useState<Vessel[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<SeaServiceEntry | null>(null);

  // Initial load
  useEffect(() => {
    const currentUser = getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
      setEntries(getEntries());
      setVessels(getVessels());
    } else {
      setView('login');
    }
  }, []);

  // Simulate Sync Effect
  const triggerSync = () => {
    setIsSyncing(true);
    setTimeout(() => setIsSyncing(false), 2000);
  };

  const handleLogin = (email: string, name: string) => {
    const newUser = loginUser(email, name);
    setUser(newUser);
    setEntries(getEntries()); 
    setVessels(getVessels());
    setView('dashboard');
  };

  const handleLogout = () => {
    logoutUser();
    setUser(null);
    setView('login');
  };

  const handleNavigate = (target: ViewState) => {
    if (view === 'edit-entry') {
      if (!window.confirm("You are currently editing a log. Unsaved changes will be lost if you leave this page. Do you want to continue?")) {
        return;
      }
    }
    setView(target);
  };

  const handleSaveEntry = (entry: SeaServiceEntry) => {
    const updatedEntries = saveEntry(entry);
    setEntries(updatedEntries);
    triggerSync();
    setSelectedEntry(null);
    setView('logbook');
  };

  const handleDeleteEntry = (id: string) => {
    if(window.confirm('Are you sure you want to delete this log entry? This action cannot be undone.')) {
        const newEntries = deleteEntry(id);
        setEntries(newEntries);
        triggerSync();
    }
  };

  const handleEditEntry = (entry: SeaServiceEntry) => {
    setSelectedEntry(entry);
    setView('edit-entry');
  };

  const handleViewEntry = (entry: SeaServiceEntry) => {
    setSelectedEntry(entry);
    setView('view-entry');
  };

  const handleSaveVessel = (vessel: Vessel) => {
    const updated = saveVessel(vessel);
    setVessels(updated);
    triggerSync();
  };

  const handleDeleteVessel = (id: string) => {
    if(confirm('Delete this vessel?')) {
      const updated = deleteVessel(id);
      setVessels(updated);
      triggerSync();
    }
  };

  if (!user || view === 'login') {
    return <AuthLogin onLogin={handleLogin} />;
  }

  // Sidebar Item Component
  const NavItem = ({ active, label, icon, target }: { active: boolean, label: string, icon: React.ReactNode, target: ViewState }) => (
    <button
      onClick={() => handleNavigate(target)}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-sm font-medium
        ${active ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
    >
      {icon}
      {label}
    </button>
  );

  // Mobile Bottom Nav Item
  const MobileNavItem = ({ active, label, icon, target }: { active: boolean, label: string, icon: React.ReactNode, target: ViewState }) => (
    <button 
      onClick={() => handleNavigate(target)} 
      className={`flex flex-col items-center justify-center p-2 rounded-lg transition-colors ${active ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
    >
      <div className={`${active ? 'bg-blue-50' : ''} p-1 rounded-md`}>
        {React.cloneElement(icon as React.ReactElement, { size: 24 })}
      </div>
      <span className="text-[10px] mt-1 font-medium">{label}</span>
    </button>
  );

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
      
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-slate-900 flex-shrink-0 flex-col h-full">
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="bg-blue-500 p-2 rounded-lg">
            <Anchor className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-white font-bold tracking-tight">Logbook</h1>
            <p className="text-slate-400 text-xs truncate w-32">Hi, {user.name}</p>
          </div>
        </div>
        
        <nav className="p-4 space-y-2 flex-1">
          <NavItem active={view === 'dashboard'} label="Dashboard" icon={<LayoutDashboard size={20} />} target="dashboard" />
          <NavItem active={view === 'tracker'} label="Trip Tracker" icon={<Timer size={20} />} target="tracker" />
          <NavItem active={view === 'logbook'} label="Logbook" icon={<BookOpen size={20} />} target="logbook" />
          <NavItem active={view === 'vessels'} label="Vessels" icon={<Ship size={20} />} target="vessels" />
        </nav>

        <div className="p-4 border-t border-slate-800">
           <button onClick={handleLogout} className="flex items-center gap-2 text-slate-400 text-sm hover:text-white">
             <LogOut size={16} /> Sign Out
           </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        
        {/* Mobile Header */}
        <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-10 shrink-0 h-16">
          <div className="flex items-center gap-3 md:hidden">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <Anchor className="text-white" size={20} />
            </div>
            <h1 className="font-bold text-slate-900 text-lg">Logbook</h1>
          </div>

          <div className="hidden md:flex items-center gap-2">
            {/* Desktop header spacer */}
          </div>

          {/* Sync Status / User Profile */}
          <div className="flex items-center gap-3">
             <div className={`flex items-center gap-1 text-xs ${isSyncing ? 'text-blue-500 animate-pulse' : 'text-slate-400'}`}>
                <Cloud size={16} />
                <span className="hidden sm:inline">{isSyncing ? 'Syncing...' : 'Synced'}</span>
             </div>
             <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold border border-slate-300 md:hidden" onClick={handleLogout}>
               {user.name.charAt(0)}
             </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-4 md:p-8 pb-24 md:pb-8">
          <div className="max-w-5xl mx-auto">
            {view === 'dashboard' && <Dashboard entries={entries} onNavigate={setView} />}
            {view === 'logbook' && <Logbook entries={entries} onDelete={handleDeleteEntry} onEdit={handleEditEntry} onView={handleViewEntry} />}
            {view === 'tracker' && <TripTracker vessels={vessels} onSave={handleSaveEntry} userId={user.id} />}
            {view === 'vessels' && <VesselManager vessels={vessels} onSave={handleSaveVessel} onDelete={handleDeleteVessel} />}
            
            {view === 'edit-entry' && selectedEntry && (
              <LogEntryEditor 
                entry={selectedEntry} 
                onSave={handleSaveEntry} 
                onCancel={() => setView('logbook')} 
              />
            )}

            {view === 'view-entry' && selectedEntry && (
              <LogEntryViewer 
                entry={selectedEntry} 
                onBack={() => setView('logbook')} 
              />
            )}
          </div>
        </main>

        {/* Mobile Bottom Navigation */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around items-end pb-safe pt-2 px-2 z-20 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] h-[80px] pb-4">
          <MobileNavItem active={view === 'dashboard'} label="Home" icon={<LayoutDashboard />} target="dashboard" />
          <MobileNavItem active={view === 'vessels'} label="Vessels" icon={<Ship />} target="vessels" />
          
          <div className="relative -top-5">
            <button 
              onClick={() => handleNavigate('tracker')}
              className="bg-blue-600 text-white rounded-full p-4 shadow-lg border-4 border-slate-50 flex items-center justify-center transform active:scale-95 transition-transform"
            >
              <Timer size={24} />
            </button>
          </div>

          <MobileNavItem active={view === 'logbook'} label="Logbook" icon={<BookOpen />} target="logbook" />
          <MobileNavItem active={false} label="Sync" icon={<Cloud />} target="dashboard" /> {/* Visual only for symmetry */}
        </nav>
      </div>
    </div>
  );
};

export default App;