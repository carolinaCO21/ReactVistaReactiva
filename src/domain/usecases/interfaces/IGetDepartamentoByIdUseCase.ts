import { Departamento } from '../../models/Departamento';

export interface IGetDepartamentoByIdUseCase {
  execute(id: number): Promise<Departamento>;
}
