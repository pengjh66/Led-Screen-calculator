import React from 'react';
import Calculator from './components/Calculator';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 font-sans selection:bg-blue-500/30">
      {/* Minimalist Navbar */}
      <nav className="border-b border-zinc-900 bg-[#050505]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-lg shadow-white/10">
              <svg className="w-5 h-5 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </div>
            <span className="font-bold text-lg tracking-tight">LumiCalc <span className="font-normal text-zinc-500">Pro</span></span>
          </div>
          <div className="hidden md:flex items-center gap-4 text-xs font-medium text-zinc-500">
            <span>LED CONFIGURATOR</span>
            <span className="w-1 h-1 bg-zinc-800 rounded-full"></span>
            <span>V1.0</span>
          </div>
        </div>
      </nav>
      
      <main className="pt-8 pb-20">
        <Calculator />
      </main>

      <footer className="border-t border-zinc-900 py-12">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-zinc-600 text-sm">&copy; {new Date().getFullYear()} LumiCalc Pro. Designed for AV Professionals.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;