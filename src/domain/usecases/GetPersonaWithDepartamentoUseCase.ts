import { inject, injectable } from 'inversify';
import 'reflect-metadata';
import { TYPES } from '../../di/types';
import { PersonaWithDepartamentoDto } from '../dtos/PersonaWithDepartamentoDto';
import { DepartamentoRepository } from '../repositories/DepartamentoRepository';
import { PersonaRepository } from '../repositories/PersonaRepository';
import { IGetPersonaWithDepartamentoUseCase } from './interfaces/IGetPersonaWithDepartamentoUseCase';

@injectable()
export class GetPersonaWithDepartamentoUseCase implements IGetPersonaWithDepartamentoUseCase {
  constructor(
    @inject(TYPES.PersonaRepository) private personaRepository: PersonaRepository,
    @inject(TYPES.DepartamentoRepository) private departamentoRepository: DepartamentoRepository
  ) {}

  async execute(id: number): Promise<PersonaWithDepartamentoDto> {
    const persona = await this.personaRepository.getById(id);
    
    // Crear DTO completamente nuevo para evitar readonly
    let departamentoNombre: string | undefined = undefined;
    
    if (persona.departamentoId) {
      try {
        const departamento = await this.departamentoRepository.getById(persona.departamentoId);
        departamentoNombre = String(departamento.nombre);
      } catch {
        // Continuar sin el nombre del departamento
      }
    }
    
    // Retornar objeto nuevo con todas las propiedades definidas
    const result: PersonaWithDepartamentoDto = {
      id: Number(persona.id),
      nombre: String(persona.nombre),
      apellido: String(persona.apellido),
      fechaNacimiento: persona.fechaNacimiento ? String(persona.fechaNacimiento) : undefined,
      direccion: persona.direccion ? String(persona.direccion) : undefined,
      telefono: persona.telefono ? String(persona.telefono) : undefined,
      foto: persona.foto ? String(persona.foto) : undefined,
      departamentoId: persona.departamentoId ? Number(persona.departamentoId) : undefined,
      departamentoNombre: departamentoNombre,
    };
    
    return result;
  }
}
