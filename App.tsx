import React from 'react';
import Calculator from './components/Calculator';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-orange-500/30">
      {/* Minimalist Navbar - Hidden on Print */}
      <nav className="border-b border-gray-200 bg-white/95 backdrop-blur-md sticky top-0 z-50 no-print">
        <div className="max-w-[1600px] mx-auto px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Icon */}
            <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center shadow-lg shadow-orange-500/20">
               <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
               </svg>
            </div>
            {/* Text Logo */}
            <div className="flex flex-col leading-tight">
              <span className="text-xl font-extrabold text-slate-900 tracking-tight">
                Wefone <span className="text-orange-600">LED Calculator</span>
              </span>
              <span className="text-[10px] font-semibold text-slate-400 tracking-widest uppercase">
                Professional Configuration Tool
              </span>
            </div>
          </div>
        </div>
      </nav>
      
      <main className="pt-10 pb-24 bg-gray-50/50">
        <Calculator />
      </main>
    </div>
  );
};

export default App;