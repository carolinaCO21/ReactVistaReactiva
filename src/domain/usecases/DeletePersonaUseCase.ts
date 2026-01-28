import { PersonaRepository } from '../repositories/PersonaRepository';
import { IDeletePersonaUseCase } from './interfaces/IDeletePersonaUseCase';

export class DeletePersonaUseCase implements IDeletePersonaUseCase {
  constructor(private personaRepository: PersonaRepository) {}

  async execute(id: number): Promise<void> {
    // Los domingos (0) no está permitido eliminar personas
    const today = new Date();
    const dayOfWeek = today.getDay();
    
    if (dayOfWeek === 0) {
      throw new Error('No está permitido eliminar personas los domingos');
    }
    
    await this.personaRepository.delete(id);
  }
}
