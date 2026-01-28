export const TYPES = {
  // Repositories
  PersonaRepository: Symbol.for('PersonaRepository'),
  DepartamentoRepository: Symbol.for('DepartamentoRepository'),

  // UseCases
  GetAllPersonasUseCase: Symbol.for('GetAllPersonasUseCase'),
  GetPersonaWithDepartamentoUseCase: Symbol.for('GetPersonaWithDepartamentoUseCase'),
  CreatePersonaUseCase: Symbol.for('CreatePersonaUseCase'),
  UpdatePersonaUseCase: Symbol.for('UpdatePersonaUseCase'),
  DeletePersonaUseCase: Symbol.for('DeletePersonaUseCase'),
  GetAllDepartamentosUseCase: Symbol.for('GetAllDepartamentosUseCase'),
  GetDepartamentoByIdUseCase: Symbol.for('GetDepartamentoByIdUseCase'),
  CreateDepartamentoUseCase: Symbol.for('CreateDepartamentoUseCase'),
  UpdateDepartamentoUseCase: Symbol.for('UpdateDepartamentoUseCase'),
  DeleteDepartamentoUseCase: Symbol.for('DeleteDepartamentoUseCase'),
  AdivinaDepartamentoUseCase: Symbol.for('AdivinaDepartamentoUseCase'),
};
