import { Departamento } from '../models/Departamento';
import { DepartamentoRepository } from '../repositories/DepartamentoRepository';
import { IGetAllDepartamentosUseCase } from './interfaces/IGetAllDepartamentosUseCase';

export class GetAllDepartamentosUseCase implements IGetAllDepartamentosUseCase {
  constructor(private departamentoRepository: DepartamentoRepository) {}

  async execute(): Promise<Departamento[]> {
    return await this.departamentoRepository.getAll();
  }
}
