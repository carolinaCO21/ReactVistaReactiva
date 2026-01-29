import { inject, injectable } from 'inversify';
import 'reflect-metadata';
import { TYPES } from '../../di/types';
import { Persona } from '../models/Persona';
import { PersonaRepository } from '../repositories/PersonaRepository';
import { validarFechaNacimiento } from '../validators/PersonaValidator';
import { IUpdatePersonaUseCase } from './interfaces/IUpdatePersonaUseCase';

@injectable()
export class UpdatePersonaUseCase implements IUpdatePersonaUseCase {
  constructor(
    @inject(TYPES.PersonaRepository) private personaRepository: PersonaRepository
  ) {}

  async execute(id: number, persona: Partial<Persona>): Promise<Persona> {
    // Validar fecha de nacimiento si existe
    if (persona.fechaNacimiento) {
      const fecha = new Date(persona.fechaNacimiento);
      const validacion = validarFechaNacimiento(fecha);
      
      if (!validacion.valid) {
        throw new Error(validacion.error);
      }
    }
    
    const updated = await this.personaRepository.update(id, persona);
    // Clonar para evitar readonly
    return {
      id: Number(updated.id),
      nombre: String(updated.nombre),
      apellido: String(updated.apellido),
      fechaNacimiento: updated.fechaNacimiento ? String(updated.fechaNacimiento) : undefined,
      direccion: updated.direccion ? String(updated.direccion) : undefined,
      telefono: updated.telefono ? String(updated.telefono) : undefined,
      foto: updated.foto ? String(updated.foto) : undefined,
      departamentoId: updated.departamentoId ? Number(updated.departamentoId) : undefined,
    };
  }
}
