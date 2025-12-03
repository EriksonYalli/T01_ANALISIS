import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface SurveyData {
  'Marca temporal': string;
  '1. ¿A qué institución educativa perteneces?': string;
  '2. ¿En qué grado cursa actualmente sus estudios?': string;
  '3. ¿Cuál es tu género?': string;
  '4. ¿Cuál es tu edad actual?': number;
  '5. ¿Cuál es tu distrito donde vives?': string;
  '6. ¿Qué nivel de estudios te interesa cursar?': string;
  '7. ¿En qué tipo de institución te gustaría estudiar?': string;
  '8. ¿En qué carrera universitaria te gustaría estudiar? (Solo se elige uno)': string;
  '8. ¿En qué carrera de instituto te gustaría estudiar? (Solo se elige uno)': string;
  '9. ¿Cuál es el factor más importante para tu decisión final? (Selecciona solo uno)': string;
  '10. ¿Cuánto estarían tus padres dispuestos a gastar por mensualidad?': string;
  '11. ¿Cuál de estos servicios extras es el más importante para ti en una universidad o instituto? ': string;
  '12. ¿Qué red social utilizas con más frecuencia? (Selecciona solo uno)': string;
}

interface DataContextType {
  data: SurveyData[];
  setData: (data: SurveyData[]) => void;
  isDataLoaded: boolean;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [data, setData] = useState<SurveyData[]>([]);
  const isDataLoaded = data.length > 0;

  return (
    <DataContext.Provider value={{ data, setData, isDataLoaded }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
