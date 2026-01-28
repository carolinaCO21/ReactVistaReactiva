export interface PersonaWithDepartamentoDto {
  id: number;
  nombre: string;
  apellido: string;
  fechaNacimiento?: string;
  direccion?: string;
  telefono?: string;
  foto?: string;
  departamentoId?: number;
  departamentoNombre?: string;
}
