import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheckIcon, ClipboardDocumentCheckIcon, BeakerIcon, HeartIcon, LightBulbIcon, UserGroupIcon } from '@heroicons/react/24/outline';

interface ModuleCardProps {
    icon: React.ElementType;
    title: string;
    to: string;
    enabled: boolean;
}

const ModuleCard: React.FC<ModuleCardProps> = ({ icon: Icon, title, to, enabled }) => {
    const content = (
        <div className={`relative group p-6 rounded-xl shadow-md flex flex-col items-center text-center transition-all duration-300 ${enabled ? 'bg-white dark:bg-slate-950 hover:shadow-lg hover:-translate-y-1 cursor-pointer' : 'bg-slate-100 dark:bg-slate-800/50 cursor-not-allowed'}`}>
            {!enabled && (
                <div className="absolute top-2 right-2 px-2 py-0.5 bg-amber-500 text-white text-xs font-semibold rounded-full">
                    Próximamente
                </div>
            )}
            <div className={`p-4 rounded-full mb-4 ${enabled ? 'bg-blue-100 dark:bg-blue-900/50' : 'bg-slate-200 dark:bg-slate-700'}`}>
                <Icon className={`h-8 w-8 ${enabled ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`} />
            </div>
            <h3 className={`font-bold text-lg ${enabled ? 'text-slate-900 dark:text-slate-100' : 'text-slate-500 dark:text-slate-400'}`}>{title}</h3>
            <p className={`text-sm mt-1 ${enabled ? 'text-slate-500 dark:text-slate-400' : 'text-slate-400 dark:text-slate-500'}`}>
                {enabled ? 'Acceder al módulo' : 'Este módulo estará disponible pronto.'}
            </p>
        </div>
    );

    if (enabled) {
        return <Link to={to}>{content}</Link>;
    }
    
    return <div>{content}</div>;
};

const Dashboard: React.FC = () => {
    const modules: ModuleCardProps[] = [
        { icon: ShieldCheckIcon, title: 'Gestión de Riesgo y Plan de Continuidad', to: '/risk-dashboard', enabled: true },
        { icon: ClipboardDocumentCheckIcon, title: 'Gestión de Auditorías', to: '#', enabled: false },
        { icon: BeakerIcon, title: 'Gestión de Calidad', to: '#', enabled: false },
        { icon: HeartIcon, title: 'Gestión de Seguridad y Salud en el Trabajo', to: '#', enabled: false },
        { icon: LightBulbIcon, title: 'Gestión de Ideas de Mejora e Innovación', to: '#', enabled: false },
        { icon: UserGroupIcon, title: 'Gestión de Desempeño y desarrollo del personal', to: '#', enabled: false },
    ];

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold">Consola de Sistemas de Gestión</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {modules.map(module => (
                    <ModuleCard key={module.title} {...module} />
                ))}
            </div>
        </div>
    );
};

export default Dashboard;
