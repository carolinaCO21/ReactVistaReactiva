import React, { useCallback, useState } from 'react';
import { container } from '../../di/Container';
import { Departamento } from '../../domain/models/Departamento';

export interface PersonaItem {
  id: number;
  nombre: string;
  apellido: string;
  departamentoCorrectoId: number;
  departamentoSeleccionadoId?: number;
  departamentoCorrectoNombre?: string;
  color: string;
  esAcierto: boolean;
}

export interface AdivinaDepartamentoState {
  personas: PersonaItem[];
  departamentos: Departamento[];
  coloresDepartamentos: Map<number, string>;
  colorSeed: string;
  aciertos: number;
  mensaje: string;
  haGanado: boolean;
  isPost: boolean;
}

export class AdivinaDepartamentoViewModel {
  async inicializarJuego(): Promise<AdivinaDepartamentoState> {
    // Usar el UseCase del container en lugar de apiDataSource
    const { personas: personasCompletas, departamentos } = await container.adivinaDepartamentoUseCase.execute();

    const colorSeed = this.generateSeed();
    const coloresDepartamentos = this.generarColoresDepartamentos(departamentos, colorSeed);

    const personaItems: PersonaItem[] = [];
    for (const p of personasCompletas) {
      const color = this.obtenerColorPersona(p.departamentoId, coloresDepartamentos);
      const item: PersonaItem = {
        id: p.id,
        nombre: p.nombre,
        apellido: p.apellido,
        departamentoCorrectoId: p.departamentoId || 0,
        departamentoCorrectoNombre: p.departamentoNombre || 'Sin departamento',
        color: color,
        esAcierto: false,
      };
      personaItems.push(item);
    }

    // Crear copia de departamentos para evitar readonly
    const safeDepartamentos: Departamento[] = [];
    for (let i = 0; i < departamentos.length; i++) {
      const d = departamentos[i];
      safeDepartamentos.push({
        id: d.id,
        nombre: d.nombre,
      });
    }

    return {
      personas: personaItems,
      departamentos: safeDepartamentos,
      coloresDepartamentos,
      colorSeed,
      aciertos: 0,
      mensaje: '',
      haGanado: false,
      isPost: false,
    };
  }

  async verificarAciertos(state: AdivinaDepartamentoState): Promise<AdivinaDepartamentoState> {
    let aciertos = 0;
    
    const personasActualizadas: PersonaItem[] = [];
    for (const persona of state.personas) {
      const esAcierto = persona.departamentoSeleccionadoId === persona.departamentoCorrectoId;
      if (esAcierto) {
        aciertos++;
      }
      const updatedPersona: PersonaItem = {
        id: persona.id,
        nombre: persona.nombre,
        apellido: persona.apellido,
        departamentoCorrectoId: persona.departamentoCorrectoId,
        departamentoSeleccionadoId: persona.departamentoSeleccionadoId,
        departamentoCorrectoNombre: persona.departamentoCorrectoNombre,
        color: persona.color,
        esAcierto: esAcierto,
      };
      personasActualizadas.push(updatedPersona);
    }

    const totalPersonas = state.personas.length;
    const haGanado = aciertos === totalPersonas;
    
    let mensaje: string;
    if (haGanado) {
      mensaje = '¡Felicidades! Has adivinado todos los departamentos correctamente. 🎉';
    } else {
      const plural = aciertos === 1 ? '' : 's';
      mensaje = `Has acertado ${aciertos} departamento${plural} de ${totalPersonas} empleados`;
    }

    return {
      personas: personasActualizadas,
      departamentos: state.departamentos,
      coloresDepartamentos: state.coloresDepartamentos,
      colorSeed: state.colorSeed,
      aciertos,
      mensaje,
      haGanado,
      isPost: true,
    };
  }

  private generateSeed(): string {
    return Date.now().toString() + Math.random().toString(36);
  }

