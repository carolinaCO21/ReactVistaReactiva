import { Departamento } from '../../domain/models/Departamento';
import { Persona } from '../../domain/models/Persona';

// URL base de la API
const BASE_URL = 'https://personas-departamentos-crud-bwg3bfacbzb3ggav.francecentral-01.azurewebsites.net/api';

export class ApiDataSource {
  // Personas
  async getAllPersonas(): Promise<Persona[]> {
    try {
      const response = await fetch(`${BASE_URL}/personas`);
      if (!response.ok) {
        console.log('API Error - Status:', response.status);
        return [];
      }
      const text = await response.text();
      console.log('API Response text:', text.substring(0, 200));
      
      // Parsear y crear objetos nuevos manualmente
      const rawData = JSON.parse(text);
      if (!Array.isArray(rawData)) {
        console.log('API Response is not array');
        return [];
      }
      
      // Crear array de objetos completamente nuevos
      const result: Persona[] = [];
      for (let i = 0; i < rawData.length; i++) {
        const item = rawData[i];
        const persona: Persona = {
          id: Number(item.id) || 0,
          nombre: String(item.nombre || ''),
          apellido: String(item.apellido || ''),
          fechaNacimiento: item.fechaNacimiento ? String(item.fechaNacimiento) : undefined,
          direccion: item.direccion ? String(item.direccion) : undefined,
          telefono: item.telefono ? String(item.telefono) : undefined,
          foto: item.foto ? String(item.foto) : undefined,
          departamentoId: item.departamentoId ? Number(item.departamentoId) : undefined,
        };
        result.push(persona);
      }
      
      console.log('Parsed personas count:', result.length);
      return result;
    } catch (error) {
      console.log('API Error:', error);
      return [];
    }
  }

  async getPersonaById(id: number): Promise<Persona> {
    const response = await fetch(`${BASE_URL}/personas/${id}`);
    const text = await response.text();
    const item = JSON.parse(text);
    return {
      id: Number(item.id) || 0,
      nombre: String(item.nombre || ''),
      apellido: String(item.apellido || ''),
      fechaNacimiento: item.fechaNacimiento ? String(item.fechaNacimiento) : undefined,
      direccion: item.direccion ? String(item.direccion) : undefined,
      telefono: item.telefono ? String(item.telefono) : undefined,
      foto: item.foto ? String(item.foto) : undefined,
      departamentoId: item.departamentoId ? Number(item.departamentoId) : undefined,
    };
  }

  async createPersona(persona: Omit<Persona, 'id'>): Promise<Persona> {
    const personaData: any = {
      nombre: persona.nombre,
      apellido: persona.apellido,
      fechaNacimiento: persona.fechaNacimiento,
      direccion: persona.direccion,
      telefono: persona.telefono,
      foto: persona.foto,
    };
    if (persona.departamentoId) {
      personaData.departamentoId = persona.departamentoId;
    }
    const response = await fetch(`${BASE_URL}/personas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(personaData),
    });
    const text = await response.text();
    const item = JSON.parse(text);
    return {
      id: Number(item.id) || 0,
      nombre: String(item.nombre || ''),
      apellido: String(item.apellido || ''),
      fechaNacimiento: item.fechaNacimiento ? String(item.fechaNacimiento) : undefined,
      direccion: item.direccion ? String(item.direccion) : undefined,
      telefono: item.telefono ? String(item.telefono) : undefined,
      foto: item.foto ? String(item.foto) : undefined,
      departamentoId: item.departamentoId ? Number(item.departamentoId) : undefined,
    };
  }

  async updatePersona(id: number, persona: Partial<Persona>): Promise<Persona> {
    // Incluir el id en el body (la API lo requiere)
    const personaData: any = { id };
    if (persona.nombre !== undefined) personaData.nombre = persona.nombre;
    if (persona.apellido !== undefined) personaData.apellido = persona.apellido;
    if (persona.fechaNacimiento !== undefined) personaData.fechaNacimiento = persona.fechaNacimiento;
    if (persona.direccion !== undefined) personaData.direccion = persona.direccion;
    if (persona.telefono !== undefined) personaData.telefono = persona.telefono;
    if (persona.foto !== undefined) personaData.foto = persona.foto;
    if (persona.departamentoId !== undefined && persona.departamentoId !== null) {
      personaData.departamentoId = persona.departamentoId;
    }
    
    const response = await fetch(`${BASE_URL}/personas/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(personaData),
    });
    
