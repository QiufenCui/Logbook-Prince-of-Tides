import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { SeaServiceEntry, TARGET_HOURS } from '../types';
import { StatCard } from './ui/StatCard';
import { Ship, Clock, PlayCircle, Map, ChevronRight, Wind, Calendar, MapPin } from 'lucide-react';

interface DashboardProps {
  entries: SeaServiceEntry[];
  onNavigate: (view: 'tracker') => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ entries, onNavigate }) => {
  // Calculate stats
  const totalHours = entries.reduce((acc, curr) => acc + curr.hours, 0);
  const completedHours = totalHours; 
  const percentage = Math.min(100, Math.round((completedHours / TARGET_HOURS) * 100));
  
  const chartData = [
    { name: 'Completed', value: completedHours, color: '#0ea5e9' }, 
    { name: 'Remaining', value: Math.max(0, TARGET_HOURS - completedHours), color: '#e2e8f0' }
  ];

  // Get recent 3 entries
  const recentEntries = [...entries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 3);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Skipper Dashboard</h2>
          <p className="text-slate-500">Sea Service Progress</p>
        </div>
        <button 
          onClick={() => onNavigate('tracker')}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-bold shadow-sm transition-colors flex items-center gap-2 w-full md:w-auto justify-center"
        >
          <PlayCircle size={20} />
          Start New Trip
        </button>
      </div>

      {/* Top Stats Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 col-span-1 flex flex-col items-center justify-center relative min-h-[250px]">
          <h3 className="text-lg font-semibold text-slate-700 mb-2 w-full text-left absolute top-6 left-6">200-Hour Goal</h3>
          <div className="h-48 w-full mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pt-8 pointer-events-none">
              <span className="text-3xl font-bold text-slate-800">{percentage}%</span>
              <span className="text-xs text-slate-500 uppercase tracking-wider">Complete</span>
            </div>
          </div>
        </div>

        <div className="col-span-1 lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard 
            label="Total Hours Recorded" 
            value={`${totalHours.toFixed(1)} hrs`} 
            icon={<Clock size={24} />} 
            trend="All verified via tracker"
          />
          <StatCard 
            label="Total Voyages" 
            value={entries.length} 
            icon={<Ship size={24} />} 
            trend="Recorded in logbook"
          />
           <StatCard 
            label="Vessels Operated" 
            value={new Set(entries.map(e => e.vesselName)).size} 
            icon={<Map size={24} />} 
            colorClass="bg-white sm:col-span-2"
          />
        </div>
      </div>

      {/* Recent Activity Feed */}
      <div>
        <h3 className="text-lg font-bold text-slate-800 mb-4">Recent Log Entries</h3>
        <div className="space-y-4">
           {recentEntries.length === 0 ? (
             <div className="text-center py-8 text-slate-400 bg-white rounded-xl border border-dashed border-slate-300">No recent activity recorded.</div>
           ) : (
             recentEntries.map(entry => {
               const w = entry.logBook?.weather || entry.weather || {};
               return (
                  <div key={entry.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 md:items-center justify-between hover:border-blue-300 transition-colors">
                      <div className="flex-1 space-y-2">
                         <div className="flex items-center gap-2">
                             <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-0.5 rounded flex items-center gap-1">
                               <Calendar size={12}/> {entry.date}
                             </span>
                             <span className="text-slate-400 text-sm">•</span>
                             <span className="font-semibold text-slate-800">{entry.vesselName}</span>
                         </div>
                         <div className="flex items-center gap-3 text-sm text-slate-600">
                             <div className="flex items-center gap-1">
                                <MapPin size={14} className="text-slate-400"/>
                                {entry.logBook?.voyage?.departureLocation || entry.location || 'N/A'} 
                                <span className="mx-1 text-slate-300">&rarr;</span>
                                {entry.logBook?.voyage?.arrivalLocation || 'N/A'}
                             </div>
                         </div>
                         <div className="text-sm text-slate-500 line-clamp-1 italic">
                           "{entry.logBook?.events || entry.voyageDetails}"
                         </div>
                      </div>

                      <div className="flex flex-row md:flex-col gap-4 md:gap-1 text-xs text-slate-500 border-t md:border-t-0 md:border-l border-slate-100 pt-3 md:pt-0 md:pl-4 md:w-48 shrink-0">
                          <div className="flex items-center gap-2" title="Wind">
                             <Wind size={14} className="text-sky-500"/>
                             {w.windSpeed || '-'}kts {w.windDirection}
                          </div>
                          <div className="flex items-center gap-2" title="Sea State">
                             <span className="font-bold text-blue-500">~</span>
                             {w.seaState || '-'}
                          </div>
                          <div className="flex items-center gap-2 font-semibold text-slate-700" title="Duration">
                             <Clock size={14} className="text-orange-500"/>
                             {entry.hours.toFixed(1)} hrs
                          </div>
                      </div>
                  </div>
               );
             })
           )}
        </div>
      </div>
    </div>
  );
};