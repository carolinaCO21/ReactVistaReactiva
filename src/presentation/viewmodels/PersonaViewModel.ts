import { inject, injectable } from 'inversify';
import { makeAutoObservable, runInAction } from 'mobx';
import 'reflect-metadata';
import { TYPES } from '../../di/types';
import { PersonaWithDepartamentoDto } from '../../domain/dtos/PersonaWithDepartamentoDto';
import { Persona } from '../../domain/models/Persona';
import { ICreatePersonaUseCase } from '../../domain/usecases/interfaces/ICreatePersonaUseCase';
import { IDeletePersonaUseCase } from '../../domain/usecases/interfaces/IDeletePersonaUseCase';
import { IGetAllPersonasUseCase } from '../../domain/usecases/interfaces/IGetAllPersonasUseCase';
import { IGetDepartamentoByIdUseCase } from '../../domain/usecases/interfaces/IGetDepartamentoByIdUseCase';
import { IGetPersonaWithDepartamentoUseCase } from '../../domain/usecases/interfaces/IGetPersonaWithDepartamentoUseCase';
import { IUpdatePersonaUseCase } from '../../domain/usecases/interfaces/IUpdatePersonaUseCase';

/**
 * ViewModel para gestión de Personas
 * Clase MobX reactiva con estado observable
 */
@injectable()
export class PersonaViewModel {
  personas: PersonaWithDepartamentoDto[] = [];
  loading = false;
  error: string | null = null;

  constructor(
    @inject(TYPES.GetAllPersonasUseCase) private getAllPersonasUseCase: IGetAllPersonasUseCase,
    @inject(TYPES.GetPersonaWithDepartamentoUseCase) private getPersonaWithDepartamentoUseCase: IGetPersonaWithDepartamentoUseCase,
    @inject(TYPES.CreatePersonaUseCase) private createPersonaUseCase: ICreatePersonaUseCase,
    @inject(TYPES.UpdatePersonaUseCase) private updatePersonaUseCase: IUpdatePersonaUseCase,
    @inject(TYPES.DeletePersonaUseCase) private deletePersonaUseCase: IDeletePersonaUseCase,
    @inject(TYPES.GetDepartamentoByIdUseCase) private getDepartamentoByIdUseCase: IGetDepartamentoByIdUseCase
  ) {
    makeAutoObservable(this);
  }

  async loadPersonas(): Promise<void> {
    this.loading = true;
    this.error = null;
    try {
      const data = await this.getAllPersonasUseCase.execute();
      console.log('ViewModel received personas:', data.length);
      
      // Mapear a DTO con nombre de departamento
      const personasWithDepartamento: PersonaWithDepartamentoDto[] = [];
      
      for (const p of data) {
        let deptNombre: string | undefined = undefined;
        
        if (p.departamentoId) {
          try {
            const dept = await this.getDepartamentoByIdUseCase.execute(p.departamentoId);
            deptNombre = dept.nombre;
          } catch {
            // Sin nombre de departamento
          }
        }
        
        personasWithDepartamento.push({
          id: p.id,
          nombre: p.nombre,
          apellido: p.apellido,
          fechaNacimiento: p.fechaNacimiento,
          direccion: p.direccion,
          telefono: p.telefono,
          foto: p.foto,
          departamentoId: p.departamentoId,
          departamentoNombre: deptNombre,
        });
      }
      
      console.log('Setting personas state:', personasWithDepartamento.length);
      runInAction(() => {
        this.personas = personasWithDepartamento;
      });
    } catch (err) {
      console.log('Error loading personas:', err);
      runInAction(() => {
        this.error = 'Error al cargar personas';
        this.personas = [];
      });
    } finally {
      runInAction(() => {
        this.loading = false;
      });
    }
  }

  async getPersonaById(id: number): Promise<PersonaWithDepartamentoDto> {
    try {
      return await this.getPersonaWithDepartamentoUseCase.execute(id);
    } catch {
      throw new Error('Error al obtener persona');
    }
  }

  async createPersona(persona: Omit<Persona, 'id'>): Promise<PersonaWithDepartamentoDto> {
    this.loading = true;
    this.error = null;
    try {
      const created = await this.createPersonaUseCase.execute(persona);
      const fullPersona = await this.getPersonaWithDepartamentoUseCase.execute(created.id);
      
      const newPersona: PersonaWithDepartamentoDto = {
        id: fullPersona.id,
        nombre: fullPersona.nombre,
        apellido: fullPersona.apellido,
        fechaNacimiento: fullPersona.fechaNacimiento,
        direccion: fullPersona.direccion,
        telefono: fullPersona.telefono,
        foto: fullPersona.foto,
        departamentoId: fullPersona.departamentoId,
        departamentoNombre: fullPersona.departamentoNombre,
      };
      
      runInAction(() => {
        this.personas = [...this.personas, newPersona];
      });
      return newPersona;
    } catch {
      runInAction(() => {
        this.error = 'Error al crear persona';
      });
      throw new Error('Error al crear persona');
    } finally {
      runInAction(() => {
        this.loading = false;
      });
    }
  }

  async updatePersona(id: number, persona: Partial<Persona>): Promise<PersonaWithDepartamentoDto> {
    this.loading = true;
    this.error = null;
    try {
      await this.updatePersonaUseCase.execute(id, persona);
      const fullPersona = await this.getPersonaWithDepartamentoUseCase.execute(id);
      
      runInAction(() => {
        this.personas = this.personas.map(p => 
          p.id === id ? {
            id: fullPersona.id,
            nombre: fullPersona.nombre,
            apellido: fullPersona.apellido,
            fechaNacimiento: fullPersona.fechaNacimiento,
            direccion: fullPersona.direccion,
            telefono: fullPersona.telefono,
            foto: fullPersona.foto,
            departamentoId: fullPersona.departamentoId,
            departamentoNombre: fullPersona.departamentoNombre,
          } : p
        );
      });
      return fullPersona;
    } catch {
      runInAction(() => {
        this.error = 'Error al actualizar persona';
      });
      throw new Error('Error al actualizar persona');
    } finally {
      runInAction(() => {
        this.loading = false;
      });
    }
  }

  async deletePersona(id: number): Promise<void> {
    this.loading = true;
    this.error = null;
    try {
      await this.deletePersonaUseCase.execute(id);
      runInAction(() => {
        this.personas = this.personas.filter(p => p.id !== id);
      });
    } catch {
      runInAction(() => {
        this.error = 'Error al eliminar persona';
      });
      throw new Error('Error al eliminar persona');
    } finally {
      runInAction(() => {
        this.loading = false;
      });
    }
  }
}
