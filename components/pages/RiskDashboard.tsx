import React, { useMemo } from 'react';
import { useRisks } from '../../hooks/useRisks';
import { Risk, RiskStatus, RiskDimension } from '../../types';
import { ShieldExclamationIcon, CheckCircleIcon, ClockIcon, ArchiveBoxIcon } from '@heroicons/react/24/outline';
import { ResponsiveContainer, ScatterChart, XAxis, YAxis, ZAxis, Tooltip, Legend, Scatter, CartesianGrid, PieChart, Pie, Cell } from 'recharts';

const KPICard: React.FC<{ title: string; value: number; icon: React.ElementType; color: string; }> = ({ title, value, icon: Icon, color }) => (
    <div className="bg-white dark:bg-slate-950 p-6 rounded-xl shadow-md flex items-center justify-between">
        <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{title}</p>
            <p className="text-3xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
        </div>
        <div className={`p-3 rounded-full ${color}`}>
            <Icon className="h-6 w-6 text-white" />
        </div>
    </div>
);

const RiskHeatmap: React.FC<{ data: Risk[] }> = ({ data }) => {
    const chartData = data.map(risk => ({
        ...risk,
        x: risk.probability,
        y: risk.impact,
        z: risk.score,
    }));

    const CustomTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
          const data = payload[0].payload;
          return (
            <div className="bg-white dark:bg-slate-800 p-3 rounded-md shadow-lg border border-slate-200 dark:border-slate-700">
              <p className="font-bold text-slate-800 dark:text-slate-100">{data.name}</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">Probabilidad: {data.probability}</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">Impacto: {data.impact}</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">Puntuación: {data.score}</p>
            </div>
          );
        }
        return null;
    };
    
    return (
        <div className="bg-white dark:bg-slate-950 p-4 rounded-xl shadow-md h-96">
            <h3 className="font-bold text-lg mb-4 text-slate-900 dark:text-slate-100">Mapa de Calor de Riesgos</h3>
            <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 128, 128, 0.3)" />
                    <XAxis type="number" dataKey="x" name="Probabilidad" domain={[0, 6]} ticks={[1,2,3,4,5]} label={{ value: 'Probabilidad', position: 'insideBottom', offset: -10 }} />
                    <YAxis type="number" dataKey="y" name="Impacto" domain={[0, 6]} ticks={[1,2,3,4,5]} label={{ value: 'Impacto', angle: -90, position: 'insideLeft', offset: 10 }}/>
                    <ZAxis type="number" dataKey="z" name="Puntuación" range={[60, 400]} />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
                    <Legend />
                    <Scatter name="Riesgos" data={chartData} fillOpacity={0.7}>
                         {chartData.map((entry, index) => {
                             const score = entry.score;
                             let color = '#22c55e'; // green
                             if (score > 8 && score <= 15) color = '#f59e0b'; // amber
                             if (score > 15) color = '#ef4444'; // red
                             return <Cell key={`cell-${index}`} fill={color} />;
                         })}
                    </Scatter>
                </ScatterChart>
            </ResponsiveContainer>
        </div>
    );
};

const RisksByDimensionChart: React.FC<{ data: Risk[] }> = ({ data }) => {
    const dimensionCounts = useMemo(() => {
        const counts = data.reduce((acc, risk) => {
            acc[risk.dimension] = (acc[risk.dimension] || 0) + 1;
            return acc;
        }, {} as Record<RiskDimension, number>);

        return Object.entries(counts).map(([name, value]) => ({ name, value }));
    }, [data]);
    
    const COLORS = ['#eab308', '#8b5cf6', '#64748b', '#14b8a6', '#0ea5e9', '#84cc16', '#ec4899', '#f97316'];

    return (
        <div className="bg-white dark:bg-slate-950 p-4 rounded-xl shadow-md h-96">
            <h3 className="font-bold text-lg mb-4 text-slate-900 dark:text-slate-100">Riesgos por Dimensión</h3>
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie 
                      data={dimensionCounts} 
                      dataKey="value" 
                      nameKey="name" 
                      cx="50%" 
                      cy="50%" 
                      innerRadius={60} 
                      outerRadius={100} 
                      fill="#8884d8" 
                      paddingAngle={2}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {dimensionCounts.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip />
                    <Legend wrapperStyle={{fontSize: '12px'}} />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
};


const TopRisksList: React.FC<{ data: Risk[] }> = ({ data }) => {
    const topRisks = useMemo(() => {
        return [...data].sort((a, b) => b.score - a.score).slice(0, 5);
    }, [data]);
    
    const getScoreColor = (score: number) => {
        if (score > 15) return 'bg-red-500';
        if (score > 8) return 'bg-amber-500';
        return 'bg-green-500';
    }

    return (
        <div className="bg-white dark:bg-slate-950 p-4 rounded-xl shadow-md">
            <h3 className="font-bold text-lg mb-4 text-slate-900 dark:text-slate-100">Top 5 Riesgos Críticos</h3>
            <ul className="space-y-3">
                {topRisks.map(risk => (
                    <li key={risk.id} className="flex items-center justify-between p-2 rounded-md hover:bg-slate-50 dark:hover:bg-slate-900">
                        <div>
                            <p className="font-semibold text-sm text-slate-800 dark:text-slate-200">{risk.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{risk.dimension}</p>
                        </div>
                        <div className={`w-10 h-10 flex items-center justify-center rounded-full text-white font-bold text-sm ${getScoreColor(risk.score)}`}>
                            {risk.score}
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}

const RiskDashboard: React.FC = () => {
    const { risks } = useRisks();

    const kpiData = useMemo(() => {
        return {
            open: risks.filter(r => r.status === RiskStatus.Open).length,
            inProgress: risks.filter(r => r.status === RiskStatus.InProgress).length,
            closed: risks.filter(r => r.status === RiskStatus.Closed).length,
            total: risks.length,
        };
    }, [risks]);
    
    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold">Panel de Riesgos</h1>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <KPICard title="Riesgos Abiertos" value={kpiData.open} icon={ShieldExclamationIcon} color="bg-red-500" />
                <KPICard title="En Progreso" value={kpiData.inProgress} icon={ClockIcon} color="bg-amber-500" />
                <KPICard title="Riesgos Cerrados" value={kpiData.closed} icon={CheckCircleIcon} color="bg-green-500" />
                <KPICard title="Riesgos Totales" value={kpiData.total} icon={ArchiveBoxIcon} color="bg-blue-500" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <RiskHeatmap data={risks} />
                <RisksByDimensionChart data={risks} />
            </div>

            <div className="grid grid-cols-1 gap-6">
                <TopRisksList data={risks} />
            </div>
        </div>
    );
};

export default RiskDashboard;
