import React, { createContext, useContext, useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useListCities } from '@workspace/api-client-react';

interface CityContextType {
  cityId: string | null;
  setCityId: (id: string) => void;
  cityName: string;
}

const CityContext = createContext<CityContextType | undefined>(undefined);

export function CityProvider({ children }: { children: React.ReactNode }) {
  const [searchParams] = useLocation();
  const { data: cities } = useListCities();
  
  // Default to first city if available, otherwise 'chennai' (or similar)
  const [cityId, setCityId] = useState<string | null>(null);

  useEffect(() => {
    if (cities && cities.length > 0 && !cityId) {
      setCityId(cities[0].id);
    }
  }, [cities, cityId]);

  const cityName = cities?.find(c => c.id === cityId)?.name || "Loading...";

  return (
    <CityContext.Provider value={{ cityId, setCityId, cityName }}>
      {children}
    </CityContext.Provider>
  );
}

export function useCity() {
  const context = useContext(CityContext);
  if (context === undefined) {
    throw new Error('useCity must be used within a CityProvider');
  }
  return context;
}
