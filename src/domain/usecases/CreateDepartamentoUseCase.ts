import { Departamento } from '../models/Departamento';
import { DepartamentoRepository } from '../repositories/DepartamentoRepository';
import { ICreateDepartamentoUseCase } from './interfaces/ICreateDepartamentoUseCase';

export class CreateDepartamentoUseCase implements ICreateDepartamentoUseCase {
  constructor(private departamentoRepository: DepartamentoRepository) {}

  async execute(departamento: Omit<Departamento, 'id'>): Promise<Departamento> {
    const created = await this.departamentoRepository.create(departamento);
    // Clonar para evitar readonly
    return {
      id: Number(created.id),
      nombre: String(created.nombre),
    };
  }
}
