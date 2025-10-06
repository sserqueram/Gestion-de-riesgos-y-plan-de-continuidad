
import React, { useState } from 'react';
import { QuestionnaireQuestion, Risk, SuggestedRisk, RiskDimension } from '../../types';
import { QUESTIONNAIRE_QUESTIONS, QUESTIONNAIRE_SUGGESTIONS } from '../../constants';
import RiskFormModal from '../risk/RiskFormModal';
import { generateRisksWithAI } from '../../services/geminiService';
import { SparklesIcon, LightBulbIcon } from '@heroicons/react/24/solid';

// Questionnaire Component
const QuestionnaireWizard: React.FC<{ onComplete: (suggestions: Partial<Risk>[]) => void }> = ({ onComplete }) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [answers, setAnswers] = useState<{[key: number]: boolean}>({});
    const totalQuestions = QUESTIONNAIRE_QUESTIONS.length;

    const handleAnswer = (questionId: number, isVulnerability: boolean) => {
        setAnswers(prev => ({ ...prev, [questionId]: isVulnerability }));
        if (currentStep < totalQuestions - 1) {
            setCurrentStep(currentStep + 1);
        } else {
            // Last question, process results
            const suggestions = Object.entries(answers)
                .filter(([_, isVuln]) => isVuln)
                .map(([questionId, _]) => QUESTIONNAIRE_SUGGESTIONS[parseInt(questionId)])
                .filter(Boolean);
            onComplete(suggestions);
        }
    };
    
    const currentQuestion = QUESTIONNAIRE_QUESTIONS[currentStep];

    return (
        <div className="bg-white dark:bg-slate-950 p-6 rounded-xl shadow-md">
            <h3 className="text-lg font-bold mb-2">Asistente de Cuestionario</h3>
            <p className="text-sm text-slate-500 mb-4">Responde estas preguntas para identificar posibles vulnerabilidades.</p>
            
            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5 mb-4">
                <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${((currentStep + 1) / totalQuestions) * 100}%` }}></div>
            </div>
            
            <div className="mt-6">
                <p className="font-semibold">{currentStep + 1}. {currentQuestion.text}</p>
                <div className="mt-4 space-y-3">
                    {currentQuestion.options.map(option => (
                        <button
                            key={option.text}
                            onClick={() => handleAnswer(currentQuestion.id, option.isVulnerability)}
                            className="w-full text-left p-3 border rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-300 dark:border-slate-700"
                        >
                            {option.text}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

// AI Generator Component
const AIGenerator: React.FC<{ onGenerate: (suggestions: SuggestedRisk[]) => void }> = ({ onGenerate }) => {
    const [prompt, setPrompt] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleGenerate = async () => {
        if (!prompt) return;
        setIsLoading(true);
        const results = await generateRisksWithAI(prompt);
        onGenerate(results);
        setIsLoading(false);
    };

    return (
         <div className="bg-white dark:bg-slate-950 p-6 rounded-xl shadow-md">
            <h3 className="text-lg font-bold mb-2">Generación de Riesgos con IA</h3>
            <p className="text-sm text-slate-500 mb-4">Describe una idea, proyecto o problema y deja que la IA sugiera riesgos potenciales.</p>
            <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ej: 'Estamos planeando lanzar una nueva aplicación móvil para nuestra tienda de comercio electrónico en el cuarto trimestre.'"
                className="w-full p-2 border rounded-md bg-transparent border-slate-300 dark:border-slate-700 h-28 focus:ring-blue-500 focus:border-blue-500"
            />
            <button
                onClick={handleGenerate}
                disabled={isLoading || !prompt}
                className="mt-2 w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400"
            >
                {isLoading ? <><div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div><span>Generando...</span></> : <><SparklesIcon className="h-5 w-5"/><span>Generar Riesgos</span></>}
            </button>
        </div>
    );
};


// Main Page Component
const IdentifyRisk: React.FC = () => {
    const [suggestedRisks, setSuggestedRisks] = useState<Partial<Risk>[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [riskToRegister, setRiskToRegister] = useState<Partial<Risk> | null>(null);

    const handleSuggestions = (suggestions: Partial<Risk>[]) => {
        setSuggestedRisks(suggestions);
    };

    const handleRegisterClick = (risk: Partial<Risk>) => {
        setRiskToRegister(risk);
        setIsModalOpen(true);
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold">Identificar Nuevos Riesgos</h1>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <QuestionnaireWizard onComplete={handleSuggestions} />
                <AIGenerator onGenerate={handleSuggestions} />
            </div>

            {suggestedRisks.length > 0 && (
                <div className="mt-6 bg-white dark:bg-slate-950 p-6 rounded-xl shadow-md">
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><LightBulbIcon className="h-6 w-6 text-amber-400"/>Riesgos Sugeridos</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {suggestedRisks.map((risk, index) => (
                            <div key={index} className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 flex flex-col">
                                <h4 className="font-bold text-slate-900 dark:text-slate-100">{risk.name}</h4>
                                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 flex-grow">
                                    {risk.description || (risk as SuggestedRisk).justification}
                                </p>
                                <div className="text-xs mt-3 flex items-center justify-between">
                                    <span className="px-2 py-1 bg-slate-200 dark:bg-slate-800 rounded">{risk.dimension}</span>
                                    <span>P: {risk.probability} | I: {risk.impact}</span>
                                </div>
                                <button
                                    onClick={() => handleRegisterClick(risk)}
                                    className="mt-4 w-full px-3 py-1.5 text-sm bg-slate-800 text-white rounded-md hover:bg-slate-700 dark:bg-slate-200 dark:text-slate-900 dark:hover:bg-slate-300"
                                >
                                    Registrar este Riesgo
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
             {isModalOpen && <RiskFormModal risk={riskToRegister} onClose={() => setIsModalOpen(false)} />}
        </div>
    );
};

export default IdentifyRisk;
