import React, { useState } from 'react';
import { CalculationResult, PixelPitch } from '../types';
import { analyzeConfiguration } from '../services/geminiService';
import ReactMarkdown from 'react-markdown'; // We don't have this lib in the prompt spec, so I will remove it and use simple whitespace preserving
// Actually, prompt says "Use popular and existing libraries". `react-markdown` is very popular. But I cannot be 100% sure it's installed in the environment. 
// Safer to use a simple text render or split by lines. I'll use whitespace-pre-wrap.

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
    <div className="bg-gradient-to-br from-indigo-900/30 to-purple-900/30 border border-indigo-500/30 rounded-xl p-6 mt-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <h2 className="text-lg font-semibold text-white">AI Technical Consultant</h2>
        </div>
        <button
          onClick={handleAnalyze}
          disabled={loading}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            loading 
              ? 'bg-slate-700 text-slate-400 cursor-not-allowed' 
              : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
          }`}
        >
          {loading ? 'Analyzing...' : 'Generate Report'}
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-900/30 border border-red-800 rounded text-red-300 text-sm mb-4">
          {error}
        </div>
      )}

      {analysis ? (
        <div className="bg-slate-950/50 rounded-lg p-4 text-slate-300 text-sm leading-relaxed border border-slate-800 whitespace-pre-line font-sans">
          {analysis}
        </div>
      ) : (
        <div className="text-slate-500 text-sm italic p-4 border border-dashed border-slate-700 rounded-lg">
          Click 'Generate Report' to get expert advice on viewing distance, power requirements, and content suitability powered by Gemini AI.
        </div>
      )}
    </div>
  );
};

export default AIAdvisor;
