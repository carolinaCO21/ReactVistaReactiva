import { inject, injectable } from 'inversify';
import 'reflect-metadata';
import { TYPES } from '../../di/types';
import { Departamento } from '../models/Departamento';
import { DepartamentoRepository } from '../repositories/DepartamentoRepository';
import { ICreateDepartamentoUseCase } from './interfaces/ICreateDepartamentoUseCase';

@injectable()
export class CreateDepartamentoUseCase implements ICreateDepartamentoUseCase {
  constructor(
    @inject(TYPES.DepartamentoRepository) private departamentoRepository: DepartamentoRepository
  ) {}

  async execute(departamento: Omit<Departamento, 'id'>): Promise<Departamento> {
    const created = await this.departamentoRepository.create(departamento);
    // Clonar para evitar readonly
    return {
      id: Number(created.id),
      nombre: String(created.nombre),
    };
  }
}
