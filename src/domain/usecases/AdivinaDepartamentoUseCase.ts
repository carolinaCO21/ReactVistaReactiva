import { Departamento } from '../models/Departamento';
import { Persona } from '../models/Persona';
import { DepartamentoRepository } from '../repositories/DepartamentoRepository';
import { PersonaRepository } from '../repositories/PersonaRepository';
import { IAdivinaDepartamentoUseCase, PersonaConDepartamentoCompleta } from './interfaces/IAdivinaDepartamentoUseCase';

export class AdivinaDepartamentoUseCase implements IAdivinaDepartamentoUseCase {
  constructor(
    private personaRepository: PersonaRepository,
    private departamentoRepository: DepartamentoRepository
  ) {}

  async execute(): Promise<{
    personas: PersonaConDepartamentoCompleta[];
    departamentos: Departamento[];
  }> {
    // Obtener todas las personas y departamentos
    const [personasSummary, departamentos] = await Promise.all([
      this.personaRepository.getAll(),
      this.departamentoRepository.getAll()
    ]);

    // Crear array de promesas manualmente
    const personaPromises: Promise<Persona>[] = [];
    for (const p of personasSummary) {
      personaPromises.push(this.personaRepository.getById(p.id));
    }
    
    const personasCompletas = await Promise.all(personaPromises);

    // Filtrar solo personas que tienen departamento asignado
    const personasConDepartamento: Persona[] = [];
    for (const p of personasCompletas) {
      const tieneDepartamento = p.departamentoId != null && p.departamentoId !== 0;
      if (tieneDepartamento) {
        personasConDepartamento.push(p);
      }
    }

    // Enriquecer con nombre del departamento para junior
    const personas: PersonaConDepartamentoCompleta[] = [];
    for (const persona of personasConDepartamento) {
      const departamento = (() => {
        for (const d of departamentos) {
          if (d.id === persona.departamentoId) {
            return d;
          }
        }
        return null;
      })();
      
      const enrichedPersona: PersonaConDepartamentoCompleta = {
        id: persona.id,
        nombre: persona.nombre,
        apellido: persona.apellido,
        fechaNacimiento: persona.fechaNacimiento,
        direccion: persona.direccion,
        telefono: persona.telefono,
        foto: persona.foto,
        departamentoId: persona.departamentoId,
        departamentoNombre: departamento?.nombre || 'Sin departamento'
      };
      
      personas.push(enrichedPersona);
    }

    // Clonar departamentos para evitar readonly
    const safeDepartamentos: Departamento[] = [];
    for (let i = 0; i < departamentos.length; i++) {
      const d = departamentos[i];
      safeDepartamentos.push({
        id: d.id,
        nombre: d.nombre,
      });
    }

    return {
      personas: personas,
      departamentos: safeDepartamentos
    };
  }
}
