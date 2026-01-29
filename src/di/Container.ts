import { Container } from 'inversify';
import 'reflect-metadata';
import { TYPES } from './types';

// Repositories
import { DepartamentoRepositoryImpl } from '../data/repositories/DepartamentoRepositoryImpl';
import { PersonaRepositoryImpl } from '../data/repositories/PersonaRepositoryImpl';
import { DepartamentoRepository } from '../domain/repositories/DepartamentoRepository';
import { PersonaRepository } from '../domain/repositories/PersonaRepository';

// UseCase Interfaces

import { ICreateDepartamentoUseCase } from '../domain/usecases/interfaces/ICreateDepartamentoUseCase';
import { ICreatePersonaUseCase } from '../domain/usecases/interfaces/ICreatePersonaUseCase';
import { IDeleteDepartamentoUseCase } from '../domain/usecases/interfaces/IDeleteDepartamentoUseCase';
import { IDeletePersonaUseCase } from '../domain/usecases/interfaces/IDeletePersonaUseCase';
import { IGetAllDepartamentosUseCase } from '../domain/usecases/interfaces/IGetAllDepartamentosUseCase';
import { IGetAllPersonasUseCase } from '../domain/usecases/interfaces/IGetAllPersonasUseCase';
import { IGetDepartamentoByIdUseCase } from '../domain/usecases/interfaces/IGetDepartamentoByIdUseCase';
import { IGetPersonaWithDepartamentoUseCase } from '../domain/usecases/interfaces/IGetPersonaWithDepartamentoUseCase';
import { IUpdateDepartamentoUseCase } from '../domain/usecases/interfaces/IUpdateDepartamentoUseCase';
import { IUpdatePersonaUseCase } from '../domain/usecases/interfaces/IUpdatePersonaUseCase';

// UseCase Implementations

import { CreateDepartamentoUseCase } from '../domain/usecases/CreateDepartamentoUseCase';
import { CreatePersonaUseCase } from '../domain/usecases/CreatePersonaUseCase';
import { DeleteDepartamentoUseCase } from '../domain/usecases/DeleteDepartamentoUseCase';
import { DeletePersonaUseCase } from '../domain/usecases/DeletePersonaUseCase';
import { GetAllDepartamentosUseCase } from '../domain/usecases/GetAllDepartamentosUseCase';
import { GetAllPersonasUseCase } from '../domain/usecases/GetAllPersonasUseCase';
import { GetDepartamentoByIdUseCase } from '../domain/usecases/GetDepartamentoByIdUseCase';
import { GetPersonaWithDepartamentoUseCase } from '../domain/usecases/GetPersonaWithDepartamentoUseCase';
import { UpdateDepartamentoUseCase } from '../domain/usecases/UpdateDepartamentoUseCase';
import { UpdatePersonaUseCase } from '../domain/usecases/UpdatePersonaUseCase';

// ViewModels

import { DepartamentoViewModel } from '../presentation/viewmodels/DepartamentoViewModel';
import { PersonaViewModel } from '../presentation/viewmodels/PersonaViewModel';

/**
 * Container de Inversify para Inyección de Dependencias
 * Configura bindings entre interfaces y sus implementaciones
 */
const container = new Container();

// Bind Repositories (Singleton - una instancia compartida)
container.bind<PersonaRepository>(TYPES.PersonaRepository).to(PersonaRepositoryImpl).inSingletonScope();
container.bind<DepartamentoRepository>(TYPES.DepartamentoRepository).to(DepartamentoRepositoryImpl).inSingletonScope();

// Bind UseCases (Singleton - reutilizables)
container.bind<IGetAllPersonasUseCase>(TYPES.GetAllPersonasUseCase).to(GetAllPersonasUseCase).inSingletonScope();
container.bind<IGetPersonaWithDepartamentoUseCase>(TYPES.GetPersonaWithDepartamentoUseCase).to(GetPersonaWithDepartamentoUseCase).inSingletonScope();
container.bind<ICreatePersonaUseCase>(TYPES.CreatePersonaUseCase).to(CreatePersonaUseCase).inSingletonScope();
container.bind<IUpdatePersonaUseCase>(TYPES.UpdatePersonaUseCase).to(UpdatePersonaUseCase).inSingletonScope();
container.bind<IDeletePersonaUseCase>(TYPES.DeletePersonaUseCase).to(DeletePersonaUseCase).inSingletonScope();

container.bind<IGetAllDepartamentosUseCase>(TYPES.GetAllDepartamentosUseCase).to(GetAllDepartamentosUseCase).inSingletonScope();
container.bind<IGetDepartamentoByIdUseCase>(TYPES.GetDepartamentoByIdUseCase).to(GetDepartamentoByIdUseCase).inSingletonScope();
container.bind<ICreateDepartamentoUseCase>(TYPES.CreateDepartamentoUseCase).to(CreateDepartamentoUseCase).inSingletonScope();
container.bind<IUpdateDepartamentoUseCase>(TYPES.UpdateDepartamentoUseCase).to(UpdateDepartamentoUseCase).inSingletonScope();
container.bind<IDeleteDepartamentoUseCase>(TYPES.DeleteDepartamentoUseCase).to(DeleteDepartamentoUseCase).inSingletonScope();

// Bind ViewModels (Transient - nueva instancia por pantalla)
container.bind<DepartamentoViewModel>(TYPES.DepartamentoViewModel).to(DepartamentoViewModel).inTransientScope();
container.bind<PersonaViewModel>(TYPES.PersonaViewModel).to(PersonaViewModel).inTransientScope();

export { container };

