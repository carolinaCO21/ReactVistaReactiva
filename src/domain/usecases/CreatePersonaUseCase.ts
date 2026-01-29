import { inject, injectable } from 'inversify';
import 'reflect-metadata';
import { TYPES } from '../../di/types';
import { Persona } from '../models/Persona';
import { PersonaRepository } from '../repositories/PersonaRepository';
import { validarFechaNacimiento } from '../validators/PersonaValidator';
import { ICreatePersonaUseCase } from './interfaces/ICreatePersonaUseCase';

@injectable()
export class CreatePersonaUseCase implements ICreatePersonaUseCase {
  constructor(
    @inject(TYPES.PersonaRepository) private personaRepository: PersonaRepository
  ) {}

  async execute(persona: Omit<Persona, 'id'>): Promise<Persona> {
    // Validar fecha de nacimiento si existe
    if (persona.fechaNacimiento) {
      const fecha = new Date(persona.fechaNacimiento);
      const validacion = validarFechaNacimiento(fecha);
      
      if (!validacion.valid) {
        throw new Error(validacion.error);
      }
    }
    
    const created = await this.personaRepository.create(persona);
    // Clonar para evitar readonly
    return {
      id: Number(created.id),
      nombre: String(created.nombre),
      apellido: String(created.apellido),
      fechaNacimiento: created.fechaNacimiento ? String(created.fechaNacimiento) : undefined,
      direccion: created.direccion ? String(created.direccion) : undefined,
      telefono: created.telefono ? String(created.telefono) : undefined,
      foto: created.foto ? String(created.foto) : undefined,
      departamentoId: created.departamentoId ? Number(created.departamentoId) : undefined,
    };
  }
}
