import { inject, injectable } from 'inversify';
import 'reflect-metadata';
import { TYPES } from '../../di/types';
import { Departamento } from '../models/Departamento';
import { DepartamentoRepository } from '../repositories/DepartamentoRepository';
import { IUpdateDepartamentoUseCase } from './interfaces/IUpdateDepartamentoUseCase';

@injectable()
export class UpdateDepartamentoUseCase implements IUpdateDepartamentoUseCase {
  constructor(
    @inject(TYPES.DepartamentoRepository) private departamentoRepository: DepartamentoRepository
  ) {}

  async execute(id: number, departamento: Partial<Departamento>): Promise<Departamento> {
    // Aquí se podría agregar validaciones de negocio
    const updated = await this.departamentoRepository.update(id, departamento);
    // Clonar para evitar readonly
    return {
      id: Number(updated.id),
      nombre: String(updated.nombre),
    };
  }
}
