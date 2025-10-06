import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { HomeIcon, TableCellsIcon, SparklesIcon, UsersIcon, ArrowLeftOnRectangleIcon, ShieldCheckIcon, ClipboardDocumentListIcon } from '@heroicons/react/24/outline';
import { Role } from '../../types';

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, setIsOpen }) => {
  const { user, logout } = useAuth();

  const navLinkClasses = "flex items-center px-4 py-2.5 text-sm font-medium rounded-lg transition-colors";
  const activeClassName = "bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white";
  const inactiveClassName = "text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800";
  
  const getNavLinkClass = ({ isActive }: { isActive: boolean }) => 
    `${navLinkClasses} ${isActive ? activeClassName : inactiveClassName}`;

  const navItems = [
    { to: '/dashboard', label: 'Consola', icon: HomeIcon },
    { to: '/risk-board', label: 'Tablero de Riesgos', icon: TableCellsIcon },
    { to: '/identify-risk', label: 'Identificar Riesgos', icon: SparklesIcon },
    { to: '/action-plans', label: 'Planes de Acción', icon: ClipboardDocumentListIcon },
    { to: '/bcp', label: 'Plan de Continuidad', icon: ShieldCheckIcon },
    ...(user?.role === Role.Admin ? [{ to: '/users', label: 'Gestión de Usuarios', icon: UsersIcon }] : [])
  ];

  return (
    <>
      <div
        className={`fixed inset-0 z-30 bg-black/50 transition-opacity lg:hidden ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsOpen(false)}
      ></div>
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 transform transition-transform lg:relative lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-3 px-3 mb-6">
           <svg className="w-8 h-8 text-blue-500" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
                <path d="M2 7L12 12M22 7L12 12M12 22V12M17 4.5L7 9.5" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
            </svg>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Sistema GIR</h1>
        </div>

        <nav className="flex-1 space-y-2">
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to} className={getNavLinkClass} onClick={() => setIsOpen(false)}>
              <item.icon className="h-5 w-5 mr-3" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto">
           <button
             onClick={logout}
             className={`${navLinkClasses} ${inactiveClassName} w-full`}
            >
              <ArrowLeftOnRectangleIcon className="h-5 w-5 mr-3" />
              Cerrar Sesión
            </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
