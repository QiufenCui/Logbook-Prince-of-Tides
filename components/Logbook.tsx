import React from 'react';
import { SeaServiceEntry } from '../types';
import { Download, FileDigit, Calendar, Ship, Trash2, MapPin, Wind, Droplets, Users, Navigation, Edit2, Eye } from 'lucide-react';
import { exportDataToCSV } from '../services/storageService';

interface LogbookProps {
  entries: SeaServiceEntry[];
  onDelete: (id: string) => void;
  onEdit: (entry: SeaServiceEntry) => void;
  onView: (entry: SeaServiceEntry) => void;
}

// Mobile Card Component
const EntryCard: React.FC<{ entry: SeaServiceEntry, onDelete: (id: string) => void, onEdit: (entry: SeaServiceEntry) => void, onView: (entry: SeaServiceEntry) => void }> = ({ entry, onDelete, onEdit, onView }) => {
  // Helpers to safely access potentially missing new fields (backward compatibility)
  const loc = entry.logBook?.voyage?.departureLocation || entry.location || 'N/A';
  const wind = entry.logBook?.weather?.windSpeed || entry.weather?.windSpeed || '-';
  const sea = entry.logBook?.weather?.seaState || entry.weather?.seaState || '-';
  const crewCount = entry.logBook?.crew?.length || 0;
  const distance = entry.logBook?.voyage?.distanceNm;

  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col gap-3">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-2">
           <span className="bg-green-100 text-green-700 border-green-200 px-2 py-0.5 rounded text-xs font-bold border uppercase">
             {entry.status}
           </span>
        </div>
        <span className="text-sm text-slate-500 font-medium flex items-center gap-1">
            <Calendar size={14} /> {entry.date}
        </span>
      </div>
      
      <div>
        <div className="flex items-center gap-2 text-slate-800 font-semibold text-lg">
            <Ship size={18} className="text-blue-500" />
            {entry.vesselName}
        </div>
        <div className="flex flex-wrap gap-2 mt-2 text-xs text-slate-500 bg-slate-50 p-2 rounded">
          <span className="flex items-center gap-1"><MapPin size={10}/> {loc}</span>
          <span className="flex items-center gap-1"><Wind size={10}/> {wind} kts</span>
          <span className="flex items-center gap-1"><Droplets size={10}/> {sea}</span>
          {distance && <span className="flex items-center gap-1"><Navigation size={10}/> {distance} NM</span>}
        </div>
        <div className="text-xs text-slate-600 mt-2 line-clamp-2 italic">
            "{entry.logBook?.events || entry.voyageDetails || 'No narrative'}"
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-100 mt-1">
        <div className="flex items-center gap-4">
           <div className="font-bold text-slate-700">
             {entry.hours.toFixed(2)} <span className="text-xs font-normal text-slate-500">hrs</span>
           </div>
           {crewCount > 0 && (
             <div className="flex items-center gap-1 text-xs text-slate-500">
               <Users size={12} /> {crewCount} crew
             </div>
           )}
        </div>
        
        <div className="flex items-center gap-1">
             <button 
                onClick={() => onView(entry)}
                className="p-2 text-slate-400 hover:text-blue-600"
                title="View"
            >
                <Eye size={16} />
            </button>
            <button 
                onClick={() => onEdit(entry)}
                className="p-2 text-slate-400 hover:text-blue-600"
                title="Edit"
            >
                <Edit2 size={16} />
            </button>
            <button 
                onClick={() => onDelete(entry.id)}
                className="p-2 text-slate-400 hover:text-red-600"
                title="Delete"
            >
                <Trash2 size={16} />
            </button>
        </div>
      </div>
    </div>
  );
};

export const Logbook: React.FC<LogbookProps> = ({ entries, onDelete, onEdit, onView }) => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-900">Captain's Log</h2>
        <button 
          onClick={() => exportDataToCSV(entries)}
          className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors text-sm font-medium bg-white"
        >
          <Download size={16} />
          <span className="hidden sm:inline">Export CSV</span>
        </button>
      </div>

      {entries.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4 text-slate-400">
              <FileDigit size={32} />
            </div>
            <h3 className="text-lg font-medium text-slate-900">No Records Found</h3>
            <p className="text-slate-500 max-w-sm mt-1">Use the Trip Tracker to record your voyages.</p>
        </div>
      ) : (
        <>
            {/* Desktop Table View */}
            <div className="hidden md:block bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                    <thead className="bg-slate-50 text-slate-900 font-semibold border-b border-slate-200">
                        <tr>
                        <th className="px-6 py-4">Date</th>
                        <th className="px-6 py-4">Vessel</th>
                        <th className="px-6 py-4">Loc / Weather</th>
                        <th className="px-6 py-4">Stats</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {entries.map((entry) => (
                        <tr key={entry.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">{entry.date}</td>
                            <td className="px-6 py-4">{entry.vesselName}</td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col text-xs">
                                <span className="font-medium text-slate-700">{entry.logBook?.voyage?.departureLocation || entry.location}</span>
                                <span className="text-slate-500">
                                  {entry.logBook?.weather?.windSpeed || entry.weather?.windSpeed || '-'}kts • {entry.logBook?.weather?.seaState || entry.weather?.seaState}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                               <div className="text-xs">
                                  <div className="font-bold text-slate-700">{entry.hours.toFixed(2)} hrs</div>
                                  <div className="text-slate-500">{entry.logBook?.voyage?.distanceNm ? `${entry.logBook.voyage.distanceNm} NM` : ''}</div>
                               </div>
                            </td>
                            <td className="px-6 py-4 text-right">
                               <div className="flex items-center justify-end gap-2">
                                  <button 
                                      onClick={() => onView(entry)}
                                      className="text-slate-400 hover:text-blue-600"
                                      title="View"
                                  >
                                      <Eye size={16} />
                                  </button>
                                  <button 
                                      onClick={() => onEdit(entry)}
                                      className="text-slate-400 hover:text-blue-600"
                                      title="Edit"
                                  >
                                      <Edit2 size={16} />
                                  </button>
                                  <button 
                                      onClick={() => onDelete(entry.id)}
                                      className="text-slate-400 hover:text-red-600"
                                      title="Delete"
                                  >
                                      <Trash2 size={16} />
                                  </button>
                               </div>
                            </td>
                        </tr>
                        ))}
                    </tbody>
                    </table>
                </div>
            </div>

            {/* Mobile Card View */}
            <div className="md:hidden grid grid-cols-1 gap-4">
                {entries.map(entry => (
                    <EntryCard 
                      key={entry.id} 
                      entry={entry} 
                      onDelete={onDelete}
                      onEdit={onEdit}
                      onView={onView} 
                    />
                ))}
            </div>
        </>
      )}
    </div>
  );
};