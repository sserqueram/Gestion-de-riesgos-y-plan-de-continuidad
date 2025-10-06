import React, { useState, useMemo, useRef } from 'react';
import { useRisks } from '../../hooks/useRisks';
import { Risk, RiskDimension, RiskStatus, User } from '../../types';
import { MOCK_USERS } from '../../constants';
import RiskFormModal from '../risk/RiskFormModal';
import * as XLSX from 'xlsx';
import { useAuth } from '../../hooks/useAuth';
import { completeRiskDataWithAI } from '../../services/geminiService';

const RiskBoard: React.FC = () => {
    const { risks, addRisks } = useRisks();
    const { user: currentUser } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState<{ dimension: string, owner: string, status: string, scoreRange: [number, number] }>({
        dimension: 'All',
        owner: 'All',
        status: 'All',
        scoreRange: [0, 25],
    });
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRisk, setSelectedRisk] = useState<Risk | null>(null);
    const importInputRef = useRef<HTMLInputElement>(null);
    const [importResults, setImportResults] = useState<{success: number, errors: string[], skipped: number}>({success: 0, errors: [], skipped: 0});
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };
    
    const handleScoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseInt(e.target.value, 10);
        setFilters(prev => ({...prev, scoreRange: [prev.scoreRange[0], value]}));
    };

    const filteredRisks = useMemo(() => {
        return risks.filter(risk => {
            const searchMatch = risk.name.toLowerCase().includes(searchTerm.toLowerCase()) || risk.description.toLowerCase().includes(searchTerm.toLowerCase());
            const dimensionMatch = filters.dimension === 'All' || risk.dimension === filters.dimension;
            const ownerMatch = filters.owner === 'All' || risk.ownerId === filters.owner;
            const statusMatch = filters.status === 'All' || risk.status === filters.status;
            const scoreMatch = risk.score >= filters.scoreRange[0] && risk.score <= filters.scoreRange[1];

            return searchMatch && dimensionMatch && ownerMatch && statusMatch && scoreMatch;
        });
    }, [risks, searchTerm, filters]);

    const handleRowClick = (risk: Risk) => {
        setSelectedRisk(risk);
        setIsModalOpen(true);
    };
    
    const handleAddNew = () => {
        setSelectedRisk(null);
        setIsModalOpen(true);
    };
    
    const exportToXLSX = () => {
        const worksheet = XLSX.utils.json_to_sheet(risks);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Riesgos");
        XLSX.writeFile(workbook, "GestionDeRiesgos.xlsx");
    };

    const downloadTemplate = () => {
        const templateData = [{ name: 'Ej: Falla en la cadena de frío' }];
        const worksheet = XLSX.utils.json_to_sheet(templateData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Plantilla");
        XLSX.writeFile(workbook, "Plantilla_Importacion_Riesgos.xlsx");
    };
    
    const handleImportClick = () => {
        importInputRef.current?.click();
    };

    const processImportedData = async (json: any[]) => {
        let successCount = 0;
        let skippedCount = 0;
        const errorMessages: string[] = [];
        const risksToAdd: Omit<Risk, 'id' | 'score' | 'createdAt'>[] = [];

        for (const [index, item] of json.entries()) {
            const rowNum = index + 2;

            if (!item.name || typeof item.name !== 'string' || item.name.trim() === '') {
                errorMessages.push(`Fila ${rowNum}: La columna 'name' es obligatoria.`);
                continue;
            }

            const isDuplicate = risks.some(existingRisk => 
                existingRisk.name.toLowerCase().trim() === item.name.toLowerCase().trim()
            );

            if (isDuplicate) {
                skippedCount++;
                continue;
            }

            const needsCompletion = !item.description || !item.dimension || !item.probability || !item.impact;
            let riskData: Partial<Risk> = { ...item };

            if (needsCompletion) {
                try {
                    const aiData = await completeRiskDataWithAI(item.name.trim());
                    riskData.name = aiData.name;
                    riskData.description = item.description || aiData.description;
                    riskData.dimension = item.dimension || aiData.dimension;
                    riskData.probability = item.probability || aiData.probability;
                    riskData.impact = item.impact || aiData.impact;
                } catch (aiError) {
                    errorMessages.push(`Fila ${rowNum}: La IA falló al completar datos para "${item.name}".`);
                    continue;
                }
            }
            
            const finalRisk: Omit<Risk, 'id' | 'score' | 'createdAt'> = {
                name: riskData.name!,
                description: riskData.description || "Descripción no proporcionada.",
                dimension: Object.values(RiskDimension).includes(riskData.dimension as RiskDimension) 
                    ? riskData.dimension as RiskDimension 
                    : RiskDimension.Strategic,
                probability: (riskData.probability && !isNaN(Number(riskData.probability)) && riskData.probability >= 1 && riskData.probability <= 5) ? Number(riskData.probability) : 3,
                impact: (riskData.impact && !isNaN(Number(riskData.impact)) && riskData.impact >= 1 && riskData.impact <= 5) ? Number(riskData.impact) : 3,
                currentControls: riskData.currentControls || "Sin controles definidos.",
                ownerId: riskData.ownerId && MOCK_USERS.some(u => u.id === riskData.ownerId) ? riskData.ownerId : currentUser?.id || MOCK_USERS[0].id,
                status: riskData.status && Object.values(RiskStatus).includes(riskData.status as RiskStatus) ? riskData.status as RiskStatus : RiskStatus.Open,
            };

            risksToAdd.push(finalRisk);
            successCount++;
        }

        if (risksToAdd.length > 0) {
            await addRisks(risksToAdd);
        }
        
        setImportResults({ success: successCount, errors: errorMessages, skipped: skippedCount });
        setIsImportModalOpen(true);
    };
    
    const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = event.target?.result;
                const workbook = XLSX.read(data, { type: 'binary' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const json: any[] = XLSX.utils.sheet_to_json(worksheet);
                processImportedData(json);

            } catch (error) {
                setImportResults({ success: 0, errors: ["Error al procesar el archivo. Asegúrate de que es un .xlsx válido."], skipped: 0 });
                setIsImportModalOpen(true);
            }
            if (importInputRef.current) {
                importInputRef.current.value = '';
            }
        };
        reader.readAsBinaryString(file);
    };

    const getScoreColor = (score: number) => {
        if (score > 15) return 'bg-red-200 text-red-800 dark:bg-red-900 dark:text-red-200';
        if (score > 8) return 'bg-amber-200 text-amber-800 dark:bg-amber-900 dark:text-amber-200';
        return 'bg-green-200 text-green-800 dark:bg-green-900 dark:text-green-200';
    };

    const getStatusColor = (status: RiskStatus) => {
        switch (status) {
            case RiskStatus.Open: return 'bg-red-500';
            case RiskStatus.InProgress: return 'bg-amber-500';
            case RiskStatus.Closed: return 'bg-green-500';
            case RiskStatus.Accepted: return 'bg-slate-500';
            default: return 'bg-slate-500';
        }
    };
    
    const getUserName = (ownerId: string) => MOCK_USERS.find(u => u.id === ownerId)?.name || 'Desconocido';

    return (
        <div className="space-y-4">
             <div className="flex flex-wrap justify-between items-center gap-4">
                <h1 className="text-2xl font-bold">Tablero de Riesgos</h1>
                 <div className="flex flex-wrap gap-2">
                    <button onClick={handleImportClick} className="px-3 py-2 text-sm bg-slate-700 text-white rounded-lg hover:bg-slate-800">Importar</button>
                    <input type="file" accept=".xlsx, .xls" ref={importInputRef} onChange={handleImportFile} className="hidden" />
                    <button onClick={exportToXLSX} className="px-3 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700">Exportar</button>
                    <button onClick={handleAddNew} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Añadir Nuevo Riesgo</button>
                </div>
            </div>
            
            <div className="bg-white dark:bg-slate-950 p-4 rounded-xl shadow-md space-y-4">
                 <a href="#" onClick={(e) => { e.preventDefault(); downloadTemplate(); }} className="text-sm text-blue-600 dark:text-blue-400 hover:underline">Descargar plantilla de importación</a>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    <input
                        type="text"
                        placeholder="Buscar por palabra clave..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="lg:col-span-2 w-full p-2 border rounded-md bg-transparent border-slate-300 dark:border-slate-700 focus:ring-blue-500 focus:border-blue-500"
                    />
                    <select name="dimension" value={filters.dimension} onChange={handleFilterChange} className="p-2 border rounded-md bg-transparent border-slate-300 dark:border-slate-700 focus:ring-blue-500 focus:border-blue-500">
                        <option value="All">Todas las Dimensiones</option>
                        {Object.values(RiskDimension).map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                     <select name="owner" value={filters.owner} onChange={handleFilterChange} className="p-2 border rounded-md bg-transparent border-slate-300 dark:border-slate-700 focus:ring-blue-500 focus:border-blue-500">
                        <option value="All">Todos los Propietarios</option>
                        {MOCK_USERS.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                    </select>
                    <select name="status" value={filters.status} onChange={handleFilterChange} className="p-2 border rounded-md bg-transparent border-slate-300 dark:border-slate-700 focus:ring-blue-500 focus:border-blue-500">
                        <option value="All">Todos los Estados</option>
                        {Object.values(RiskStatus).map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
                <div>
                     <label htmlFor="scoreRange" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Puntuación Máxima de Riesgo: {filters.scoreRange[1]}</label>
                     <input
                         type="range"
                         id="scoreRange"
                         name="scoreRange"
                         min="0"
                         max="25"
                         value={filters.scoreRange[1]}
                         onChange={handleScoreChange}
                         className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer dark:bg-slate-700"
                     />
                </div>
            </div>

            <div className="overflow-x-auto bg-white dark:bg-slate-950 p-4 rounded-xl shadow-md">
                <table className="w-full text-sm text-left text-slate-500 dark:text-slate-400">
                    <thead className="text-xs text-slate-700 uppercase bg-slate-50 dark:bg-slate-800 dark:text-slate-300">
                        <tr>
                            <th scope="col" className="px-6 py-3">Nombre del Riesgo</th>
                            <th scope="col" className="px-6 py-3">Puntuación</th>
                            <th scope="col" className="px-6 py-3">Dimensión</th>
                            <th scope="col" className="px-6 py-3">Propietario</th>
                            <th scope="col" className="px-6 py-3">Estado</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredRisks.map(risk => (
                            <tr key={risk.id} onClick={() => handleRowClick(risk)} className="bg-white dark:bg-slate-950 border-b dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 cursor-pointer">
                                <td className="px-6 py-4 font-medium text-slate-900 dark:text-white whitespace-nowrap">{risk.name}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 font-semibold leading-tight rounded-full text-xs ${getScoreColor(risk.score)}`}>
                                        {risk.score}
                                    </span>
                                </td>
                                <td className="px-6 py-4">{risk.dimension}</td>
                                <td className="px-6 py-4">{getUserName(risk.ownerId)}</td>
                                <td className="px-6 py-4">
                                     <span className="flex items-center gap-2">
                                         <span className={`h-2.5 w-2.5 rounded-full ${getStatusColor(risk.status)}`}></span>
                                         {risk.status}
                                     </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 {filteredRisks.length === 0 && <p className="text-center p-8 text-slate-500">No se encontraron riesgos que coincidan con tus criterios.</p>}
            </div>
            
            {isModalOpen && <RiskFormModal risk={selectedRisk} onClose={() => setIsModalOpen(false)} />}

            {isImportModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setIsImportModalOpen(false)}>
                    <div className="bg-white dark:bg-slate-950 rounded-lg shadow-xl w-full max-w-lg m-4" onClick={(e) => e.stopPropagation()}>
                        <div className="p-6">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Resultados de la Importación</h3>
                            <div className="mt-4 space-y-2">
                                <p className="text-sm text-green-600 dark:text-green-400">
                                    {importResults.success} riesgos importados exitosamente.
                                </p>
                                {importResults.skipped > 0 && (
                                     <p className="text-sm text-amber-600 dark:text-amber-400">
                                        {importResults.skipped} riesgos omitidos por ser duplicados.
                                    </p>
                                )}
                                {importResults.errors.length > 0 && (
                                    <div>
                                        <p className="text-sm font-medium text-red-600 dark:text-red-400">
                                            Se encontraron {importResults.errors.length} errores:
                                        </p>
                                        <ul className="list-disc list-inside mt-2 text-sm text-red-500 dark:text-red-400 max-h-40 overflow-y-auto bg-slate-50 dark:bg-slate-800 p-2 rounded-md">
                                            {importResults.errors.map((err, i) => <li key={i}>{err}</li>)}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="px-6 py-3 bg-slate-50 dark:bg-slate-800 text-right rounded-b-lg">
                            <button onClick={() => setIsImportModalOpen(false)} className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700">Cerrar</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RiskBoard;