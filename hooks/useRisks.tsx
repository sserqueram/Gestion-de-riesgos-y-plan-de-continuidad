
import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { Risk, RiskStatus } from '../types';
import { MOCK_RISKS } from '../constants';

interface RiskContextType {
  risks: Risk[];
  loading: boolean;
  addRisk: (riskData: Omit<Risk, 'id' | 'score' | 'createdAt'>) => Promise<Risk>;
  addRisks: (riskDataArray: Omit<Risk, 'id' | 'score' | 'createdAt'>[]) => Promise<Risk[]>;
  updateRisk: (riskData: Risk) => Promise<Risk>;
  getRiskById: (id: string) => Risk | undefined;
}

const RiskContext = createContext<RiskContextType | undefined>(undefined);

export const RiskProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [risks, setRisks] = useState<Risk[]>(MOCK_RISKS);
  const [loading, setLoading] = useState<boolean>(false);

  const addRisk = useCallback(async (riskData: Omit<Risk, 'id' | 'score' | 'createdAt'>): Promise<Risk> => {
    setLoading(true);
    return new Promise((resolve) => {
      setTimeout(() => {
        const newRisk: Risk = {
          ...riskData,
          id: `risk-${Date.now()}`,
          score: riskData.probability * riskData.impact,
          createdAt: new Date(),
          status: RiskStatus.Open,
        };
        setRisks(prev => [newRisk, ...prev]);
        setLoading(false);
        resolve(newRisk);
      }, 500);
    });
  }, []);

  const addRisks = useCallback(async (riskDataArray: Omit<Risk, 'id' | 'score' | 'createdAt'>[]): Promise<Risk[]> => {
    setLoading(true);
    return new Promise((resolve) => {
        setTimeout(() => {
            const newRisks = riskDataArray.map(riskData => ({
                ...riskData,
                id: `risk-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
                score: riskData.probability * riskData.impact,
                createdAt: new Date(),
                status: RiskStatus.Open,
            }));
            setRisks(prev => [...newRisks, ...prev]);
            setLoading(false);
            resolve(newRisks);
        }, 500);
    });
  }, []);

  const updateRisk = useCallback(async (riskData: Risk): Promise<Risk> => {
    setLoading(true);
    return new Promise((resolve) => {
      setTimeout(() => {
        const updatedRisk = {
            ...riskData,
            score: riskData.probability * riskData.impact,
        };
        setRisks(prev => prev.map(r => r.id === updatedRisk.id ? updatedRisk : r));
        setLoading(false);
        resolve(updatedRisk);
      }, 500);
    });
  }, []);
  
  const getRiskById = useCallback((id: string) => {
    return risks.find(r => r.id === id);
  }, [risks]);


  return (
    <RiskContext.Provider value={{ risks, loading, addRisk, addRisks, updateRisk, getRiskById }}>
      {children}
    </RiskContext.Provider>
  );
};

export const useRisks = (): RiskContextType => {
  const context = useContext(RiskContext);
  if (context === undefined) {
    throw new Error('useRisks must be used within a RiskProvider');
  }
  return context;
};