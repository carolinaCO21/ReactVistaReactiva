import { Persona } from '../../models/Persona';
import { Departamento } from '../../models/Departamento';

export interface PersonaConDepartamentoCompleta extends Persona {
  departamentoNombre?: string;
}

export interface IAdivinaDepartamentoUseCase {
  execute(): Promise<{
    personas: PersonaConDepartamentoCompleta[];
    departamentos: Departamento[];
  }>;
}
