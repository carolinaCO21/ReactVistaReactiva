import { Persona } from '../../models/Persona';

export interface IGetAllPersonasUseCase {
  execute(): Promise<Persona[]>;
}
