import { useCallback, useState } from 'react';
import { container } from '../../di/Container';
import { PersonaWithDepartamentoDto } from '../../domain/dtos/PersonaWithDepartamentoDto';
import { Persona } from '../../domain/models/Persona';

/**
 * Hook personalizado para gestión de Personas
 * Maneja estado de UI y coordina llamadas a Use Cases
 */
export const usePersonaViewModel = () => {
  const [personas, setPersonas] = useState<PersonaWithDepartamentoDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPersonas = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await container.getAllPersonasUseCase.execute();
      console.log('ViewModel received personas:', data.length);
      
      // Mapear a DTO con nombre de departamento
      const personasWithDepartamento: PersonaWithDepartamentoDto[] = [];
      
      for (let i = 0; i < data.length; i++) {
        const p = data[i];
        let deptNombre: string | undefined = undefined;
        
        if (p.departamentoId) {
          try {
            const dept = await container.getDepartamentoByIdUseCase.execute(p.departamentoId);
            deptNombre = dept.nombre;
          } catch {
            // Sin nombre de departamento
          }
        }
        
        personasWithDepartamento.push({
          id: p.id,
          nombre: p.nombre,
          apellido: p.apellido,
          fechaNacimiento: p.fechaNacimiento,
          direccion: p.direccion,
          telefono: p.telefono,
          foto: p.foto,
          departamentoId: p.departamentoId,
          departamentoNombre: deptNombre,
        });
      }
      
      console.log('Setting personas state:', personasWithDepartamento.length);
      setPersonas(personasWithDepartamento);
    } catch (err) {
      console.log('Error loading personas:', err);
      setError('Error al cargar personas');
      setPersonas([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const getPersonaById = useCallback(async (id: number): Promise<PersonaWithDepartamentoDto> => {
    try {
      return await container.getPersonaWithDepartamentoUseCase.execute(id);
    } catch {
      throw new Error('Error al obtener persona');
    }
  }, []);

  const createPersona = useCallback(async (persona: Omit<Persona, 'id'>) => {
    setLoading(true);
    setError(null);
    try {
      const created = await container.createPersonaUseCase.execute(persona);
      
      // Obtener la persona completa con todos sus datos
      const fullPersona = await container.getPersonaWithDepartamentoUseCase.execute(created.id);
      
      // Crear nuevo objeto para evitar readonly
      const newPersona: PersonaWithDepartamentoDto = {
        id: fullPersona.id,
        nombre: fullPersona.nombre,
        apellido: fullPersona.apellido,
        fechaNacimiento: fullPersona.fechaNacimiento,
        direccion: fullPersona.direccion,
        telefono: fullPersona.telefono,
        foto: fullPersona.foto,
        departamentoId: fullPersona.departamentoId,
        departamentoNombre: fullPersona.departamentoNombre,
      };
      
      setPersonas(prev => {
        const next: PersonaWithDepartamentoDto[] = [];
        for (const p of prev) {
          next.push(p);
        }
        next.push(newPersona);
        return next;
      });
      return newPersona;
    } catch {
      setError('Error al crear persona');
      throw new Error('Error al crear persona');
    } finally {
      setLoading(false);
    }
  }, []);

  const updatePersona = useCallback(async (id: number, persona: Partial<Persona>) => {
    setLoading(true);
    setError(null);
    try {
      await container.updatePersonaUseCase.execute(id, persona);
      // Obtener la persona actualizada completa con todos sus datos
      const fullPersona = await container.getPersonaWithDepartamentoUseCase.execute(id);
      setPersonas(prev => {
        const next: PersonaWithDepartamentoDto[] = [];
        for (const p of prev) {
          if (p.id === id) {
            next.push({
              id: fullPersona.id,
              nombre: fullPersona.nombre,
              apellido: fullPersona.apellido,
              fechaNacimiento: fullPersona.fechaNacimiento,
              direccion: fullPersona.direccion,
              telefono: fullPersona.telefono,
              foto: fullPersona.foto,
              departamentoId: fullPersona.departamentoId,
              departamentoNombre: fullPersona.departamentoNombre,
            });
          } else {
            next.push(p);
          }
        }
        return next;
      });
      return fullPersona;
    } catch {
      setError('Error al actualizar persona');
      throw new Error('Error al actualizar persona');
    } finally {
      setLoading(false);
    }
  }, []);

  const deletePersona = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      await container.deletePersonaUseCase.execute(id);
      setPersonas(prev => {
        const next: PersonaWithDepartamentoDto[] = [];
        for (const p of prev) {
          if (p.id !== id) {
            next.push(p);
          }
        }
        return next;
      });
    } catch {
      setError('Error al eliminar persona');
      throw new Error('Error al eliminar persona');
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    personas,
    loading,
    error,
    loadPersonas,
    getPersonaById,
    createPersona,
    updatePersona,
    deletePersona,
  };
};
