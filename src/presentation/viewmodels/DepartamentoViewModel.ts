import { inject, injectable } from 'inversify';
import { makeAutoObservable, runInAction } from 'mobx';
import 'reflect-metadata';
import { TYPES } from '../../di/types';
import { Departamento } from '../../domain/models/Departamento';
import { ICreateDepartamentoUseCase } from '../../domain/usecases/interfaces/ICreateDepartamentoUseCase';
import { IDeleteDepartamentoUseCase } from '../../domain/usecases/interfaces/IDeleteDepartamentoUseCase';
import { IGetAllDepartamentosUseCase } from '../../domain/usecases/interfaces/IGetAllDepartamentosUseCase';
import { IGetDepartamentoByIdUseCase } from '../../domain/usecases/interfaces/IGetDepartamentoByIdUseCase';
import { IUpdateDepartamentoUseCase } from '../../domain/usecases/interfaces/IUpdateDepartamentoUseCase';

/**
 * ViewModel para gestión de Departamentos
 * Clase MobX reactiva con estado observable
 */
@injectable()
export class DepartamentoViewModel {
  departamentos: Departamento[] = [];
  loading = false;
  error: string | null = null;

  constructor(
    @inject(TYPES.GetAllDepartamentosUseCase) private getAllDepartamentosUseCase: IGetAllDepartamentosUseCase,
    @inject(TYPES.GetDepartamentoByIdUseCase) private getDepartamentoByIdUseCase: IGetDepartamentoByIdUseCase,
    @inject(TYPES.CreateDepartamentoUseCase) private createDepartamentoUseCase: ICreateDepartamentoUseCase,
    @inject(TYPES.UpdateDepartamentoUseCase) private updateDepartamentoUseCase: IUpdateDepartamentoUseCase,
    @inject(TYPES.DeleteDepartamentoUseCase) private deleteDepartamentoUseCase: IDeleteDepartamentoUseCase
  ) {
    makeAutoObservable(this);
  }

  async loadDepartamentos(): Promise<void> {
    this.loading = true;
    this.error = null;
    try {
      const data = await this.getAllDepartamentosUseCase.execute();
      console.log('ViewModel received departamentos:', data.length);
      runInAction(() => {
        this.departamentos = data;
      });
    } catch (err) {
      console.log('Error loading departamentos:', err);
      runInAction(() => {
        this.error = 'Error al cargar departamentos';
        this.departamentos = [];
      });
    } finally {
      runInAction(() => {
        this.loading = false;
      });
    }
  }

  async getDepartamentoById(id: number): Promise<Departamento> {
    const dept = await this.getDepartamentoByIdUseCase.execute(id);
    return {
      id: dept.id,
      nombre: dept.nombre,
    };
  }

  async createDepartamento(departamento: Omit<Departamento, 'id'>): Promise<Departamento> {
    this.loading = true;
    this.error = null;
    try {
      const created = await this.createDepartamentoUseCase.execute(departamento);
      const fullDepartamento = await this.getDepartamentoByIdUseCase.execute(created.id);
      const newDept: Departamento = {
        id: fullDepartamento.id,
        nombre: fullDepartamento.nombre,
      };
      runInAction(() => {
        this.departamentos = [...this.departamentos, newDept];
      });
      return newDept;
    } catch {
      runInAction(() => {
        this.error = 'Error al crear departamento';
      });
      throw new Error('Error al crear departamento');
    } finally {
      runInAction(() => {
        this.loading = false;
      });
    }
  }

  async updateDepartamento(id: number, departamento: Partial<Departamento>): Promise<Departamento> {
    this.loading = true;
    this.error = null;
    try {
      await this.updateDepartamentoUseCase.execute(id, departamento);
      const fullDepartamento = await this.getDepartamentoByIdUseCase.execute(id);
      const updated: Departamento = {
        id: fullDepartamento.id,
        nombre: fullDepartamento.nombre,
      };
      runInAction(() => {
        this.departamentos = this.departamentos.map(d => 
          d.id === id ? updated : d
        );
      });
      return updated;
    } catch {
      runInAction(() => {
        this.error = 'Error al actualizar departamento';
      });
      throw new Error('Error al actualizar departamento');
    } finally {
      runInAction(() => {
        this.loading = false;
      });
    }
  }

  async deleteDepartamento(id: number): Promise<void> {
    this.loading = true;
    this.error = null;
    try {
      await this.deleteDepartamentoUseCase.execute(id);
      runInAction(() => {
        this.departamentos = this.departamentos.filter(d => d.id !== id);
      });
    } catch {
      runInAction(() => {
        this.error = 'Error al eliminar departamento';
      });
      throw new Error('Error al eliminar departamento');
    } finally {
      runInAction(() => {
        this.loading = false;
      });
    }
  }
}
