import React, { useState, useEffect, useMemo } from 'react';
import { Trophy, FileText, ImageIcon, CheckCircle, TrendingUp, DollarSign, Layers, Zap } from 'lucide-react';
import FileUpload from './FileUpload';
import { analyzeLoteca } from '../services/geminiService';
import { LotecaGame } from '../types';

interface LotecaModeProps {
  isChaotic?: boolean;
}

const LotecaMode: React.FC<LotecaModeProps> = ({ isChaotic = false }) => {
  const [inputMethod, setInputMethod] = useState<'image' | 'text'>('image');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [textData, setTextData] = useState('');
  const [numDoubles, setNumDoubles] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [games, setGames] = useState<LotecaGame[]>([]);

  // Effect to clear results when mode changes (Standard <-> Chaotic)
  useEffect(() => {
    setGames([]);
    setProgress(0);
  }, [isChaotic]);

  // Simulation of progress for better UX
  useEffect(() => {
    let interval: number;
    if (loading) {
      setProgress(0);
      interval = window.setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) return prev; // Stall at 90% until real finish
          return prev + Math.random() * 10;
        });
      }, 500);
    } else {
      setProgress(100);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleGenerate = async () => {
    if (inputMethod === 'image' && !imageFile) return;
    if (inputMethod === 'text' && !textData.trim()) return;

    setLoading(true);
    setGames([]);

    try {
      const results = await analyzeLoteca(
        inputMethod === 'image' ? imageFile : null,
        inputMethod === 'text' ? textData : '',
        numDoubles,
        isChaotic
      );
      setGames(results);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getPredictionColor = (pred: string) => {
    if (['1X', 'X2', '12', 'Triple'].includes(pred)) return 'text-amber-400 ring-1 ring-amber-400/50 print:text-black print:ring-black';
    if (pred === '1') return 'text-emerald-400 print:text-black';
    if (pred === '2') return 'text-blue-400 print:text-black';
    return 'text-slate-200 print:text-black'; // Draw X
  };

  const formatConfidence = (value: number) => {
    // Ensure value is displayed as percentage. 
    // If <= 1, it's likely a decimal (e.g. 0.9), so multiply by 100.
    // If > 1, assume it's already percentage (e.g. 90).
    const percentage = value <= 1 ? value * 100 : value;
    return Math.round(percentage);
  };

  const avgConfidence = useMemo(() => {
    if (!games.length) return 0;
    const total = games.reduce((acc, game) => {
      const val = game.confidence <= 1 ? game.confidence * 100 : game.confidence;
      return acc + val;
    }, 0);
    return Math.round(total / games.length);
  }, [games]);

  const ticketCost = useMemo(() => {
    // Standard minimum 1 DOUBLE (R$ 4.00)
    // Formula: 4.00 * 2^(n-1) where n is numDoubles
    if (numDoubles < 1) return 4.00; // Fallback default
    return 4.00 * Math.pow(2, numDoubles - 1);
  }, [numDoubles]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const themeColor = isChaotic ? 'text-purple-400' : 'text-amber-400';
  const buttonGradient = isChaotic 
    ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 hover:shadow-purple-900/20'
    : 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 hover:shadow-orange-900/20';
  const activeTabClass = isChaotic
    ? 'bg-purple-600 text-white shadow-lg'
    : 'bg-amber-600 text-white shadow-lg';
  const sliderAccent = isChaotic ? 'accent-purple-500' : 'accent-amber-500';

  return (
    <div className="space-y-6">
      {/* Input Section - Hidden when printing */}
      <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-800 print:hidden">
        <h2 className={`text-xl font-bold flex items-center gap-2 mb-6 ${themeColor}`}>
          {isChaotic ? <Zap className="w-6 h-6" /> : <Trophy className="w-6 h-6" />}
          {isChaotic ? 'Chaotic Scenario (14 Games)' : 'Loteca Master (14 Games)'}
        </h2>

        {/* Input Method Selection */}
        <div className="flex space-x-4 mb-6">
          <button
            onClick={() => setInputMethod('image')}
            className={`flex-1 py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-all
              ${inputMethod === 'image' 
                ? activeTabClass 
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
          >
            <ImageIcon className="w-4 h-4" />
            Upload Ticket
          </button>
          <button
            onClick={() => setInputMethod('text')}
            className={`flex-1 py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-all
              ${inputMethod === 'text' 
                ? activeTabClass 
                : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
          >
            <FileText className="w-4 h-4" />
            Text Analysis
          </button>
        </div>

        {/* Configuration: Doubles Slider */}
        <div className="mb-6 bg-slate-800/50 p-4 rounded-lg border border-slate-700/50">
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-medium text-slate-300 flex items-center gap-2">
              <Layers className={`w-4 h-4 ${themeColor}`} />
              Strategic Doubles (Duplos)
            </label>
            <span className={`text-sm font-bold ${themeColor}`}>{numDoubles} selected</span>
          </div>
          <input 
            type="range" 
            min="1" 
            max="9" 
            step="1" 
            value={numDoubles}
            onChange={(e) => setNumDoubles(parseInt(e.target.value))}
            className={`w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer ${sliderAccent}`}
          />
          <div className="flex justify-between mt-2 text-xs text-slate-500">
            <span>1 Double (Min)</span>
            <span>Est. Cost: {formatCurrency(ticketCost)}</span>
            <span>9 Max</span>
          </div>
        </div>

        {/* Data Input Area */}
        <div className="mb-6">
          {inputMethod === 'image' ? (
            <FileUpload 
              label="Attach Volante/Ticket Image" 
              file={imageFile} 
              onFileChange={setImageFile} 
            />
          ) : (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Paste Game Analysis</label>
              <textarea
                value={textData}
                onChange={(e) => setTextData(e.target.value)}
                className="w-full h-32 bg-slate-800 border border-slate-700 rounded-lg p-3 text-white placeholder-slate-500 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none resize-none"
                placeholder="Game 1: Team A vs Team B - Strong home record..."
              />
            </div>
          )}
        </div>

        <button
          onClick={handleGenerate}
          disabled={loading || (inputMethod === 'image' && !imageFile) || (inputMethod === 'text' && !textData)}
          className={`w-full py-3 px-4 rounded-lg font-bold text-lg transition-all transform flex items-center justify-center gap-2 text-white shadow-lg active:scale-[0.98] ${buttonGradient}
            ${loading ? 'opacity-70 cursor-not-allowed' : ''}
          `}
        >
          {loading ? 'Optimizing Ticket...' : `Generate Ticket (${formatCurrency(ticketCost)})`}
        </button>

        {loading && (
          <div className="mt-6 space-y-2">
            <div className="flex justify-between text-xs text-slate-400 uppercase font-semibold">
              <span>Processing Games...</span>
              <span>{Math.min(100, Math.floor(progress))}%</span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-300 ease-out ${isChaotic ? 'bg-purple-500' : 'bg-amber-500'}`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {!loading && games.length > 0 && (
        <div className="bg-slate-800 rounded-xl overflow-hidden shadow-xl border border-slate-700 print:bg-white print:border-2 print:border-black print:shadow-none">
          <div className="p-4 bg-slate-700/50 border-b border-slate-700 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:bg-slate-100 print:border-b-2 print:border-black">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 w-full md:w-auto">
              <h3 className="font-bold text-white flex items-center gap-2 print:text-black">
                <CheckCircle className="w-5 h-5 text-emerald-400 print:text-black" />
                {isChaotic ? 'Chaotic Ticket Suggestion' : 'Final Ticket Suggestion'}
              </h3>
              
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 rounded-lg border border-slate-600 shadow-sm print:bg-white print:border-black">
                <TrendingUp className="w-3 h-3 text-emerald-400 print:text-black" />
                <span className="text-xs text-slate-400 font-semibold uppercase print:text-black">Avg. Prob:</span>
                <span className="text-sm font-bold text-emerald-400 print:text-black">{avgConfidence}%</span>
              </div>

              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 rounded-lg border border-slate-600 shadow-sm print:bg-white print:border-black">
                <DollarSign className={`w-3 h-3 ${themeColor} print:text-black`} />
                <span className="text-xs text-slate-400 font-semibold uppercase print:text-black">Cost:</span>
                <span className={`text-sm font-bold ${themeColor} print:text-black`}>{formatCurrency(ticketCost)}</span>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2 py-1 rounded whitespace-nowrap print:bg-white print:text-black print:border print:border-black">
                {numDoubles > 0 ? `${numDoubles} DOUBLES` : 'SINGLE BET'}
              </span>
              <button 
                type="button"
                onClick={() => window.print()} 
                className="flex items-center gap-2 px-3 py-1 bg-slate-200 hover:bg-white text-slate-900 rounded text-sm font-bold transition-colors print:hidden"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-printer w-4 h-4">
                  <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
                  <path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"></path>
                  <rect x="6" y="14" width="12" height="8" rx="1"></rect>
                </svg>
                Imprimir Bilhete
              </button>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-400 uppercase bg-slate-900/50 print:bg-slate-100 print:text-black print:border-b print:border-black">
                <tr>
                  <th className="px-4 py-3 text-center">#</th>
                  <th className="px-4 py-3 text-right w-1/3">Home</th>
                  <th className="px-4 py-3 text-center">Prediction</th>
                  <th className="px-4 py-3 text-left w-1/3">Away</th>
                  <th className="px-4 py-3 text-right">Conf.</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-700/50 print:divide-slate-300">
                {games.map((game) => (
                  <tr key={game.gameNumber} className="hover:bg-slate-700/30 transition-colors print:hover:bg-transparent">
                    <td className="px-4 py-3 text-center font-mono text-slate-500 print:text-black">{game.gameNumber}</td>
                    <td className="px-4 py-3 text-right font-medium text-slate-200 print:text-black">{game.homeTeam}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-block px-3 py-1 rounded-full font-bold bg-slate-900 border border-slate-700 print:bg-white print:border-black ${getPredictionColor(game.prediction)}`}>
                        {game.prediction}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-left font-medium text-slate-200 print:text-black">{game.awayTeam}</td>
                    <td className="px-4 py-3 text-right text-slate-400 print:text-black">{formatConfidence(game.confidence)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="hidden print:block p-4 text-center text-xs text-black border-t border-black mt-4">
             RiCoStats vPLUS Quant Analytics - Generated Ticket
          </div>
        </div>
      )}
    </div>
  );
};

export default LotecaMode;