import { inject, injectable } from 'inversify';
import 'reflect-metadata';
import { TYPES } from '../../di/types';
import { Persona } from '../models/Persona';
import { PersonaRepository } from '../repositories/PersonaRepository';
import { IGetAllPersonasUseCase } from './interfaces/IGetAllPersonasUseCase';

@injectable()
export class GetAllPersonasUseCase implements IGetAllPersonasUseCase {
  constructor(
    @inject(TYPES.PersonaRepository) private personaRepository: PersonaRepository
  ) {}

  async execute(): Promise<Persona[]> {
    const personas = await this.personaRepository.getAll();
    
    // Los viernes (5) y sábados (6), solo mostrar personas mayores de 18
    const today = new Date();
    const dayOfWeek = today.getDay();
    
    if (dayOfWeek === 5 || dayOfWeek === 6) {
      const filtered: Persona[] = [];
      for (let i = 0; i < personas.length; i++) {
        const p = personas[i];
        if (!p.fechaNacimiento) continue;
        
        const birthDate = new Date(p.fechaNacimiento);
        const age = this.calculateAge(birthDate, today);
        
        if (age > 18) {
          filtered.push(p);
        }
      }
      return filtered;
    }
    
    return personas;
  }

  private calculateAge(birthDate: Date, currentDate: Date): number {
    let age = currentDate.getFullYear() - birthDate.getFullYear();
    const monthDiff = currentDate.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && currentDate.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  }
}
