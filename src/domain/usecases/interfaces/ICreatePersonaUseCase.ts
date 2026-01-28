import { Persona } from '../../models/Persona';

export interface ICreatePersonaUseCase {
  execute(persona: Omit<Persona, 'id'>): Promise<Persona>;
}
