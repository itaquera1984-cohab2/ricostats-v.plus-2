import React, { useState } from 'react';
import { AppMode } from '../types';
import { LayoutDashboard, Target, Zap } from 'lucide-react';

interface SidebarProps {
  currentMode: AppMode;
  onModeChange: (mode: AppMode) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentMode, onModeChange }) => {
  const [logoError, setLogoError] = useState(false);

  return (
    <div className="w-full md:w-64 flex-shrink-0 md:h-screen bg-slate-900 border-r border-slate-800 flex flex-col print:hidden">
      <div className="p-6 border-b border-slate-800 flex flex-col items-center justify-center text-center">
        {!logoError ? (
          <>
            <img 
              src="hcc-logo.png" 
              alt="RiCoStats Logo" 
              className="w-[200px] mb-3"
              onError={() => setLogoError(true)}
            />
            <h1 className="text-xl font-bold text-white tracking-tight">
              RiCoStats <span className="text-sm">vPLUS</span>
            </h1>
            <h2 className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-semibold">
              QUANT ANALYTICS
            </h2>
          </>
        ) : (
          <div className="py-4">
            <h1 className="text-2xl font-black text-white tracking-tighter">
              RiCoStats <span className="text-lg">vPLUS</span>{' '}
              <span className="relative inline-block text-slate-600">
                hcc
                <span className="absolute inset-x-0 top-[60%] h-[2px] bg-slate-600"></span>
              </span>
            </h1>
          </div>
        )}
      </div>

      <nav className="flex-1 p-4 space-y-2">
        <div className="text-xs font-semibold text-slate-500 uppercase px-2 mb-2">Control Panel</div>
        
        <button
          onClick={() => onModeChange(AppMode.BETTING)}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
            currentMode === AppMode.BETTING
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <Target className="w-5 h-5" />
          <span className="font-medium">Betting (Odds+)</span>
        </button>

        <button
          onClick={() => onModeChange(AppMode.LOTECA)}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
            currentMode === AppMode.LOTECA
              ? 'bg-amber-600 text-white shadow-lg shadow-amber-900/20'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="font-medium">Loteca Master</span>
        </button>

        <button
          onClick={() => onModeChange(AppMode.CHAOTIC)}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
            currentMode === AppMode.CHAOTIC
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-900/20'
              : 'text-slate-400 hover:bg-slate-800 hover:text-white'
          }`}
        >
          <Zap className="w-5 h-5" />
          <span className="font-medium">Chaotic Scenario</span>
        </button>
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="bg-slate-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-xs font-medium text-emerald-400">System Online</span>
          </div>
          <p className="text-xs text-slate-500">AI: RiCoStats Engine</p>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;