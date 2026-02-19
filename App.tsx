import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import BettingMode from './components/BettingMode';
import LotecaMode from './components/LotecaMode';
import { AppMode } from './types';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.BETTING);

  const getHeaderInfo = () => {
    switch (mode) {
      case AppMode.BETTING:
        return {
          title: 'Strategic Betting Analysis',
          desc: 'RiCoStats vPLUS Quant Analysis: Upload screenshots to generate high-value probability scenarios.'
        };
      case AppMode.CHAOTIC:
        return {
          title: 'Chaotic Scenario Engine',
          desc: 'Experimental High-Variance Analysis: Seeks low-probability outcomes and "Zebras" for high-risk tickets.'
        };
      case AppMode.LOTECA:
      default:
        return {
          title: 'Loteca Optimization Engine',
          desc: 'Process 14-game lottery tickets with RiCoStats AI-driven outcome prediction.'
        };
    }
  };

  const headerInfo = getHeaderInfo();

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-950 text-slate-50 font-sans selection:bg-blue-500/30">
      <Sidebar currentMode={mode} onModeChange={setMode} />
      
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          <header className="mb-8 print:hidden">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
              {headerInfo.title}
            </h2>
            <p className="text-slate-400">
              {headerInfo.desc}
            </p>
          </header>

          <div className="animate-fade-in-up">
            {mode === AppMode.BETTING ? (
              <BettingMode />
            ) : (
              <LotecaMode isChaotic={mode === AppMode.CHAOTIC} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;