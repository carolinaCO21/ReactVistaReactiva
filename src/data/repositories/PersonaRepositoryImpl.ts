import { injectable } from 'inversify';
import 'reflect-metadata';
import { Persona } from '../../domain/models/Persona';
import { PersonaRepository } from '../../domain/repositories/PersonaRepository';
import { apiDataSource } from '../datasources/ApiDataSource';

@injectable()
export class PersonaRepositoryImpl implements PersonaRepository {
  async getAll(): Promise<Persona[]> {
    return await apiDataSource.getAllPersonas();
  }

  async getById(id: number): Promise<Persona> {
    return await apiDataSource.getPersonaById(id);
  }

  async create(persona: Omit<Persona, 'id'>): Promise<Persona> {
    return await apiDataSource.createPersona(persona);
  }

  async update(id: number, persona: Partial<Persona>): Promise<Persona> {
    return await apiDataSource.updatePersona(id, persona);
  }

  async delete(id: number): Promise<void> {
    await apiDataSource.deletePersona(id);
  }
}
