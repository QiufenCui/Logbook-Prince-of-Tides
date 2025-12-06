import React from 'react';
import { SeaServiceEntry } from '../types';
import { ArrowLeft, MapPin, Wind, Thermometer, Droplets, User, Anchor, FileText, Ship, Users, Calendar } from 'lucide-react';

interface LogEntryViewerProps {
  entry: SeaServiceEntry;
  onBack: () => void;
}

export const LogEntryViewer: React.FC<LogEntryViewerProps> = ({ entry, onBack }) => {
  const lb = entry.logBook;
  const w = lb?.weather || entry.weather || {};
  const v = lb?.vesselStatus || {};
  
  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-12">
      <div className="flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-2 hover:bg-slate-100 rounded-full text-slate-600 transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
        <div>
           <h1 className="text-2xl font-bold text-slate-900">Log Entry: {entry.date}</h1>
           <p className="text-slate-500">{entry.vesselName} • {entry.hours} Hours</p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden print:shadow-none print:border">
         {/* Top Summary Banner */}
         <div className="bg-slate-50 p-6 border-b border-slate-200 grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
               <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Vessel</div>
               <div className="flex items-center gap-2 font-medium text-slate-800">
                  <Ship size={18} className="text-blue-500" />
                  {entry.vesselName}
               </div>
            </div>
            <div>
               <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Departure</div>
               <div className="flex items-center gap-2 font-medium text-slate-800">
                  <MapPin size={18} className="text-green-500" />
                  {lb?.voyage?.departureLocation || entry.location || 'N/A'}
               </div>
            </div>
            <div>
               <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Arrival</div>
               <div className="flex items-center gap-2 font-medium text-slate-800">
                  <MapPin size={18} className="text-red-500" />
                  {lb?.voyage?.arrivalLocation || 'N/A'}
               </div>
            </div>
            <div>
               <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Duration</div>
               <div className="flex items-center gap-2 font-medium text-slate-800">
                  <Calendar size={18} className="text-purple-500" />
                  {entry.hours.toFixed(1)} Hours
               </div>
            </div>
         </div>

         <div className="p-8 space-y-8">
            {/* Voyage Details */}
            <section>
               <h3 className="text-lg font-bold text-slate-900 border-b pb-2 mb-4 flex items-center gap-2">
                  <FileText className="text-blue-600" size={20} /> Voyage Narrative & Events
               </h3>
               <div className="bg-slate-50 p-4 rounded-lg text-slate-700 italic border border-slate-100 min-h-[100px] whitespace-pre-wrap">
                  {lb?.events || entry.voyageDetails || "No narrative recorded."}
               </div>
               {lb?.voyage?.coordinates && (
                  <div className="mt-4 flex gap-6 text-sm">
                     <div><span className="font-semibold text-slate-700">Coordinates:</span> <span className="text-slate-600 font-mono">{lb.voyage.coordinates}</span></div>
                     <div><span className="font-semibold text-slate-700">Distance:</span> <span className="text-slate-600">{lb.voyage.distanceNm || 0} NM</span></div>
                  </div>
               )}
            </section>

            {/* Environment Conditions */}
            <section>
               <h3 className="text-lg font-bold text-slate-900 border-b pb-2 mb-4 flex items-center gap-2">
                  <Wind className="text-sky-500" size={20} /> Environmental Conditions
               </h3>
               <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white border rounded-lg p-3">
                     <div className="text-xs text-slate-400">Wind</div>
                     <div className="font-medium text-slate-800">{w.windSpeed || '-'} kts {w.windDirection}</div>
                  </div>
                  <div className="bg-white border rounded-lg p-3">
                     <div className="text-xs text-slate-400">Sea State</div>
                     <div className="font-medium text-slate-800">{w.seaState || '-'}</div>
                  </div>
                  <div className="bg-white border rounded-lg p-3">
                     <div className="text-xs text-slate-400">Swell</div>
                     <div className="font-medium text-slate-800">{w.swellHeight ? `${w.swellHeight}m` : '-'}</div>
                  </div>
                  <div className="bg-white border rounded-lg p-3">
                     <div className="text-xs text-slate-400">Sky</div>
                     <div className="font-medium text-slate-800">{w.skyCondition || '-'}</div>
                  </div>
                  <div className="bg-white border rounded-lg p-3 flex items-center gap-3">
                     <Thermometer size={18} className="text-orange-400"/>
                     <div>
                        <div className="text-xs text-slate-400">Air Temp</div>
                        <div className="font-medium text-slate-800">{w.airTemp ? `${w.airTemp}°C` : '-'}</div>
                     </div>
                  </div>
                  <div className="bg-white border rounded-lg p-3 flex items-center gap-3">
                     <Droplets size={18} className="text-blue-400"/>
                     <div>
                        <div className="text-xs text-slate-400">Water Temp</div>
                        <div className="font-medium text-slate-800">{w.waterTemp ? `${w.waterTemp}°C` : '-'}</div>
                     </div>
                  </div>
               </div>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               {/* Vessel Status */}
               <section>
                  <h3 className="text-lg font-bold text-slate-900 border-b pb-2 mb-4 flex items-center gap-2">
                     <Anchor className="text-slate-700" size={20} /> Vessel Status
                  </h3>
                  <div className="space-y-3 text-sm">
                     <div className="flex justify-between border-b border-dashed pb-2">
                        <span className="text-slate-500">Engine Hours</span>
                        <span className="font-mono">{v.engineHoursStart || '-'} &rarr; {v.engineHoursEnd || '-'}</span>
                     </div>
                     <div className="flex justify-between border-b border-dashed pb-2">
                        <span className="text-slate-500">Fuel Level</span>
                        <span className="font-medium">{v.fuelLevel !== undefined ? `${v.fuelLevel}%` : '-'}</span>
                     </div>
                     <div className="flex justify-between border-b border-dashed pb-2">
                        <span className="text-slate-500">Water Level</span>
                        <span className="font-medium">{v.waterLevel !== undefined ? `${v.waterLevel}%` : '-'}</span>
                     </div>
                     {v.maintenanceNotes && (
                        <div className="mt-3 bg-yellow-50 p-3 rounded text-yellow-800 border border-yellow-100">
                           <div className="font-semibold text-xs uppercase mb-1">Maintenance Notes</div>
                           {v.maintenanceNotes}
                        </div>
                     )}
                  </div>
               </section>

               {/* Crew Manifest */}
               <section>
                  <h3 className="text-lg font-bold text-slate-900 border-b pb-2 mb-4 flex items-center gap-2">
                     <Users className="text-indigo-600" size={20} /> Crew Manifest
                  </h3>
                  {(!lb?.crew || lb.crew.length === 0) ? (
                     <div className="text-slate-400 italic text-sm">No crew recorded.</div>
                  ) : (
                     <ul className="space-y-2">
                        {lb.crew.map((c, i) => (
                           <li key={i} className="flex justify-between items-center bg-slate-50 p-2 rounded border border-slate-100">
                              <span className="font-medium text-slate-800">{c.name}</span>
                              <span className="text-xs font-semibold bg-white border px-2 py-0.5 rounded text-slate-500 uppercase">{c.role}</span>
                           </li>
                        ))}
                     </ul>
                  )}
               </section>
            </div>
         </div>
      </div>
    </div>
  );
};