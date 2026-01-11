import React from 'react';
import { X, ShieldAlert } from 'lucide-react';

interface RLSModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const RLSModal: React.FC<RLSModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const sqlSnippet = `
-- Run this in your Supabase SQL Editor to fix RLS policies
alter table courses enable row level security;

create policy "Allow public read access"
on courses for select
using (true);

create policy "Allow public insert/update for demo"
on courses for insert
with check (true);

create policy "Allow public update"
on courses for update
using (true);
  `.trim();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6 border border-gray-100">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-50 rounded-lg">
              <ShieldAlert className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Database Connection Issue</h3>
              <p className="text-sm text-gray-500">Row Level Security (RLS) Policy Missing</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        
        <p className="text-gray-600 mb-4">
          The application successfully connected to Supabase, but the "courses" table has restricted access (Error 42501). 
          Please run the following SQL snippet in your Supabase Dashboard SQL Editor to allow access.
        </p>

        <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto mb-4">
          <pre className="text-xs text-green-400 font-mono">{sqlSnippet}</pre>
        </div>

        <div className="flex justify-end">
          <button 
            onClick={onClose}
            className="px-4 py-2 bg-black text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
};

export default RLSModal;