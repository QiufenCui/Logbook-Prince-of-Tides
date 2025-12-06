import React, { useState, useRef } from 'react';
import { SeaServiceEntry, EntryStatus, EvidenceFile, WeatherData, PreTripChecklist } from '../types';
import { Save, X, Upload, Wand2, Loader2 } from 'lucide-react';
import { analyzeLogEntry } from '../services/geminiService';

interface EntryFormProps {
  onSave: (entry: SeaServiceEntry) => void;
  onCancel: () => void;
  userId: string;
}

export const EntryForm: React.FC<EntryFormProps> = ({ onSave, onCancel, userId }) => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [vesselName, setVesselName] = useState('');
  const [voyageDetails, setVoyageDetails] = useState('');
  const [hours, setHours] = useState<number | ''>('');
  const [evidenceFiles, setEvidenceFiles] = useState<EvidenceFile[]>([]);
  
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles: EvidenceFile[] = Array.from(e.target.files).map((file: File) => ({
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        type: file.type,
        dateUploaded: new Date().toISOString()
      }));
      setEvidenceFiles(prev => [...prev, ...newFiles]);
    }
  };

  const handleAnalyze = async () => {
    if (!voyageDetails || !vesselName || !hours) return;
    setIsAnalyzing(true);
    setAiSuggestion(null);
    const result = await analyzeLogEntry(voyageDetails, vesselName, Number(hours));
    setAiSuggestion(result);
    setIsAnalyzing(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const defaultWeather: WeatherData = {
      windSpeed: '',
      windDirection: '',
      airTemp: '',
      waterTemp: '',
      seaState: 'Calm'
    };

    const defaultChecklist: PreTripChecklist = {
      engineCheck: false,
      safetyGear: false,
      fuelCheck: false,
      electronics: false,
      weatherForecast: false,
      crewBriefing: false
    };

    const newEntry: SeaServiceEntry = {
      id: Math.random().toString(36).substr(2, 9),
      userId,
      vesselId: '', // Manual entry doesn't link to a tracked vessel ID
      date,
      vesselName,
      voyageDetails,
      hours: Number(hours),
      startTime: new Date(date).toISOString(),
      location: '',
      weather: defaultWeather,
      checklist: defaultChecklist,
      status: 'Draft',
      evidence: evidenceFiles,
      createdAt: new Date().toISOString()
    };
    onSave(newEntry);
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
      <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800">Log Sea Service</h2>
        <button onClick={onCancel} className="text-slate-400 hover:text-slate-600">
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Date of Voyage</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Vessel Name</label>
            <input
              type="text"
              required
              placeholder="e.g. MV Seawolf"
              value={vesselName}
              onChange={(e) => setVesselName(e.target.value)}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Hours at Sea</label>
          <input
            type="number"
            min="0.5"
            step="0.5"
            required
            placeholder="Duration in hours"
            value={hours}
            onChange={(e) => setHours(Number(e.target.value))}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <label className="text-sm font-medium text-slate-700">Voyage Details (Duties, Route, Weather)</label>
            <button 
              type="button"
              onClick={handleAnalyze}
              disabled={isAnalyzing || !voyageDetails}
              className={`text-xs flex items-center gap-1 px-2 py-1 rounded border transition-colors ${
                isAnalyzing || !voyageDetails 
                ? 'text-slate-300 border-slate-200 cursor-not-allowed' 
                : 'text-purple-600 border-purple-200 bg-purple-50 hover:bg-purple-100'
              }`}
            >
              {isAnalyzing ? <Loader2 size={12} className="animate-spin" /> : <Wand2 size={12} />}
              AI Check
            </button>
          </div>
          <textarea
            required
            rows={4}
            placeholder="Describe your role, the route taken, and conditions..."
            value={voyageDetails}
            onChange={(e) => setVoyageDetails(e.target.value)}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-none"
          />
          {aiSuggestion && (
            <div className="mt-2 p-3 bg-purple-50 border border-purple-100 rounded-lg text-sm text-purple-800">
              <p className="font-semibold mb-1 flex items-center gap-2"><Wand2 size={14} /> AI Suggestion:</p>
              {aiSuggestion}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700">Supporting Evidence</label>
          <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 transition-colors">
            <Upload className="text-slate-400 mb-2" size={32} />
            <p className="text-sm text-slate-500 mb-4">Upload photos of logbook, GPS tracks, or roster</p>
            <input 
              type="file" 
              multiple 
              onChange={handleFileChange}
              className="text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>
          {evidenceFiles.length > 0 && (
            <ul className="mt-2 space-y-1">
              {evidenceFiles.map(f => (
                <li key={f.id} className="text-xs flex items-center gap-2 text-slate-600">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                  {f.name}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="pt-4 flex items-center justify-end gap-4">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 shadow-md transition-all flex items-center gap-2"
          >
            <Save size={18} />
            Save Entry
          </button>
        </div>
      </form>
    </div>
  );
};