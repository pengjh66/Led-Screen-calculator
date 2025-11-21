import React from 'react';
import Calculator from './components/Calculator';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-orange-500/30">
      {/* Minimalist Navbar */}
      <nav className="border-b border-gray-200 bg-white/95 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-8 h-24 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <a href="https://wefoneled.com/" target="_blank" rel="noopener noreferrer" className="group transition-opacity hover:opacity-80">
               {/* Wefone Logo */}
               {/* Note: Using a common URL pattern for the logo. If this doesn't load, replace src with your local asset */}
               <img 
                 src="https://wefoneled.com/wp-content/uploads/2021/05/logo.png" 
                 alt="Wefone" 
                 className="h-12 w-auto object-contain"
                 onError={(e) => {
                   // Fallback if image fails to load
                   e.currentTarget.style.display = 'none';
                   e.currentTarget.nextElementSibling?.classList.remove('hidden');
                 }}
               />
               <span className="hidden text-3xl font-extrabold text-orange-500 tracking-tighter italic">
                 wefone
               </span>
            </a>
            <div className="h-8 w-px bg-gray-200"></div>
            <span className="font-medium text-xl tracking-tight text-slate-500">Calculator</span>
          </div>
        </div>
      </nav>
      
      <main className="pt-12 pb-24 bg-gray-50/50">
        <Calculator />
      </main>
    </div>
  );
};

export default App;