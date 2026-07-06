import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from './Button';
import { useApp } from '../AppContext';

interface HeaderProps {
  title?: string;
  onBack?: () => void;
  rightAction?: React.ReactNode;
}

export const Header: React.FC<HeaderProps> = ({ title, onBack, rightAction }) => {
  return (
    <header className="flex items-center justify-between p-4 min-h-[80px]">
      <div className="w-16">
        {onBack && (
          <Button variant="ghost" size="icon" onClick={onBack} aria-label="Go back">
            <ArrowLeft className="w-8 h-8" />
          </Button>
        )}
      </div>
      
      {title && (
        <h1 className="text-[1.25em] font-bold text-blue-950 text-center flex-1">
          {title}
        </h1>
      )}

      <div className="w-16 flex justify-end">
        {rightAction}
      </div>
    </header>
  );
};
