import React from 'react';

const Logo = () => {
  return (
    <div className="mb-6 flex items-center justify-center">
      <div className="relative">
        {/* Main circle with gradient */}
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-slate-700 via-slate-800 to-black border-2 border-slate-500 shadow-xl flex items-center justify-center overflow-hidden relative">
          {/* Create icon container */}
          <div className="relative z-10 w-12 h-12 bg-gradient-to-br from-slate-600 to-slate-800 rounded-lg flex items-center justify-center transform rotate-45">
            {/* Horizontal line of plus */}
            <div className="absolute w-8 h-1.5 bg-gradient-to-r from-slate-300 to-slate-400 rounded-full"></div>
            {/* Vertical line of plus */}
            <div className="absolute w-1.5 h-8 bg-gradient-to-b from-slate-300 to-slate-400 rounded-full"></div>
          </div>
        </div>

        {/* Circular stripe that matches the logo radius */}
        <div className="absolute inset-0 rounded-full border-[3px] border-green-400/70 animate-spin-slow"></div>
        
        {/* Secondary stripe for extra visibility */}
        <div className="absolute inset-0 rounded-full border-[3px] border-blue-400/70 animate-spin-slow" style={{ animationDelay: '-2s' }}></div>
        
        {/* Outer glowing ring */}
        <div className="absolute -inset-2 rounded-full bg-gradient-to-br from-slate-400/20 to-transparent blur-md"></div>
        
        {/* Decorative rings */}
        <div className="absolute -inset-1 rounded-full border border-slate-500/50"></div>
        <div className="absolute -inset-2 rounded-full border border-slate-600/30"></div>
        
        {/* Shine effect */}
        <div className="absolute top-1 left-2 w-4 h-4 rounded-full bg-slate-300 opacity-20 blur-sm"></div>
      </div>
    </div>
  );
};

export default Logo;