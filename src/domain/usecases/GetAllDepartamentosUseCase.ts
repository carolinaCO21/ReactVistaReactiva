import { inject, injectable } from 'inversify';
import 'reflect-metadata';
import { TYPES } from '../../di/types';
import { Departamento } from '../models/Departamento';
import { DepartamentoRepository } from '../repositories/DepartamentoRepository';
import { IGetAllDepartamentosUseCase } from './interfaces/IGetAllDepartamentosUseCase';

@injectable()
export class GetAllDepartamentosUseCase implements IGetAllDepartamentosUseCase {
  constructor(
    @inject(TYPES.DepartamentoRepository) private departamentoRepository: DepartamentoRepository
  ) {}

  async execute(): Promise<Departamento[]> {
    return await this.departamentoRepository.getAll();
  }
}
