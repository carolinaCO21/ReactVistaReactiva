import { Departamento } from '../models/Departamento';

export interface DepartamentoRepository {
  getAll(): Promise<Departamento[]>;
  getById(id: number): Promise<Departamento>;
  create(departamento: Omit<Departamento, 'id'>): Promise<Departamento>;
  update(id: number, departamento: Partial<Departamento>): Promise<Departamento>;
  delete(id: number): Promise<void>;
}
