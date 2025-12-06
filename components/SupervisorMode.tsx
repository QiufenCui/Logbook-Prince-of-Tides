import React from 'react';
import { SeaServiceEntry, EntryStatus } from '../types';
import { Check, X, UserCheck } from 'lucide-react';

interface SupervisorModeProps {
  entries: SeaServiceEntry[];
  onApprove: (id: string, supervisorName: string) => void;
  onReject: (id: string, reason: string) => void;
}

export const SupervisorMode: React.FC<SupervisorModeProps> = ({ entries, onApprove, onReject }) => {
  const pendingEntries = entries.filter(e => e.status === 'Pending');
  const supervisorName = "Capt. Sarah Jenkins (Mock)";

  return (
    <div className="bg-slate-800 text-slate-100 p-6 rounded-xl shadow-xl">
      <div className="flex items-center gap-3 mb-6 border-b border-slate-700 pb-4">
        <div className="bg-indigo-500 p-2 rounded-lg">
          <UserCheck size={24} className="text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold">Supervisor Portal</h2>
          <p className="text-slate-400 text-sm">Review pending sea service claims</p>
        </div>
      </div>

      {pendingEntries.length === 0 ? (
        <div className="text-center py-12 text-slate-500 bg-slate-700/50 rounded-lg">
          No pending entries to review.
        </div>
      ) : (
        <div className="space-y-4">
          {pendingEntries.map(entry => (
            <div key={entry.id} className="bg-slate-700 p-4 rounded-lg border border-slate-600 flex flex-col sm:flex-row justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-lg text-white">{entry.hours} Hours</span>
                  <span className="text-slate-400 text-sm">on {entry.date}</span>
                </div>
                <div className="text-indigo-300 font-medium">{entry.vesselName}</div>
                <p className="text-sm text-slate-300 max-w-lg">{entry.voyageDetails}</p>
                {entry.evidence.length > 0 && (
                  <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
                    📎 {entry.evidence.length} attachment(s) available for review
                  </p>
                )}
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <button
                  onClick={() => onReject(entry.id, "Insufficient details provided.")}
                  className="px-4 py-2 rounded bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20 transition-colors flex items-center gap-2 text-sm"
                >
                  <X size={16} />
                  Reject
                </button>
                <button
                  onClick={() => onApprove(entry.id, supervisorName)}
                  className="px-4 py-2 rounded bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30 transition-colors flex items-center gap-2 text-sm font-medium"
                >
                  <Check size={16} />
                  Verify
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};