    // 204 significa éxito sin contenido
    if (response.status === 204) {
      return await this.getPersonaById(id);
    }
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Error updating persona: ${response.status} - ${errorText}`);
    }
    
    const text = await response.text();
    if (!text) {
      return await this.getPersonaById(id);
    }
    
    const item = JSON.parse(text);
    return {
      id: Number(item.id) || 0,
      nombre: String(item.nombre || ''),
      apellido: String(item.apellido || ''),
      fechaNacimiento: item.fechaNacimiento ? String(item.fechaNacimiento) : undefined,
      direccion: item.direccion ? String(item.direccion) : undefined,
      telefono: item.telefono ? String(item.telefono) : undefined,
      foto: item.foto ? String(item.foto) : undefined,
      departamentoId: item.departamentoId ? Number(item.departamentoId) : undefined,
    };
  }

  async deletePersona(id: number): Promise<void> {
    await fetch(`${BASE_URL}/personas/${id}`, { method: 'DELETE' });
  }

  // Departamentos
  async getAllDepartamentos(): Promise<Departamento[]> {
    try {
      const response = await fetch(`${BASE_URL}/departamentos`);
      if (!response.ok) {
        console.log('API Departamentos Error - Status:', response.status);
        return [];
      }
      const text = await response.text();
      console.log('API Departamentos Response:', text.substring(0, 200));
      
      const rawData = JSON.parse(text);
      if (!Array.isArray(rawData)) return [];
      
      const result: Departamento[] = [];
      for (let i = 0; i < rawData.length; i++) {
        const item = rawData[i];
        result.push({
          id: Number(item.id) || 0,
          nombre: String(item.nombre || ''),
        });
      }
      console.log('Parsed departamentos count:', result.length);
      return result;
    } catch (error) {
      console.log('API Departamentos Error:', error);
      return [];
    }
  }

  async getDepartamentoById(id: number): Promise<Departamento> {
    const response = await fetch(`${BASE_URL}/departamentos/${id}`);
    const text = await response.text();
    const item = JSON.parse(text);
    return {
      id: Number(item.id) || 0,
      nombre: String(item.nombre || ''),
    };
  }

  async createDepartamento(departamento: Omit<Departamento, 'id'>): Promise<Departamento> {
    const deptData = {
      nombre: departamento.nombre,
    };
    const response = await fetch(`${BASE_URL}/departamentos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(deptData),
    });
    
    const text = await response.text();
    
    if (!response.ok) {
      let errorMessage = 'Error al crear departamento';
      try {
        const errorData = JSON.parse(text);
        errorMessage = errorData.message || errorData.error || errorData.title || JSON.stringify(errorData);
      } catch {
        if (text) errorMessage = text;
      }
      throw new Error(errorMessage);
    }
    
    const item = JSON.parse(text);
    return {
      id: Number(item.id) || 0,
      nombre: String(item.nombre || ''),
    };
  }

  async updateDepartamento(id: number, departamento: Partial<Departamento>): Promise<Departamento> {
    const deptData: any = { id };
    if (departamento.nombre !== undefined) deptData.nombre = departamento.nombre;
    
    const response = await fetch(`${BASE_URL}/departamentos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(deptData),
    });
    
    // 204 significa éxito sin contenido
    if (response.status === 204) {
      return await this.getDepartamentoById(id);
    }
    
    const text = await response.text();
    
    if (!response.ok) {
      let errorMessage = 'Error al actualizar departamento';
      try {
        const errorData = JSON.parse(text);
        errorMessage = errorData.message || errorData.error || errorData.title || JSON.stringify(errorData);
      } catch {
        if (text) errorMessage = text;
      }
      throw new Error(errorMessage);
    }
    
    const item = JSON.parse(text);
    return {
      id: Number(item.id) || 0,
      nombre: String(item.nombre || ''),
    };
  }

  async deleteDepartamento(id: number): Promise<void> {
    await fetch(`${BASE_URL}/departamentos/${id}`, { method: 'DELETE' });
  }
}

export const apiDataSource = new ApiDataSource();
