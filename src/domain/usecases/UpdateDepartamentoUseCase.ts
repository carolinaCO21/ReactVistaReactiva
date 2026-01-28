import { Departamento } from '../models/Departamento';
import { DepartamentoRepository } from '../repositories/DepartamentoRepository';
import { IUpdateDepartamentoUseCase } from './interfaces/IUpdateDepartamentoUseCase';

export class UpdateDepartamentoUseCase implements IUpdateDepartamentoUseCase {
  constructor(private departamentoRepository: DepartamentoRepository) {}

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
