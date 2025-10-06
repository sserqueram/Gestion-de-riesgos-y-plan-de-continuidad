import React, { useState, useRef } from 'react';
import { Risk, RiskDimension, RiskStatus, Task, TaskStatus, ActionPlan, Evidence } from '../../types';
import { useRisks } from '../../hooks/useRisks';
import { useAuth } from '../../hooks/useAuth';
import { MOCK_USERS } from '../../constants';
import { XMarkIcon, SparklesIcon, PaperClipIcon, XCircleIcon } from '@heroicons/react/24/solid';
import { generateActionPlanWithAI } from '../../services/geminiService';

interface RiskFormModalProps {
    risk: Partial<Risk> | null;
    onClose: () => void;
}

const RiskFormModal: React.FC<RiskFormModalProps> = ({ risk, onClose }) => {
    const { addRisk, updateRisk, loading } = useRisks();
    const { user: currentUser } = useAuth();
    const isEditing = risk && risk.id;
    const [isAILoading, setIsAILoading] = useState(false);
    const evidenceInputRef = useRef<HTMLInputElement>(null);
    const [currentTaskIndex, setCurrentTaskIndex] = useState<number | null>(null);

    const [formData, setFormData] = useState<Partial<Risk>>({
        name: '',
        description: '',
        dimension: RiskDimension.Financial,
        probability: 3,
        impact: 3,
        currentControls: '',
        ownerId: currentUser?.id || '',
        status: RiskStatus.Open,
        actionPlan: { objective: '', tasks: [] },
        ...risk,
    });
    
    const handleGeneratePlan = async () => {
        if (!formData.name) return;
        setIsAILoading(true);
        const suggestion = await generateActionPlanWithAI(formData);
        const newTasks: Task[] = suggestion.tasks.map(desc => ({
            id: `task-${Date.now()}-${Math.random()}`,
            description: desc,
            assigneeId: currentUser?.id || '',
            status: TaskStatus.Pending,
            evidence: [],
        }));

        setFormData(prev => ({
            ...prev,
            actionPlan: {
                objective: suggestion.objective,
                tasks: [...(prev.actionPlan?.tasks || []), ...newTasks]
            }
        }));
        setIsAILoading(false);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: name === 'probability' || name === 'impact' ? parseInt(value, 10) : value }));
    };

    const handleActionPlanChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            actionPlan: { ...prev.actionPlan!, [name]: value }
        }));
    };

    const handleTaskChange = (index: number, e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const tasks = [...(formData.actionPlan?.tasks || [])];
        tasks[index] = { ...tasks[index], [name]: value };
        setFormData(prev => ({ ...prev, actionPlan: { ...prev.actionPlan!, tasks } }));
    };

    const handleAddTask = () => {
        const newTask: Task = {
            id: `task-${Date.now()}`,
            description: '',
            assigneeId: currentUser?.id || '',
            status: TaskStatus.Pending,
            evidence: []
        };
        const tasks = [...(formData.actionPlan?.tasks || []), newTask];
        setFormData(prev => ({ ...prev, actionPlan: { ...prev.actionPlan!, tasks } }));
    };

    const handleRemoveTask = (index: number) => {
        const tasks = [...(formData.actionPlan?.tasks || [])];
        tasks.splice(index, 1);
        setFormData(prev => ({...prev, actionPlan: { ...prev.actionPlan!, tasks }}));
    };

    const handleEvidenceUploadClick = (index: number) => {
        setCurrentTaskIndex(index);
        evidenceInputRef.current?.click();
    };

    const handleEvidenceFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0] && currentTaskIndex !== null) {
            const file = e.target.files[0];
            const newEvidence: Evidence = {
                id: `evidence-${Date.now()}`,
                fileName: file.name,
                fileType: file.type.startsWith('image/') ? 'image' : (file.type === 'application/pdf' ? 'pdf' : 'other'),
                url: URL.createObjectURL(file), // Mock URL for display
                uploadedAt: new Date()
            };
            const tasks = [...(formData.actionPlan?.tasks || [])];
            tasks[currentTaskIndex].evidence.push(newEvidence);
            setFormData(prev => ({ ...prev, actionPlan: { ...prev.actionPlan!, tasks } }));
            setCurrentTaskIndex(null);
        }
        // Reset file input value
        if(e.target) {
            e.target.value = '';
        }
    };
    
    const handleRemoveEvidence = (taskIndex: number, evidenceId: string) => {
        const tasks = [...(formData.actionPlan?.tasks || [])];
        tasks[taskIndex].evidence = tasks[taskIndex].evidence.filter(ev => ev.id !== evidenceId);
        setFormData(prev => ({ ...prev, actionPlan: { ...prev.actionPlan!, tasks } }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isEditing) {
            await updateRisk(formData as Risk);
        } else {
            await addRisk(formData as Omit<Risk, 'id' | 'score' | 'createdAt'>);
        }
        onClose();
    };
    
    const riskScore = (formData.probability || 0) * (formData.impact || 0);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onClose}>
            <div className="relative bg-white dark:bg-slate-950 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-start justify-between p-4 border-b rounded-t dark:border-slate-800 shrink-0">
                    <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
                        {isEditing ? 'Editar Riesgo y Plan de Acción' : 'Registrar Nuevo Riesgo'}
                    </h3>
                    <button onClick={onClose} type="button" className="text-slate-400 bg-transparent hover:bg-slate-200 hover:text-slate-900 rounded-lg text-sm p-1.5 ml-auto inline-flex items-center dark:hover:bg-slate-800 dark:hover:text-white">
                        <XMarkIcon className="w-5 h-5"/>
                        <span className="sr-only">Cerrar modal</span>
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
                    {/* Risk Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="name" className="block mb-2 text-sm font-medium text-slate-900 dark:text-white">Nombre del Riesgo</label>
                            <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-slate-800 dark:border-slate-700 dark:placeholder-slate-400 dark:text-white" required />
                        </div>
                        <div>
                            <label htmlFor="ownerId" className="block mb-2 text-sm font-medium text-slate-900 dark:text-white">Propietario</label>
                            <select name="ownerId" id="ownerId" value={formData.ownerId} onChange={handleChange} className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-slate-800 dark:border-slate-700 dark:text-white">
                                {MOCK_USERS.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                            </select>
                         </div>
                    </div>
                     <div>
                        <label htmlFor="description" className="block mb-2 text-sm font-medium text-slate-900 dark:text-white">Descripción</label>
                        <textarea name="description" id="description" value={formData.description} onChange={handleChange} rows={3} className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-slate-800 dark:border-slate-700 dark:placeholder-slate-400 dark:text-white"></textarea>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <div>
                            <label htmlFor="dimension" className="block mb-2 text-sm font-medium text-slate-900 dark:text-white">Dimensión</label>
                            <select name="dimension" id="dimension" value={formData.dimension} onChange={handleChange} className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-slate-800 dark:border-slate-700 dark:text-white">
                                {Object.values(RiskDimension).map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                         </div>
                         {isEditing && (
                             <div>
                                <label htmlFor="status" className="block mb-2 text-sm font-medium text-slate-900 dark:text-white">Estado</label>
                                <select name="status" id="status" value={formData.status} onChange={handleChange} className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-slate-800 dark:border-slate-700 dark:text-white">
                                    {Object.values(RiskStatus).map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                             </div>
                        )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                        <div>
                            <label htmlFor="probability" className="block mb-2 text-sm font-medium text-slate-900 dark:text-white">Probabilidad (1-5)</label>
                            <input type="number" name="probability" id="probability" value={formData.probability} onChange={handleChange} min="1" max="5" className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                        </div>
                        <div>
                            <label htmlFor="impact" className="block mb-2 text-sm font-medium text-slate-900 dark:text-white">Impacto (1-5)</label>
                            <input type="number" name="impact" id="impact" value={formData.impact} onChange={handleChange} min="1" max="5" className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
                        </div>
                        <div className="text-center mt-4 md:mt-7">
                            <span className="text-sm font-medium text-slate-900 dark:text-white">Puntuación de Riesgo:</span>
                            <span className="text-2xl font-bold ml-2 text-slate-900 dark:text-white">{riskScore}</span>
                        </div>
                    </div>
                    
                    {/* Action Plan Section */}
                    <div className="border-t dark:border-slate-800 pt-4 mt-4">
                        <div className="flex justify-between items-center mb-2">
                           <h4 className="text-lg font-semibold text-slate-900 dark:text-white">Plan de Acción</h4>
                            <button
                                type="button"
                                onClick={handleGeneratePlan}
                                disabled={isAILoading || !formData.name}
                                className="flex items-center justify-center gap-2 px-3 py-1.5 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-indigo-400"
                            >
                                {isAILoading ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div><span>...</span></> : <><SparklesIcon className="h-4 w-4"/><span>Sugerir Plan con IA</span></>}
                            </button>
                        </div>
                        <div>
                           <label htmlFor="objective" className="block mb-2 text-sm font-medium text-slate-900 dark:text-white">Objetivo del Plan</label>
                           <textarea name="objective" id="objective" value={formData.actionPlan?.objective} onChange={handleActionPlanChange} rows={2} className="bg-slate-50 border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-slate-800 dark:border-slate-700 dark:placeholder-slate-400 dark:text-white"></textarea>
                        </div>

                        <div className="mt-4 space-y-3">
                            <h5 className="font-semibold">Tareas</h5>
                            {formData.actionPlan?.tasks.map((task, index) => (
                                <div key={task.id} className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg space-y-2 border border-slate-200 dark:border-slate-700">
                                    <div className="flex justify-end">
                                         <button type="button" onClick={() => handleRemoveTask(index)} className="text-red-500 hover:text-red-700">
                                             <XCircleIcon className="w-5 h-5"/>
                                         </button>
                                    </div>
                                    <textarea name="description" value={task.description} onChange={(e) => handleTaskChange(index, e as any)} placeholder="Descripción de la tarea" rows={2} className="bg-white border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2 dark:bg-slate-900 dark:border-slate-600 dark:text-white" />
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                        <select name="assigneeId" value={task.assigneeId} onChange={(e) => handleTaskChange(index, e)} className="bg-white border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2 dark:bg-slate-900 dark:border-slate-600 dark:text-white">
                                             {MOCK_USERS.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                                        </select>
                                        <input type="date" name="dueDate" value={task.dueDate} onChange={(e) => handleTaskChange(index, e)} className="bg-white border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2 dark:bg-slate-900 dark:border-slate-600 dark:text-white" />
                                        <select name="status" value={task.status} onChange={(e) => handleTaskChange(index, e)} className="bg-white border border-slate-300 text-slate-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2 dark:bg-slate-900 dark:border-slate-600 dark:text-white">
                                             {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                    </div>
                                    {/* Evidence Section */}
                                    <div className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-700">
                                        <div className="flex items-center justify-between mb-2">
                                            <h6 className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase">Evidencias</h6>
                                            <button type="button" onClick={() => handleEvidenceUploadClick(index)} className="flex items-center gap-1 text-xs bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 text-slate-700 dark:text-slate-200 font-semibold px-2 py-1 rounded-md">
                                                <PaperClipIcon className="w-3 h-3"/> Adjuntar
                                            </button>
                                        </div>
                                        <div className="flex flex-wrap gap-3">
                                            {task.evidence.length > 0 ? task.evidence.map(ev => (
                                                <div key={ev.id} className="relative w-full sm:w-auto bg-slate-100 dark:bg-slate-700/50 rounded-md p-2 border border-slate-200 dark:border-slate-600">
                                                    <div className="flex items-center gap-2">
                                                        {ev.fileType === 'image' ? (
                                                            <a href={ev.url} target="_blank" rel="noopener noreferrer" title={`Ver ${ev.fileName}`}>
                                                                <img src={ev.url} alt={ev.fileName} className="w-10 h-10 object-cover rounded-sm flex-shrink-0" />
                                                            </a>
                                                        ) : (
                                                            <a href={ev.url} target="_blank" rel="noopener noreferrer" className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-slate-200 dark:bg-slate-600 rounded-sm" title={`Ver ${ev.fileName}`}>
                                                                <PaperClipIcon className="w-5 h-5 text-slate-500 dark:text-slate-400"/>
                                                            </a>
                                                        )}
                                                        <div className="flex-1 overflow-hidden">
                                                            <p className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate" title={ev.fileName}>{ev.fileName}</p>
                                                            <a href={ev.url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-500 hover:underline">Ver archivo</a>
                                                        </div>
                                                    </div>
                                                    <button 
                                                        type="button" 
                                                        onClick={() => handleRemoveEvidence(index, ev.id)} 
                                                        className="absolute -top-1.5 -right-1.5 bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-full p-0.5 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-700 shadow"
                                                        aria-label={`Eliminar evidencia ${ev.fileName}`}
                                                    >
                                                        <XCircleIcon className="w-5 h-5"/>
                                                    </button>
                                                </div>
                                            )) : <p className="text-xs text-slate-400 dark:text-slate-500 italic">No hay evidencias adjuntas.</p>}
                                        </div>
                                    </div>
                                </div>
                            ))}
                             <button type="button" onClick={handleAddTask} className="w-full text-sm text-blue-600 dark:text-blue-400 hover:underline p-2">+ Añadir Tarea Manualmente</button>
                             <input type="file" ref={evidenceInputRef} onChange={handleEvidenceFileChange} accept="image/*,application/pdf" className="hidden"/>
                        </div>
                    </div>
                </form>

                <div className="flex items-center p-6 space-x-2 border-t border-slate-200 rounded-b dark:border-slate-800 shrink-0">
                    <button onClick={handleSubmit} type="submit" disabled={loading} className="text-white bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-blue-600 dark:hover:bg-blue-700 dark:focus:ring-blue-800 disabled:bg-blue-400">
                        {loading ? 'Guardando...' : (isEditing ? 'Guardar Cambios' : 'Crear Riesgo')}
                    </button>
                    <button onClick={onClose} type="button" className="text-slate-500 bg-white hover:bg-slate-100 focus:ring-4 focus:outline-none focus:ring-blue-300 rounded-lg border border-slate-200 text-sm font-medium px-5 py-2.5 hover:text-slate-900 focus:z-10 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600 dark:hover:text-white dark:hover:bg-slate-700">Cancelar</button>
                </div>
            </div>
        </div>
    );
};

export default RiskFormModal;