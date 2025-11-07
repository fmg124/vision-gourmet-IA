
import React from 'react';
import { LogoIcon } from './Icon';

export const Header: React.FC = () => {
  return (
    <header className="bg-base-200/50 backdrop-blur-sm sticky top-0 z-40 w-full border-b border-base-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center h-16">
          <div className="flex items-center space-x-3">
            <LogoIcon className="h-8 w-8 text-brand-primary" />
            <h1 className="text-xl md:text-2xl font-bold text-content-100 tracking-tight">
              Visión Gourmet IA
            </h1>
          </div>
        </div>
      </div>
    </header>
  );
};
