
import React from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Bars3Icon } from '@heroicons/react/24/outline';

interface HeaderProps {
  onMenuClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const { user } = useAuth();

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 md:px-6">
      <button
        className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-300 lg:hidden"
        onClick={onMenuClick}
      >
        <Bars3Icon className="h-6 w-6" />
        <span className="sr-only">Alternar barra lateral</span>
      </button>
      <div className="ml-auto flex items-center gap-4">
        <div className="text-right">
          <div className="font-semibold text-sm text-slate-900 dark:text-slate-100">{user?.name}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">{user?.role}</div>
        </div>
        <div className="h-10 w-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-bold text-slate-600 dark:text-slate-300">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
};

export default Header;
