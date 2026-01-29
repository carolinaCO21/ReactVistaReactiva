import { injectable } from 'inversify';
import 'reflect-metadata';
import { Departamento } from '../../domain/models/Departamento';
import { DepartamentoRepository } from '../../domain/repositories/DepartamentoRepository';
import { apiDataSource } from '../datasources/ApiDataSource';

@injectable()
export class DepartamentoRepositoryImpl implements DepartamentoRepository {
  async getAll(): Promise<Departamento[]> {
    return await apiDataSource.getAllDepartamentos();
  }

  async getById(id: number): Promise<Departamento> {
    return await apiDataSource.getDepartamentoById(id);
  }

  async create(departamento: Omit<Departamento, 'id'>): Promise<Departamento> {
    return await apiDataSource.createDepartamento(departamento);
  }

  async update(id: number, departamento: Partial<Departamento>): Promise<Departamento> {
    return await apiDataSource.updateDepartamento(id, departamento);
  }

  async delete(id: number): Promise<void> {
    await apiDataSource.deleteDepartamento(id);
  }
}
