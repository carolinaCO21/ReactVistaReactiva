import { useRef } from 'react';

import { DepartamentoViewModel } from '../presentation/viewmodels/DepartamentoViewModel';
import { PersonaViewModel } from '../presentation/viewmodels/PersonaViewModel';
import { container } from './Container';
import { TYPES } from './types';

/**
 * Hook para obtener ViewModels del container de Inversify
 * Mantiene la misma instancia durante todo el ciclo de vida del componente
 */
export function useViewModel<T>(type: symbol): T {
  const viewModelRef = useRef<T | null>(null);
  
  if (!viewModelRef.current) {
    viewModelRef.current = container.get<T>(type);
  }
  
  return viewModelRef.current;
}

// Hooks tipados para cada ViewModel
export function useDepartamentoViewModel(): DepartamentoViewModel {
  return useViewModel<DepartamentoViewModel>(TYPES.DepartamentoViewModel);
}

export function usePersonaViewModel(): PersonaViewModel {
  return useViewModel<PersonaViewModel>(TYPES.PersonaViewModel);
}


