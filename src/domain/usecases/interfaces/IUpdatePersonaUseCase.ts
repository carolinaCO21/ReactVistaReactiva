import { Persona } from '../../models/Persona';

export interface IUpdatePersonaUseCase {
  execute(id: number, persona: Partial<Persona>): Promise<Persona>;
}
