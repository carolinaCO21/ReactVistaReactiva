import { Departamento } from '../../models/Departamento';

export interface ICreateDepartamentoUseCase {
  execute(departamento: Omit<Departamento, 'id'>): Promise<Departamento>;
}
