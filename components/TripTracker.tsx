import React, { useState, useEffect } from 'react';
import { SeaServiceEntry, Vessel, PreTripChecklist, LogBookData, CrewMember } from '../types';
import { Play, Square, ClipboardCheck, MapPin, Ship, Users, Sun, Cloud, CloudRain, CloudLightning, Anchor, Gauge, Compass } from 'lucide-react';
import { saveActiveTrip, getActiveTrip } from '../services/storageService';

interface TripTrackerProps {
  vessels: Vessel[];
  onSave: (entry: SeaServiceEntry) => void;
  userId: string;
}

const EmptyLogBook: LogBookData = {
  voyage: { departureTime: '', departureLocation: '', arrivalLocation: '', coordinates: '', distanceNm: '', courseDeg: '' },
  vesselStatus: { engineHoursStart: '', engineHoursEnd: '', fuelLevel: 100, waterLevel: 100, maintenanceNotes: '' },
  weather: { windSpeed: '', windDirection: '', airTemp: '', waterTemp: '', seaState: 'Calm', skyCondition: 'Clear', swellHeight: '' },
  crew: [],
  events: ''
};

export const TripTracker: React.FC<TripTrackerProps> = ({ vessels, onSave, userId }) => {
  const [phase, setPhase] = useState<'select' | 'checklist' | 'active'>('select');
  const [selectedVesselId, setSelectedVesselId] = useState<string>('');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [activeTab, setActiveTab] = useState<'overview' | 'log' | 'crew' | 'vessel'>('overview');
  
  // Data State
  const [checklist, setChecklist] = useState<PreTripChecklist>({
    engineCheck: false, safetyGear: false, fuelCheck: false,
    electronics: false, weatherForecast: false, crewBriefing: false
  });
  
  const [logData, setLogData] = useState<LogBookData>(EmptyLogBook);
  const [newCrewName, setNewCrewName] = useState('');
  const [newCrewRole, setNewCrewRole] = useState('Crew');

  // Load Active Trip
  useEffect(() => {
    const active = getActiveTrip();
    if (active && active.startTime) {
      setStartTime(new Date(active.startTime).getTime());
      setSelectedVesselId(active.vesselId || '');
      if (active.checklist) setChecklist(active.checklist);
      if (active.logBook) setLogData(active.logBook);
      setPhase('active');
    }
  }, []);

  // Timer & Auto-Save Draft
  useEffect(() => {
    let interval: any;
    if (phase === 'active' && startTime) {
      interval = setInterval(() => {
        setElapsed(Date.now() - startTime);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [phase, startTime]);

  // Persist Data on Change (Debounced ideally, but simple here)
  useEffect(() => {
    if (phase === 'active' && startTime) {
      saveActiveTrip({
        userId,
        vesselId: selectedVesselId,
        startTime: new Date(startTime).toISOString(),
        checklist,
        logBook: logData
      });
    }
  }, [logData, phase, startTime, userId, selectedVesselId, checklist]);

  const handleStartTrip = () => {
    const start = Date.now();
    setStartTime(start);
    setPhase('active');
    // Initialize Voyage
    setLogData(prev => ({
       ...prev, 
       voyage: { ...prev.voyage, departureTime: new Date(start).toLocaleTimeString() }
    }));
  };

  const handleStopTrip = () => {
    if (!startTime) return;
    const endTime = Date.now();
    const durationHours = (endTime - startTime) / (1000 * 60 * 60);
    const vessel = vessels.find(v => v.id === selectedVesselId);

    const entry: SeaServiceEntry = {
      id: Math.random().toString(36).substr(2, 9),
      userId,
      vesselId: selectedVesselId,
      vesselName: vessel ? vessel.name : 'Unknown',
      date: new Date(startTime).toISOString().split('T')[0],
      startTime: new Date(startTime).toISOString(),
      endTime: new Date(endTime).toISOString(),
      hours: parseFloat(durationHours.toFixed(2)),
      location: logData.voyage.departureLocation, // Backward compat
      checklist,
      status: 'Completed',
      evidence: [],
      createdAt: new Date().toISOString(),
      logBook: logData
    };

    onSave(entry);
    saveActiveTrip(null);
    // Reset local state
    setPhase('select');
    setStartTime(null);
    setElapsed(0);
    setLogData(EmptyLogBook);
  };

  const addCrew = () => {
    if (newCrewName) {
      setLogData(prev => ({
        ...prev,
        crew: [...prev.crew, { id: Math.random().toString(36), name: newCrewName, role: newCrewRole }]
      }));
      setNewCrewName('');
    }
  };

  const removeCrew = (id: string) => {
    setLogData(prev => ({
      ...prev,
      crew: prev.crew.filter(c => c.id !== id)
    }));
  };

  const formatTime = (ms: number) => {
    const hours = Math.floor((ms / (1000 * 60 * 60)));
    const minutes = Math.floor((ms / (1000 * 60)) % 60);
    const seconds = Math.floor((ms / 1000) % 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // --- SUB-COMPONENTS FOR TABS ---
  
  const WeatherIconBtn = ({ icon: Icon, label, value, current, onChange }: any) => (
    <button 
      onClick={() => onChange(value)}
      className={`flex flex-col items-center gap-1 p-3 rounded-lg border transition-all ${current === value ? 'bg-blue-50 border-blue-500 text-blue-700' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'}`}
    >
      <Icon size={20} />
      <span className="text-xs font-medium">{label}</span>
    </button>
  );

  if (vessels.length === 0) return <div className="p-8 text-center text-slate-500">Please add a vessel first.</div>;

  return (
    <div className="max-w-4xl mx-auto h-full flex flex-col">
      
      {/* PHASE 1: SELECT */}
      {phase === 'select' && (
        <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200 animate-fade-in">
          <h2 className="text-xl font-bold mb-4">Start New Voyage</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {vessels.map(v => (
              <button
                key={v.id}
                onClick={() => setSelectedVesselId(v.id)}
                className={`flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all ${selectedVesselId === v.id ? 'border-blue-500 bg-blue-50' : 'border-slate-100 hover:border-blue-200'}`}
              >
                <div className="w-16 h-16 bg-slate-200 rounded-lg overflow-hidden shrink-0">
                  {v.imageUrl ? <img src={v.imageUrl} className="w-full h-full object-cover"/> : <div className="w-full h-full flex items-center justify-center"><Ship className="text-slate-400"/></div>}
                </div>
                <div>
                  <div className="font-bold text-slate-800">{v.name}</div>
                  <div className="text-xs text-slate-500">{v.type} • {v.lengthMeters}m</div>
                </div>
              </button>
            ))}
          </div>
          <button disabled={!selectedVesselId} onClick={() => setPhase('checklist')} className="w-full mt-6 bg-blue-600 disabled:bg-slate-300 text-white py-3 rounded-lg font-bold">
            Next: Pre-Start Checks
          </button>
        </div>
      )}

      {/* PHASE 2: CHECKLIST */}
      {phase === 'checklist' && (
        <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200 animate-fade-in">
           <div className="flex items-center gap-2 mb-4 text-slate-800">
            <ClipboardCheck className="text-blue-600" />
            <h2 className="text-xl font-bold">Pre-Trip Checklist</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
             {Object.keys(checklist).map((key) => (
              <label key={key} className="flex items-center gap-3 p-4 border rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
                <input type="checkbox" checked={(checklist as any)[key]} onChange={(e) => setChecklist({...checklist, [key]: e.target.checked})} className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500" />
                <span className="capitalize text-slate-700 font-medium">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
              </label>
            ))}
          </div>
           <div className="flex gap-3 mt-6">
            <button onClick={() => setPhase('select')} className="px-6 py-3 text-slate-600 bg-slate-100 rounded-lg">Back</button>
            <button onClick={handleStartTrip} className="flex-1 bg-green-600 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 shadow-lg shadow-green-200 hover:bg-green-700">
              <Play size={20} fill="currentColor" /> Start Engine & Log
            </button>
          </div>
        </div>
      )}

      {/* PHASE 3: ACTIVE DASHBOARD */}
      {phase === 'active' && (
        <div className="flex flex-col h-full gap-4">
          {/* Header & Timer */}
          <div className="bg-slate-900 text-white p-4 rounded-xl flex items-center justify-between shadow-lg">
             <div className="flex items-center gap-4">
                <div className="bg-slate-800 p-2 rounded-lg hidden sm:block"><Ship size={24} /></div>
                <div>
                   <h2 className="font-bold text-lg leading-tight">{vessels.find(v => v.id === selectedVesselId)?.name}</h2>
                   <p className="text-slate-400 text-xs">Started: {new Date(startTime!).toLocaleTimeString()}</p>
                </div>
             </div>
             <div className="flex items-center gap-4">
                <div className="text-3xl font-mono font-bold tracking-wider text-green-400">{formatTime(elapsed)}</div>
                <button onClick={handleStopTrip} className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition-colors" title="End Trip">
                   <Square size={24} fill="currentColor" />
                </button>
             </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1">
             {[
               {id: 'overview', label: 'Overview', icon: Gauge},
               {id: 'log', label: 'Logbook', icon: ClipboardCheck},
               {id: 'crew', label: 'Crew', icon: Users},
               {id: 'vessel', label: 'Vessel', icon: Anchor}
             ].map(tab => (
               <button 
                key={tab.id} 
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${activeTab === tab.id ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
               >
                 <tab.icon size={16} /> {tab.label}
               </button>
             ))}
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto bg-white rounded-xl shadow-sm border border-slate-200 p-4 md:p-6">
            
            {/* --- OVERVIEW TAB --- */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                 {/* Navigation Data */}
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                       <h3 className="font-semibold text-slate-800 flex items-center gap-2"><MapPin size={18} className="text-blue-500"/> Voyage Data</h3>
                       <div className="grid grid-cols-2 gap-2">
                          <input placeholder="Dep Location" className="input-field" value={logData.voyage.departureLocation} onChange={e => setLogData({...logData, voyage: {...logData.voyage, departureLocation: e.target.value}})} />
                          <input placeholder="Arr Location" className="input-field" value={logData.voyage.arrivalLocation} onChange={e => setLogData({...logData, voyage: {...logData.voyage, arrivalLocation: e.target.value}})} />
                          <input placeholder="Coordinates" className="input-field col-span-2" value={logData.voyage.coordinates} onChange={e => setLogData({...logData, voyage: {...logData.voyage, coordinates: e.target.value}})} />
                       </div>
                    </div>
                    
                    <div className="space-y-3">
                       <h3 className="font-semibold text-slate-800 flex items-center gap-2"><Compass size={18} className="text-orange-500"/> Metrics</h3>
                       <div className="grid grid-cols-3 gap-2">
                          <div className="bg-slate-50 p-2 rounded border text-center">
                             <div className="text-xs text-slate-500">Dist (NM)</div>
                             <input className="w-full bg-transparent text-center font-bold" placeholder="0" value={logData.voyage.distanceNm} onChange={e => setLogData({...logData, voyage: {...logData.voyage, distanceNm: e.target.value}})} />
                          </div>
                          <div className="bg-slate-50 p-2 rounded border text-center">
                             <div className="text-xs text-slate-500">Wind (kts)</div>
                             <input className="w-full bg-transparent text-center font-bold" placeholder="0" value={logData.weather.windSpeed} onChange={e => setLogData({...logData, weather: {...logData.weather, windSpeed: e.target.value}})} />
                          </div>
                           <div className="bg-slate-50 p-2 rounded border text-center">
                             <div className="text-xs text-slate-500">Wind Dir</div>
                             <input className="w-full bg-transparent text-center font-bold" placeholder="-" value={logData.weather.windDirection} onChange={e => setLogData({...logData, weather: {...logData.weather, windDirection: e.target.value}})} />
                          </div>
                       </div>
                    </div>
                 </div>

                 {/* Environmental Icons Dashboard */}
                 <div>
                    <h3 className="font-semibold text-slate-800 mb-3 flex items-center gap-2"><Sun size={18} className="text-yellow-500"/> Conditions</h3>
                    <div className="flex flex-wrap gap-2 mb-4">
                       <WeatherIconBtn icon={Sun} label="Clear" value="Clear" current={logData.weather.skyCondition} onChange={(v:any) => setLogData({...logData, weather: {...logData.weather, skyCondition: v}})} />
                       <WeatherIconBtn icon={Cloud} label="Cloudy" value="Overcast" current={logData.weather.skyCondition} onChange={(v:any) => setLogData({...logData, weather: {...logData.weather, skyCondition: v}})} />
                       <WeatherIconBtn icon={CloudRain} label="Rain" value="Rain" current={logData.weather.skyCondition} onChange={(v:any) => setLogData({...logData, weather: {...logData.weather, skyCondition: v}})} />
                       <WeatherIconBtn icon={CloudLightning} label="Storm" value="Storm" current={logData.weather.skyCondition} onChange={(v:any) => setLogData({...logData, weather: {...logData.weather, skyCondition: v}})} />
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                       <div className="space-y-1">
                          <label className="text-xs text-slate-500">Sea State</label>
                          <select className="input-field w-full" value={logData.weather.seaState} onChange={(e:any) => setLogData({...logData, weather: {...logData.weather, seaState: e.target.value}})}>
                             <option>Calm</option><option>Slight</option><option>Choppy</option><option>Rough</option><option>Very Rough</option>
                          </select>
                       </div>
                        <div className="space-y-1">
                          <label className="text-xs text-slate-500">Swell (m)</label>
                          <input type="number" step="0.1" className="input-field w-full" value={logData.weather.swellHeight} onChange={(e) => setLogData({...logData, weather: {...logData.weather, swellHeight: e.target.value}})} />
                       </div>
                       <div className="space-y-1">
                          <label className="text-xs text-slate-500">Air Temp (°C)</label>
                          <input type="number" className="input-field w-full" value={logData.weather.airTemp} onChange={(e) => setLogData({...logData, weather: {...logData.weather, airTemp: e.target.value}})} />
                       </div>
                       <div className="space-y-1">
                          <label className="text-xs text-slate-500">Water Temp (°C)</label>
                          <input type="number" className="input-field w-full" value={logData.weather.waterTemp} onChange={(e) => setLogData({...logData, weather: {...logData.weather, waterTemp: e.target.value}})} />
                       </div>
                    </div>
                 </div>
              </div>
            )}

            {/* --- LOGBOOK / NARRATIVE TAB --- */}
            {activeTab === 'log' && (
              <div className="h-full flex flex-col">
                 <h3 className="font-semibold text-slate-800 mb-2">Events & Narrative</h3>
                 <textarea 
                    className="flex-1 w-full p-4 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                    placeholder="Log unusual occurrences, advisories, general notes, maintenance issues..."
                    value={logData.events}
                    onChange={e => setLogData({...logData, events: e.target.value})}
                 />
              </div>
            )}

            {/* --- CREW TAB --- */}
            {activeTab === 'crew' && (
              <div className="space-y-4">
                 <h3 className="font-semibold text-slate-800">Crew Manifest</h3>
                 <div className="flex gap-2">
                    <input className="input-field flex-1" placeholder="Name" value={newCrewName} onChange={e => setNewCrewName(e.target.value)} />
                    <select className="input-field" value={newCrewRole} onChange={e => setNewCrewRole(e.target.value)}>
                       <option>Captain</option><option>Crew</option><option>Guest</option><option>Watch Leader</option>
                    </select>
                    <button onClick={addCrew} className="bg-blue-600 text-white px-4 rounded-lg font-medium hover:bg-blue-700">Add</button>
                 </div>
                 <div className="divide-y divide-slate-100 border rounded-lg overflow-hidden">
                    {logData.crew.length === 0 && <div className="p-4 text-center text-slate-400 text-sm">No crew listed</div>}
                    {logData.crew.map(c => (
                       <div key={c.id} className="p-3 bg-white flex justify-between items-center">
                          <div><span className="font-medium text-slate-800">{c.name}</span> <span className="text-xs text-slate-500 ml-2 bg-slate-100 px-2 py-0.5 rounded">{c.role}</span></div>
                          <button onClick={() => removeCrew(c.id)} className="text-red-400 hover:text-red-600 px-2">×</button>
                       </div>
                    ))}
                 </div>
              </div>
            )}

            {/* --- VESSEL TAB --- */}
            {activeTab === 'vessel' && (
               <div className="space-y-6">
                  <h3 className="font-semibold text-slate-800">Vessel Status</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div className="space-y-4">
                        <label className="block text-sm font-medium text-slate-600">Engine Hours</label>
                        <div className="flex gap-2">
                           <input type="number" className="input-field" placeholder="Start" value={logData.vesselStatus.engineHoursStart} onChange={e => setLogData({...logData, vesselStatus: {...logData.vesselStatus, engineHoursStart: e.target.value}})} />
                           <span className="text-slate-400 flex items-center">→</span>
                           <input type="number" className="input-field" placeholder="End" value={logData.vesselStatus.engineHoursEnd} onChange={e => setLogData({...logData, vesselStatus: {...logData.vesselStatus, engineHoursEnd: e.target.value}})} />
                        </div>
                     </div>
                     <div className="space-y-4">
                        <div>
                           <label className="flex justify-between text-sm font-medium text-slate-600 mb-1">
                              Fuel Level <span>{logData.vesselStatus.fuelLevel}%</span>
                           </label>
                           <input type="range" className="w-full accent-blue-600" min="0" max="100" value={logData.vesselStatus.fuelLevel} onChange={e => setLogData({...logData, vesselStatus: {...logData.vesselStatus, fuelLevel: parseInt(e.target.value)}})} />
                        </div>
                        <div>
                           <label className="flex justify-between text-sm font-medium text-slate-600 mb-1">
                              Water Level <span>{logData.vesselStatus.waterLevel}%</span>
                           </label>
                           <input type="range" className="w-full accent-cyan-500" min="0" max="100" value={logData.vesselStatus.waterLevel} onChange={e => setLogData({...logData, vesselStatus: {...logData.vesselStatus, waterLevel: parseInt(e.target.value)}})} />
                        </div>
                     </div>
                  </div>
                  <div>
                     <label className="block text-sm font-medium text-slate-600 mb-1">Maintenance / Repair Notes</label>
                     <textarea 
                        className="input-field w-full h-24" 
                        placeholder="Note any repairs or maintenance required..." 
                        value={logData.vesselStatus.maintenanceNotes}
                        onChange={e => setLogData({...logData, vesselStatus: {...logData.vesselStatus, maintenanceNotes: e.target.value}})}
                     />
                  </div>
               </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        .input-field {
          padding: 0.5rem 0.75rem;
          border: 1px solid #e2e8f0;
          border-radius: 0.5rem;
          font-size: 0.875rem;
          outline: none;
          transition: all 0.2s;
        }
        .input-field:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }
      `}</style>
    </div>
  );
};