  private hashCode(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash);
  }

  private generarColoresDepartamentos(
    departamentos: Departamento[],
    seed: string
  ): Map<number, string> {
    const numeroDepartamentos = departamentos.length;
    const colores: string[] = [];

    // Generar colores dinámicamente según el número de departamentos
    for (let i = 0; i < numeroDepartamentos; i++) {
      const hue = (i * 360) / numeroDepartamentos;
      const saturation = 70;
      const lightness = 75;
      const hex = this.hslToHex(hue, saturation, lightness);
      colores.push(hex);
    }

    // Mezclar colores de forma determinísticamente usando la semilla
    const seedInt = this.hashCode(seed);
    const random = this.seededRandom(seedInt);
    
    // Fisher-Yates shuffle con semilla
    for (let i = colores.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [colores[i], colores[j]] = [colores[j], colores[i]];
    }

    // Asignar colores a departamentos
    const coloresMap = new Map<number, string>();
    departamentos.forEach((dept, index) => {
      coloresMap.set(dept.id, colores[index]);
    });

    return coloresMap;
  }

  private hslToHex(h: number, s: number, l: number): string {
    const hDecimal = h / 360;
    const sDecimal = s / 100;
    const lDecimal = l / 100;

    let r, g, b;

    if (sDecimal === 0) {
      r = g = b = lDecimal;
    } else {
      const hue2rgb = (p: number, q: number, t: number) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1/6) return p + (q - p) * 6 * t;
        if (t < 1/2) return q;
        if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
        return p;
      };

      const q = lDecimal < 0.5 ? lDecimal * (1 + sDecimal) : lDecimal + sDecimal - lDecimal * sDecimal;
      const p = 2 * lDecimal - q;
      r = hue2rgb(p, q, hDecimal + 1/3);
      g = hue2rgb(p, q, hDecimal);
      b = hue2rgb(p, q, hDecimal - 1/3);
    }

    const toHex = (x: number) => {
      const hex = Math.round(x * 255).toString(16);
      return hex.length === 1 ? '0' + hex : hex;
    };

    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  private seededRandom(seed: number): () => number {
    let state = seed;
    return () => {
      state = (state * 9301 + 49297) % 233280;
      return state / 233280;
    };
  }

  private obtenerColorPersona(
    departamentoId: number | undefined,
    coloresDepartamentos: Map<number, string>
  ): string {
    if (!departamentoId || departamentoId === 0) {
      return '#ffffff';
    }
    return coloresDepartamentos.get(departamentoId) || '#ffffff';
  }
}

export const useAdivinaDepartamentoViewModel = () => {
  const [state, setState] = useState<AdivinaDepartamentoState>({
    personas: [],
    departamentos: [],
    coloresDepartamentos: new Map(),
    colorSeed: '',
    aciertos: 0,
    mensaje: '',
    haGanado: false,
    isPost: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Crear instancia única del ViewModel usando useMemo
  const viewModel = React.useMemo(() => new AdivinaDepartamentoViewModel(), []);

  const inicializarJuego = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const nuevoState = await viewModel.inicializarJuego();
      setState(nuevoState);
    } catch {
      setError('Error al inicializar el juego');
    } finally {
      setLoading(false);
    }
  }, [viewModel]);

  const seleccionarDepartamento = useCallback((personaId: number, departamentoId: number) => {
    setState((prevState) => {
      const newPersonas: PersonaItem[] = [];
      for (const p of prevState.personas) {
        if (p.id === personaId) {
          const updatedP: PersonaItem = {
            id: p.id,
            nombre: p.nombre,
            apellido: p.apellido,
            departamentoCorrectoId: p.departamentoCorrectoId,
            departamentoSeleccionadoId: departamentoId,
            departamentoCorrectoNombre: p.departamentoCorrectoNombre,
            color: p.color,
            esAcierto: p.esAcierto,
          };
          newPersonas.push(updatedP);
        } else {
          newPersonas.push({
            id: p.id,
            nombre: p.nombre,
            apellido: p.apellido,
            departamentoCorrectoId: p.departamentoCorrectoId,
            departamentoSeleccionadoId: p.departamentoSeleccionadoId,
            departamentoCorrectoNombre: p.departamentoCorrectoNombre,
            color: p.color,
            esAcierto: p.esAcierto,
          });
        }
      }
      
      // Clonar departamentos para evitar readonly
      const newDepartamentos: Departamento[] = [];
      for (const d of prevState.departamentos) {
        newDepartamentos.push({ id: d.id, nombre: d.nombre });
      }
      
      // Clonar coloresDepartamentos
      const newColores = new Map<number, string>();
      prevState.coloresDepartamentos.forEach((v, k) => {
        newColores.set(k, v);
      });
      
      return {
        personas: newPersonas,
        departamentos: newDepartamentos,
        coloresDepartamentos: newColores,
        colorSeed: String(prevState.colorSeed),
        aciertos: Number(prevState.aciertos),
        mensaje: String(prevState.mensaje),
        haGanado: Boolean(prevState.haGanado),
        isPost: Boolean(prevState.isPost),
      };
    });
  }, []);

  const verificarAciertos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const nuevoState = await viewModel.verificarAciertos(state);
      setState(nuevoState);
    } catch {
      setError('Error al verificar aciertos');
    } finally {
      setLoading(false);
    }
  }, [viewModel, state]);

  return {
    state,
    loading,
    error,
    inicializarJuego,
    seleccionarDepartamento,
    verificarAciertos,
  };
};
