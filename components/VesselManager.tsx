import React, { useState } from 'react';
import { Vessel } from '../types';
import { Ship, Plus, Trash2, Anchor, Ruler, Image as ImageIcon, X } from 'lucide-react';

interface VesselManagerProps {
  vessels: Vessel[];
  onSave: (vessel: Vessel) => void;
  onDelete: (id: string) => void;
}

export const VesselManager: React.FC<VesselManagerProps> = ({ vessels, onSave, onDelete }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState<Partial<Vessel>>({ type: 'Power Monohull', lengthMeters: 0, lengthFeet: 0 });

  const handleLengthChange = (value: number, unit: 'm' | 'ft') => {
    if (unit === 'm') {
      setFormData(prev => ({
        ...prev,
        lengthMeters: value,
        lengthFeet: parseFloat((value * 3.28084).toFixed(2))
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        lengthFeet: value,
        lengthMeters: parseFloat((value / 3.28084).toFixed(2))
      }));
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, imageUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.registration) return;

    const newVessel: Vessel = {
      id: Math.random().toString(36).substr(2, 9),
      name: formData.name,
      registration: formData.registration,
      type: formData.type || 'Power Monohull',
      lengthMeters: Number(formData.lengthMeters) || 0,
      lengthFeet: Number(formData.lengthFeet) || 0,
      imageUrl: formData.imageUrl
    };

    onSave(newVessel);
    setIsAdding(false);
    setFormData({ type: 'Power Monohull', lengthMeters: 0, lengthFeet: 0 });
  };

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Fleet Management</h2>
          <p className="text-slate-500">Manage the vessels you operate.</p>
        </div>
        {!isAdding && (
          <button 
            onClick={() => setIsAdding(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-sm"
          >
            <Plus size={18} /> Add Vessel
          </button>
        )}
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-xl shadow-lg border border-slate-200">
          <h3 className="font-semibold text-lg mb-4 text-slate-800">New Vessel Details</h3>
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Image Upload Area */}
            <div className="flex justify-center">
               <div className="relative group w-full h-48 bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl overflow-hidden flex items-center justify-center cursor-pointer hover:border-blue-400 transition-colors">
                  {formData.imageUrl ? (
                    <>
                      <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover" />
                      <button 
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, imageUrl: undefined }))}
                        className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full shadow-md hover:bg-red-600"
                      >
                        <X size={16} />
                      </button>
                    </>
                  ) : (
                    <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer">
                      <ImageIcon className="text-slate-400 mb-2" size={32} />
                      <span className="text-sm text-slate-500">Click to upload vessel photo</span>
                      <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                    </label>
                  )}
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Vessel Name</label>
                <input 
                  required
                  type="text" 
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="e.g. Sea Roamer"
                  value={formData.name || ''}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Registration / MSA No.</label>
                <input 
                  required
                  type="text" 
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="e.g. 12345"
                  value={formData.registration || ''}
                  onChange={e => setFormData({...formData, registration: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Vessel Type</label>
                <select 
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  value={formData.type}
                  onChange={e => setFormData({...formData, type: e.target.value})}
                >
                  <option>Power Monohull</option>
                  <option>Power Catamaran</option>
                  <option>Sailing Vessel</option>
                  <option>Inflatable Dinghy</option>
                  <option>Workboat</option>
                  <option>RIB</option>
                  <option>Launch</option>
                  <option>Yacht</option>
                </select>
              </div>
              
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-1">
                    <Ruler size={14} /> Length (m)
                  </label>
                  <input 
                    type="number" 
                    step="0.1"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="0.0"
                    value={formData.lengthMeters || ''}
                    onChange={e => handleLengthChange(parseFloat(e.target.value), 'm')}
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-1">
                    <Ruler size={14} /> Length (ft)
                  </label>
                  <input 
                    type="number" 
                    step="0.1"
                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    placeholder="0.0"
                    value={formData.lengthFeet || ''}
                    onChange={e => handleLengthChange(parseFloat(e.target.value), 'ft')}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button 
                type="button" 
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm transition-colors"
              >
                Save Vessel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vessels.map(vessel => (
          <div key={vessel.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden group hover:shadow-md transition-shadow">
            <div className="h-40 bg-slate-100 relative">
              {vessel.imageUrl ? (
                <img src={vessel.imageUrl} alt={vessel.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-300">
                  <Ship size={48} />
                </div>
              )}
              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                 <button 
                  onClick={() => onDelete(vessel.id)}
                  className="bg-white/90 text-red-500 p-2 rounded-full hover:bg-red-50 hover:text-red-600 shadow-sm"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            
            <div className="p-5">
              <div className="flex items-start justify-between mb-2">
                <div>
                   <h3 className="font-bold text-lg text-slate-800">{vessel.name}</h3>
                   <p className="text-xs text-slate-500 font-mono bg-slate-100 px-1.5 py-0.5 rounded inline-block mt-1">{vessel.registration}</p>
                </div>
                <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
                  <Anchor size={20} />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-2 mt-4 text-sm text-slate-600">
                 <div className="bg-slate-50 p-2 rounded border border-slate-100">
                    <span className="block text-xs text-slate-400">Type</span>
                    {vessel.type}
                 </div>
                 <div className="bg-slate-50 p-2 rounded border border-slate-100">
                    <span className="block text-xs text-slate-400">Length</span>
                    {vessel.lengthMeters}m / {vessel.lengthFeet}ft
                 </div>
              </div>
            </div>
          </div>
        ))}
        {vessels.length === 0 && !isAdding && (
          <div className="col-span-full py-16 text-center">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400">
               <Ship size={32} />
            </div>
            <h3 className="text-slate-900 font-medium mb-1">No Vessels in Fleet</h3>
            <p className="text-slate-500 text-sm">Add a vessel to begin recording your sea service.</p>
          </div>
        )}
      </div>
    </div>
  );
};