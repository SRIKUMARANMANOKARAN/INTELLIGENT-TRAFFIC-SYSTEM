
import React from 'react';
import { NetworkIcon } from './Icons';

export const Header: React.FC = () => {
  return (
    <header className="text-center">
      <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-cyan-300 text-glow-cyan flex items-center justify-center gap-3">
        <NetworkIcon className="w-8 h-8 sm:w-10 sm:h-10" />
        Intelligent Traffic System
      </h1>
      <p className="text-sm sm:text-base text-gray-400 mt-1">
        Dynamic Signal Optimization powered by Gemini AI
      </p>
    </header>
  );
};