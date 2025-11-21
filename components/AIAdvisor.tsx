import React, { useState } from 'react';
import { CalculationResult, PixelPitch } from '../types';
import { analyzeConfiguration } from '../services/geminiService';

interface AIAdvisorProps {
  result: CalculationResult;
  pitch: PixelPitch;
}

const AIAdvisor: React.FC<AIAdvisorProps> = ({ result, pitch }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    try {
      const text = await analyzeConfiguration(result, pitch);
      setAnalysis(text);
    } catch (err) {
      setError("Failed to contact Gemini AI. Please ensure API Key is valid.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#0A0A0A] border border-zinc-800 rounded-2xl p-6 mt-6 relative overflow-hidden">
      
      {/* Decorative accent */}
      <div className="absolute top-0 left-0 w-1 h-full bg-indigo-600"></div>

      <div className="flex items-center justify-between mb-6 pl-2">
        <div>
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-indigo-500" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            AI Technical Consultant
            </h2>
            <p className="text-xs text-zinc-500 mt-1">Get expert analysis on viewing distance & content suitability</p>
        </div>
        
        <button
          onClick={handleAnalyze}
          disabled={loading}
          className={`px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
            loading 
              ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed' 
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/20'
          }`}
        >
          {loading ? 'Analyzing...' : 'Generate Report'}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-900/10 border border-red-900/30 rounded-xl text-red-400 text-sm mb-4 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {error}
        </div>
      )}

      <div className="bg-zinc-900/30 rounded-xl p-5 border border-zinc-800/50 min-h-[100px]">
        {analysis ? (
            <div className="prose prose-invert prose-sm max-w-none">
                <div className="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap font-sans">
                {analysis}
                </div>
            </div>
        ) : (
            <div className="h-full flex flex-col items-center justify-center text-zinc-600 py-4">
            <svg className="w-8 h-8 mb-2 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <p className="text-xs italic">Waiting for request...</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default AIAdvisor;