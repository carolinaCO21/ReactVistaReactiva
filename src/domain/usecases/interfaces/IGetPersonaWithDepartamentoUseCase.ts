import { PersonaWithDepartamentoDto } from '../../dtos/PersonaWithDepartamentoDto';

export interface IGetPersonaWithDepartamentoUseCase {
  execute(id: number): Promise<PersonaWithDepartamentoDto>;
}
