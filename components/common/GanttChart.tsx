import React from 'react';
import { Task } from '../../types';
import { MOCK_USERS } from '../../constants';

// Helper to get user name
const getUserName = (id: string) => MOCK_USERS.find(u => u.id === id)?.name || 'Desconocido';

// Date helpers
const dayDiff = (d1: Date, d2: Date) => {
    return Math.ceil(Math.abs(d1.getTime() - d2.getTime()) / (1000 * 3600 * 24));
};

const getStatusColor = (task: Task) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = task.dueDate ? new Date(task.dueDate) : null;

    if (task.status === 'Completado') return 'bg-green-500';
    if (dueDate && dueDate < today) return 'bg-red-500'; // Overdue
    if (task.status === 'En Progreso') return 'bg-amber-500';
    if (dueDate && dayDiff(dueDate, today) <= 7) return 'bg-amber-500'; // Due soon
    return 'bg-blue-500'; // Pending, not due soon
};


interface GanttChartProps {
    tasks: (Task & { riskCreatedAt: Date })[];
}

const GanttChart: React.FC<GanttChartProps> = ({ tasks }) => {
    if (tasks.length === 0) {
        return <p className="text-center text-slate-500 italic p-4">No hay tareas con planes de acción definidos en esta dimensión.</p>;
    }

    const tasksWithDates = tasks.filter(t => t.dueDate);

    if (tasksWithDates.length === 0) {
        return <p className="text-center text-slate-500 italic p-4">No hay tareas con fechas de vencimiento para mostrar en el gráfico.</p>;
    }

    const startDates = tasksWithDates.map(t => new Date(t.riskCreatedAt));
    const endDates = tasksWithDates.map(t => new Date(t.dueDate!));

    const minDate = new Date(Math.min(...startDates.map(d => d.getTime())));
    minDate.setDate(minDate.getDate() - 5); // Add some padding
    const maxDate = new Date(Math.max(...endDates.map(d => d.getTime())));
    maxDate.setDate(maxDate.getDate() + 5); // Add some padding

    const totalDays = dayDiff(minDate, maxDate);

    const getMonths = () => {
        const months = [];
        let currentDate = new Date(minDate);
        while (currentDate <= maxDate) {
            months.push(new Date(currentDate));
            currentDate.setMonth(currentDate.getMonth() + 1);
            currentDate.setDate(1);
        }
        return months;
    };
    const months = getMonths();

    return (
        <div className="w-full overflow-x-auto p-2 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
            <div className="relative" style={{ minWidth: `${totalDays * 15}px` }}>
                {/* Month headers */}
                <div className="flex h-8 border-b border-slate-300 dark:border-slate-700 sticky top-0 bg-slate-50 dark:bg-slate-800/50 z-10">
                    {months.map((month, index) => {
                        const nextMonthDate = new Date(month);
                        nextMonthDate.setMonth(nextMonthDate.getMonth() + 1);
                        const daysInPeriod = dayDiff(month, index + 1 < months.length ? months[index+1] : maxDate);
                        const width = daysInPeriod / totalDays * 100;

                        return (
                            <div key={index} style={{ width: `${width}%` }} className="text-xs font-semibold text-slate-600 dark:text-slate-400 border-r border-slate-300 dark:border-slate-700 pl-2 flex items-center">
                                {month.toLocaleString('es-ES', { month: 'short' })} '{month.getFullYear().toString().slice(-2)}
                            </div>
                        )
                    })}
                </div>

                {/* Task rows */}
                <div className="mt-2 space-y-3 relative">
                     {/* Grid lines for months */}
                    <div className="absolute top-0 left-0 w-full h-full flex">
                        {months.map((month, index) => {
                            const nextMonthDate = new Date(month);
                            nextMonthDate.setMonth(nextMonthDate.getMonth() + 1);
                            const daysInPeriod = dayDiff(month, index + 1 < months.length ? months[index+1] : maxDate);
                            const width = daysInPeriod / totalDays * 100;
                            return (
                                <div key={`grid-${index}`} style={{ width: `${width}%` }} className="h-full border-r border-slate-300/50 dark:border-slate-700/50"></div>
                            )
                        })}
                    </div>

                    {tasksWithDates.map((task) => {
                        const startDate = new Date(task.riskCreatedAt);
                        const dueDate = new Date(task.dueDate!);
                        const left = dayDiff(minDate, startDate) / totalDays * 100;
                        const width = Math.max(dayDiff(startDate, dueDate) / totalDays * 100, 0.5); // Min width for visibility

                        return (
                            <div key={task.id} className="group relative h-8 flex items-center text-xs text-white px-2 rounded" style={{ marginLeft: `${left}%`, width: `${width}%`, backgroundColor: getStatusColor(task).replace('bg-','').replace('-500', '') }}>
                                <p className="truncate font-medium">{task.description}</p>
                                
                                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-64 z-20 hidden group-hover:block bg-white dark:bg-slate-900 p-3 rounded-md shadow-2xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200">
                                    <p className="font-bold text-sm mb-1">{task.description}</p>
                                    <p className="text-xs"><strong>Asignado a:</strong> {getUserName(task.assigneeId)}</p>
                                    <p className="text-xs"><strong>Estado:</strong> {task.status}</p>
                                    <p className="text-xs"><strong>Vence:</strong> {dueDate.toLocaleDateString()}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default GanttChart;
