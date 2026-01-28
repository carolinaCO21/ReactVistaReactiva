

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Valida que la fecha de nacimiento cumpla con las reglas de negocio:
 * - No puede ser una fecha futura
 * - La persona debe tener al menos 18 años
 */
export function validarFechaNacimiento(fecha: Date | undefined): ValidationResult {
 
  if (!fecha) {
    return { valid: true };
  }

  const hoy = new Date();
  
  
  if (fecha > hoy) {
    return { valid: false, error: 'Fecha inválida' };
  }


  let edad = hoy.getFullYear() - fecha.getFullYear();
  const mesActual = hoy.getMonth();
  const mesNacimiento = fecha.getMonth();
  const diaActual = hoy.getDate();
  const diaNacimiento = fecha.getDate();


  if (mesActual < mesNacimiento || (mesActual === mesNacimiento && diaActual < diaNacimiento)) {
    edad--;
  }


  if (edad < 18) {
    return { valid: false, error: 'Fecha inválida' };
  }

  return { valid: true };
}
