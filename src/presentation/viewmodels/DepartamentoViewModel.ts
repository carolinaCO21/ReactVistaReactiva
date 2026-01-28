import { useCallback, useState } from 'react';
import { container } from '../../di/Container';
import { Departamento } from '../../domain/models/Departamento';

/**
 * Hook personalizado para gestión de Departamentos
 * Maneja estado de UI y coordina llamadas a Use Cases
 */
export const useDepartamentoViewModel = () => {
  const [departamentos, setDepartamentos] = useState<Departamento[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDepartamentos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await container.getAllDepartamentosUseCase.execute();
      console.log('ViewModel received departamentos:', data.length);
      setDepartamentos(data);
    } catch (err) {
      console.log('Error loading departamentos:', err);
      setError('Error al cargar departamentos');
      setDepartamentos([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const getDepartamentoById = useCallback(async (id: number): Promise<Departamento> => {
    const dept = await container.getDepartamentoByIdUseCase.execute(id);
    return {
      id: dept.id,
      nombre: dept.nombre,
    };
  }, []);

  const createDepartamento = useCallback(async (departamento: Omit<Departamento, 'id'>) => {
    setLoading(true);
    setError(null);
    try {
      const created = await container.createDepartamentoUseCase.execute(departamento);
      // Obtener el departamento completo con todos sus datos
      const fullDepartamento = await container.getDepartamentoByIdUseCase.execute(created.id);
      const newDept: Departamento = {
        id: fullDepartamento.id,
        nombre: fullDepartamento.nombre,
      };
      setDepartamentos(prev => {
        const next: Departamento[] = [];
        for (let i = 0; i < prev.length; i++) {
          const d = prev[i];
          next.push({ id: d.id, nombre: d.nombre });
        }
        next.push(newDept);
        return next;
      });
      return newDept;
    } catch {
      setError('Error al crear departamento');
      return Promise.reject(new Error('Error al crear departamento'));
    } finally {
      setLoading(false);
    }
  }, []);

  const updateDepartamento = useCallback(async (id: number, departamento: Partial<Departamento>) => {
    setLoading(true);
    setError(null);
    try {
      await container.updateDepartamentoUseCase.execute(id, departamento);
      // Obtener el departamento actualizado completo con todos sus datos
      const fullDepartamento = await container.getDepartamentoByIdUseCase.execute(id);
      const updated: Departamento = {
        id: fullDepartamento.id,
        nombre: fullDepartamento.nombre,
      };
      setDepartamentos(prev => {
        const next: Departamento[] = [];
        for (let i = 0; i < prev.length; i++) {
          const d = prev[i];
          if (d.id === id) {
            next.push(updated);
          } else {
            next.push({ id: d.id, nombre: d.nombre });
          }
        }
        return next;
      });
      return updated;
    } catch {
      setError('Error al actualizar departamento');
      return Promise.reject(new Error('Error al actualizar departamento'));
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteDepartamento = useCallback(async (id: number) => {
    setLoading(true);
    setError(null);
    try {
      await container.deleteDepartamentoUseCase.execute(id);
      setDepartamentos(prev => {
        const next: Departamento[] = [];
        for (let i = 0; i < prev.length; i++) {
          const d = prev[i];
          if (d.id !== id) {
            next.push({ id: d.id, nombre: d.nombre });
          }
        }
        return next;
      });
    } catch {
      setError('Error al eliminar departamento');
      return Promise.reject(new Error('Error al eliminar departamento'));
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    departamentos,
    loading,
    error,
    loadDepartamentos,
    getDepartamentoById,
    createDepartamento,
    updateDepartamento,
    deleteDepartamento,
  };
};
