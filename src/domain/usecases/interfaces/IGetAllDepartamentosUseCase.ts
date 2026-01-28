import { Departamento } from '../../models/Departamento';

export interface IGetAllDepartamentosUseCase {
  execute(): Promise<Departamento[]>;
}
