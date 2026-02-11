export function validatePassword(password: string): string | null {
  if (password.length < 8) return 'Al menos 8 caracteres';
  if (!/[a-z]/.test(password)) return 'Al menos una minúscula';
  if (!/[A-Z]/.test(password)) return 'Al menos una mayúscula';
  if (!/[0-9]/.test(password)) return 'Al menos un número';
  if (!/[^a-zA-Z0-9]/.test(password)) return 'Al menos un carácter especial';
  return null;
}

export function validatePasswordMatch(password: string, confirm: string): string | null {
  if (password !== confirm) return 'Las contraseñas no coinciden';
  return null;
}

/** Email: formato válido (usuario@dominio.extensión, sin espacios). */
export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'El correo es obligatorio';
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(trimmed)) return 'Correo no válido';
  return null;
}

/** Fecha de nacimiento: debe ser una fecha pasada y razonable (desde 1900). */
export function validateDateOfBirth(date: Date | string): string | null {
  const d = typeof date === 'string' ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return 'Fecha no válida';
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  if (d > today) return 'La fecha debe ser anterior a hoy';
  if (d.getFullYear() < 1900) return 'Fecha de nacimiento no válida';
  return null;
}
