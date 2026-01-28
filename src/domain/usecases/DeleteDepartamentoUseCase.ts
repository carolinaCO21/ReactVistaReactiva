import { DepartamentoRepository } from '../repositories/DepartamentoRepository';
import { IDeleteDepartamentoUseCase } from './interfaces/IDeleteDepartamentoUseCase';

export class DeleteDepartamentoUseCase implements IDeleteDepartamentoUseCase {
  constructor(private departamentoRepository: DepartamentoRepository) {}

  async execute(id: number): Promise<void> {

    
    await this.departamentoRepository.delete(id);
  }
}
