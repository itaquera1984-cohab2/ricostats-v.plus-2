import React, { useState } from 'react';
import { Activity, AlertTriangle, TrendingUp, CheckCircle } from 'lucide-react';
import FileUpload from './FileUpload';
import { analyzeBettingImages } from '../services/geminiService';
import { BettingScenario } from '../types';

const BettingMode: React.FC = () => {
  const [oddsFile, setOddsFile] = useState<File | null>(null);
  const [statsFile, setStatsFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [scenarios, setScenarios] = useState<BettingScenario[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!oddsFile && !statsFile) {
      setError("Please upload at least one image (Odds or Stats) to analyze.");
      return;
    }

    setLoading(true);
    setError(null);
    setScenarios([]);

    try {
      const results = await analyzeBettingImages(oddsFile, statsFile);
      setScenarios(results);
      if (results.length === 0) {
        setError("No high-probability scenarios found. Try different images.");
      }
    } catch (err) {
      setError("Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-800">
        <h2 className="text-xl font-bold flex items-center gap-2 mb-4 text-emerald-400">
          <TrendingUp className="w-6 h-6" />
          Value Analysis (Odds + Stats)
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <FileUpload 
            label="Upload Odds Screenshot" 
            file={oddsFile} 
            onFileChange={setOddsFile} 
          />
          <FileUpload 
            label="Upload SofaScore/Stats Screenshot" 
            file={statsFile} 
            onFileChange={setStatsFile} 
          />
        </div>

        <button
          onClick={handleAnalyze}
          disabled={loading}
          className={`w-full py-3 px-4 rounded-lg font-bold text-lg transition-all transform flex items-center justify-center gap-2
            ${loading 
              ? 'bg-slate-700 cursor-not-allowed text-slate-400' 
              : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg hover:shadow-emerald-900/20 active:scale-[0.98]'
            }`}
        >
          {loading ? (
            <>
              <Activity className="w-5 h-5 animate-spin" />
              Calculating Probabilities...
            </>
          ) : (
            <>
              <Activity className="w-5 h-5" />
              Analyze Scenarios
            </>
          )}
        </button>
        
        {error && (
          <div className="mt-4 p-4 bg-red-900/20 border border-red-800/50 rounded-lg flex items-center gap-3 text-red-200">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}
      </div>

      {scenarios.length > 0 && (
        <div className="grid grid-cols-1 gap-4 animate-fade-in">
          <h3 className="text-lg font-semibold text-slate-300">Recommended Bets (>75%)</h3>
          {scenarios.map((scenario, index) => (
            <div key={index} className="bg-slate-800 border-l-4 border-emerald-500 rounded-r-lg p-5 shadow-md">
              <div className="flex justify-between items-start mb-2">
                <h4 className="text-lg font-bold text-white">{scenario.match}</h4>
                <span className={`px-2 py-1 rounded text-xs font-bold uppercase
                  ${scenario.confidence >= 90 ? 'bg-emerald-900 text-emerald-300' : 'bg-blue-900 text-blue-300'}`}>
                  {scenario.confidence}% Conf.
                </span>
              </div>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm font-medium text-slate-400">Prediction:</span>
                <span className="text-emerald-400 font-bold">{scenario.prediction}</span>
                <span className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full ml-2">
                  {scenario.type}
                </span>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed bg-slate-900/50 p-3 rounded">
                {scenario.reasoning}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BettingMode;