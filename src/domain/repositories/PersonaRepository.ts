import { Persona } from '../models/Persona';

export interface PersonaRepository {
  getAll(): Promise<Persona[]>;
  getById(id: number): Promise<Persona>;
  create(persona: Omit<Persona, 'id'>): Promise<Persona>;
  update(id: number, persona: Partial<Persona>): Promise<Persona>;
  delete(id: number): Promise<void>;
}
