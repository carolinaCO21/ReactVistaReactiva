import { PersonaRepository } from '../domain/repositories/PersonaRepository';
import { DepartamentoRepository } from '../domain/repositories/DepartamentoRepository';
import { PersonaRepositoryImpl } from '../data/repositories/PersonaRepositoryImpl';
import { DepartamentoRepositoryImpl } from '../data/repositories/DepartamentoRepositoryImpl';

// UseCase Interfaces
import { IGetAllPersonasUseCase } from '../domain/usecases/interfaces/IGetAllPersonasUseCase';
import { IGetPersonaWithDepartamentoUseCase } from '../domain/usecases/interfaces/IGetPersonaWithDepartamentoUseCase';
import { ICreatePersonaUseCase } from '../domain/usecases/interfaces/ICreatePersonaUseCase';
import { IUpdatePersonaUseCase } from '../domain/usecases/interfaces/IUpdatePersonaUseCase';
import { IDeletePersonaUseCase } from '../domain/usecases/interfaces/IDeletePersonaUseCase';
import { IGetAllDepartamentosUseCase } from '../domain/usecases/interfaces/IGetAllDepartamentosUseCase';
import { IGetDepartamentoByIdUseCase } from '../domain/usecases/interfaces/IGetDepartamentoByIdUseCase';
import { ICreateDepartamentoUseCase } from '../domain/usecases/interfaces/ICreateDepartamentoUseCase';
import { IUpdateDepartamentoUseCase } from '../domain/usecases/interfaces/IUpdateDepartamentoUseCase';
import { IDeleteDepartamentoUseCase } from '../domain/usecases/interfaces/IDeleteDepartamentoUseCase';
import { IAdivinaDepartamentoUseCase } from '../domain/usecases/interfaces/IAdivinaDepartamentoUseCase';

// UseCase Implementations
import { GetAllPersonasUseCase } from '../domain/usecases/GetAllPersonasUseCase';
import { GetPersonaWithDepartamentoUseCase } from '../domain/usecases/GetPersonaWithDepartamentoUseCase';
import { CreatePersonaUseCase } from '../domain/usecases/CreatePersonaUseCase';
import { UpdatePersonaUseCase } from '../domain/usecases/UpdatePersonaUseCase';
import { DeletePersonaUseCase } from '../domain/usecases/DeletePersonaUseCase';
import { GetAllDepartamentosUseCase } from '../domain/usecases/GetAllDepartamentosUseCase';
import { GetDepartamentoByIdUseCase } from '../domain/usecases/GetDepartamentoByIdUseCase';
import { CreateDepartamentoUseCase } from '../domain/usecases/CreateDepartamentoUseCase';
import { UpdateDepartamentoUseCase } from '../domain/usecases/UpdateDepartamentoUseCase';
import { DeleteDepartamentoUseCase } from '../domain/usecases/DeleteDepartamentoUseCase';
import { AdivinaDepartamentoUseCase } from '../domain/usecases/AdivinaDepartamentoUseCase';

/**
 * Container de Inyección de Dependencias
 * Expone interfaces para cumplir con el Principio de Inversión de Dependencias (DIP)
 */
class DependencyContainer {
  // Repositories (privados - implementaciones concretas)
  private personaRepository: PersonaRepository;
  private departamentoRepository: DepartamentoRepository;

  // UseCases (públicos - interfaces para desacoplamiento)
  public getAllPersonasUseCase: IGetAllPersonasUseCase;
  public getPersonaWithDepartamentoUseCase: IGetPersonaWithDepartamentoUseCase;
  public createPersonaUseCase: ICreatePersonaUseCase;
  public updatePersonaUseCase: IUpdatePersonaUseCase;
  public deletePersonaUseCase: IDeletePersonaUseCase;
  
  public getAllDepartamentosUseCase: IGetAllDepartamentosUseCase;
  public getDepartamentoByIdUseCase: IGetDepartamentoByIdUseCase;
  public createDepartamentoUseCase: ICreateDepartamentoUseCase;
  public updateDepartamentoUseCase: IUpdateDepartamentoUseCase;
  public deleteDepartamentoUseCase: IDeleteDepartamentoUseCase;
  
  public adivinaDepartamentoUseCase: IAdivinaDepartamentoUseCase;

  constructor() {
    // 1. Inicializar Repositorios (implementaciones concretas)
    this.personaRepository = new PersonaRepositoryImpl();
    this.departamentoRepository = new DepartamentoRepositoryImpl();

    // 2. Inicializar UseCases (asignados a interfaces)
    this.getAllPersonasUseCase = new GetAllPersonasUseCase(this.personaRepository);
    this.getPersonaWithDepartamentoUseCase = new GetPersonaWithDepartamentoUseCase(
      this.personaRepository,
      this.departamentoRepository
    );
    this.createPersonaUseCase = new CreatePersonaUseCase(this.personaRepository);
    this.updatePersonaUseCase = new UpdatePersonaUseCase(this.personaRepository);
    this.deletePersonaUseCase = new DeletePersonaUseCase(this.personaRepository);
    
    this.getAllDepartamentosUseCase = new GetAllDepartamentosUseCase(this.departamentoRepository);
    this.getDepartamentoByIdUseCase = new GetDepartamentoByIdUseCase(this.departamentoRepository);
    this.createDepartamentoUseCase = new CreateDepartamentoUseCase(this.departamentoRepository);
    this.updateDepartamentoUseCase = new UpdateDepartamentoUseCase(this.departamentoRepository);
    this.deleteDepartamentoUseCase = new DeleteDepartamentoUseCase(this.departamentoRepository);
    
    this.adivinaDepartamentoUseCase = new AdivinaDepartamentoUseCase(
      this.personaRepository,
      this.departamentoRepository
    );
  }

}

// Exportar instancia singleton del container
export const container = new DependencyContainer();
