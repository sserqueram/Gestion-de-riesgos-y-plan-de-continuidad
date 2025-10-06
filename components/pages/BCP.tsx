import React, { useState, useMemo } from 'react';
import { useRisks } from '../../hooks/useRisks';
import { RiskStatus } from '../../types';
import { generateBCPWithAI } from '../../services/geminiService';
import { ShieldCheckIcon, SparklesIcon } from '@heroicons/react/24/solid';

const BCP: React.FC = () => {
    const { risks } = useRisks();
    const [bcpContent, setBcpContent] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);

    const continuityLevel = useMemo(() => {
        const totalRisks = risks.length;
        if (totalRisks === 0) return 100;
        const openOrAcceptedRisks = risks.filter(r => r.status === RiskStatus.Open || r.status === RiskStatus.Accepted).length;
        return Math.round(((totalRisks - openOrAcceptedRisks) / totalRisks) * 100);
    }, [risks]);

    const getContinuityColor = () => {
        if (continuityLevel > 75) return 'text-green-500';
        if (continuityLevel > 40) return 'text-amber-500';
        return 'text-red-500';
    };

    const handleGenerateBCP = async () => {
        setIsLoading(true);
        const content = await generateBCPWithAI(risks);
        setBcpContent(content);
        setIsLoading(false);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold">Plan de Continuidad del Negocio (BCP)</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 bg-white dark:bg-slate-950 p-6 rounded-xl shadow-md flex flex-col items-center justify-center text-center">
                    <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100">Nivel de Continuidad del Negocio</h3>
                    <p className={`text-6xl font-bold my-4 ${getContinuityColor()}`}>{continuityLevel}%</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        Este valor representa el porcentaje de riesgos que están siendo gestionados activamente (En Progreso o Cerrados).
                    </p>
                </div>
                <div className="md:col-span-2 bg-white dark:bg-slate-950 p-6 rounded-xl shadow-md">
                     <h3 className="text-lg font-bold mb-2 flex items-center gap-2"><ShieldCheckIcon className="h-6 w-6 text-blue-500"/>Generador de BCP con IA</h3>
                     <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                        Utiliza la inteligencia artificial para analizar los riesgos más críticos de tu organización y generar un borrador del Plan de Continuidad del Negocio. Este plan identificará procesos críticos, definirá objetivos de recuperación (RTO/RPO) y propondrá estrategias clave.
                     </p>
                     <button
                        onClick={handleGenerateBCP}
                        disabled={isLoading}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400"
                    >
                        {isLoading ? <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div><span>Generando Plan...</span></> : <><SparklesIcon className="h-5 w-5"/><span>Generar BCP con IA</span></>}
                    </button>
                </div>
            </div>
            
            {bcpContent && (
                <div className="bg-white dark:bg-slate-950 p-6 rounded-xl shadow-md">
                     <h2 className="text-xl font-bold mb-4">Borrador del Plan de Continuidad del Negocio</h2>
                     <pre className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300 font-sans bg-slate-50 dark:bg-slate-900 p-4 rounded-md">
                        {bcpContent}
                     </pre>
                </div>
            )}
        </div>
    );
};

export default BCP;
