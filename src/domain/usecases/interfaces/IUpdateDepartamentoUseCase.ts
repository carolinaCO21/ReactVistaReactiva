import { Departamento } from '../../models/Departamento';

export interface IUpdateDepartamentoUseCase {
  execute(id: number, departamento: Partial<Departamento>): Promise<Departamento>;
}
