import React, { useState, useMemo } from 'react';
import { useRisks } from '../../hooks/useRisks';
import { Risk, RiskDimension, Task } from '../../types';
import GanttChart from '../common/GanttChart';
import { ChevronDownIcon } from '@heroicons/react/24/solid';
import { ClipboardDocumentListIcon } from '@heroicons/react/24/outline';

const ActionPlans: React.FC = () => {
    const { risks } = useRisks();
    const [openDimension, setOpenDimension] = useState<RiskDimension | null>(null);

    const risksByDimension = useMemo(() => {
        return risks.reduce((acc, risk) => {
            if (!acc[risk.dimension]) {
                acc[risk.dimension] = [];
            }
            acc[risk.dimension].push(risk);
            return acc;
        }, {} as Record<RiskDimension, Risk[]>);
    }, [risks]);

    const toggleDimension = (dimension: RiskDimension) => {
        setOpenDimension(openDimension === dimension ? null : dimension);
    };

    const dimensionOrder = Object.values(RiskDimension);

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold">Planes de Acción por Dimensión</h1>
            <div className="space-y-4">
                {dimensionOrder.map(dimension => {
                    const dimensionRisks = risksByDimension[dimension] || [];
                    if (dimensionRisks.length === 0) return null;
                    
                    const tasks: (Task & { riskCreatedAt: Date })[] = dimensionRisks.flatMap(risk =>
                        (risk.actionPlan?.tasks || []).map(task => ({
                            ...task,
                            riskCreatedAt: risk.createdAt,
                        }))
                    );

                    const isOpen = openDimension === dimension;

                    return (
                        <div key={dimension} className="bg-white dark:bg-slate-950 rounded-xl shadow-md overflow-hidden transition-all duration-300">
                            <button
                                onClick={() => toggleDimension(dimension)}
                                className="w-full flex justify-between items-center p-4 text-left hover:bg-slate-50 dark:hover:bg-slate-900"
                                aria-expanded={isOpen}
                            >
                                <div className="flex items-center gap-3">
                                    <ClipboardDocumentListIcon className="h-6 w-6 text-blue-500 flex-shrink-0" />
                                    <div>
                                        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">{dimension}</h2>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">{dimensionRisks.length} riesgo(s) identificado(s)</p>
                                    </div>
                                </div>
                                <ChevronDownIcon className={`h-6 w-6 text-slate-500 dark:text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                            </button>
                            
                            <div className={`transition-all duration-500 ease-in-out ${isOpen ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                                <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-6">
                                    <div>
                                        <h3 className="font-semibold mb-2 text-slate-800 dark:text-slate-200">Riesgos en esta Dimensión:</h3>
                                        <div className="space-y-1">
                                            {dimensionRisks.map(risk => (
                                                <div key={risk.id} className="text-sm bg-slate-50 dark:bg-slate-800/50 p-2 rounded-md flex justify-between">
                                                   <span className="text-slate-700 dark:text-slate-300">{risk.name}</span> 
                                                   <span className="font-bold">Puntuación: {risk.score}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="font-semibold mb-2 text-slate-800 dark:text-slate-200">Cronograma de Tareas (Gantt):</h3>
                                        <GanttChart tasks={tasks} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ActionPlans;
