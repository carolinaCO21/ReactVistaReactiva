import { inject, injectable } from 'inversify';
import 'reflect-metadata';
import { TYPES } from '../../di/types';
import { DepartamentoRepository } from '../repositories/DepartamentoRepository';
import { IDeleteDepartamentoUseCase } from './interfaces/IDeleteDepartamentoUseCase';

@injectable()
export class DeleteDepartamentoUseCase implements IDeleteDepartamentoUseCase {
  constructor(
    @inject(TYPES.DepartamentoRepository) private departamentoRepository: DepartamentoRepository
  ) {}

  async execute(id: number): Promise<void> {

    
    await this.departamentoRepository.delete(id);
  }
}
