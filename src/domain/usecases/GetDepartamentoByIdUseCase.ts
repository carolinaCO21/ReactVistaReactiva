import { inject, injectable } from 'inversify';
import 'reflect-metadata';
import { TYPES } from '../../di/types';
import { Departamento } from '../models/Departamento';
import { DepartamentoRepository } from '../repositories/DepartamentoRepository';
import { IGetDepartamentoByIdUseCase } from './interfaces/IGetDepartamentoByIdUseCase';

@injectable()
export class GetDepartamentoByIdUseCase implements IGetDepartamentoByIdUseCase {
  constructor(
    @inject(TYPES.DepartamentoRepository) private departamentoRepository: DepartamentoRepository
  ) {}

  async execute(id: number): Promise<Departamento> {
    const dept = await this.departamentoRepository.getById(id);
    // Clonar para evitar readonly
    return {
      id: Number(dept.id),
      nombre: String(dept.nombre),
    };
  }
}
