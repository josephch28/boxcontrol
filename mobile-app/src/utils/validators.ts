const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD_LENGTH = 6;

// Devuelve el mensaje de error o null si el valor es válido (mismas reglas que el panel web).
export const validateEmail = (email: string): string | null => {
  const value = email.trim();
  if (!value) return 'Ingresa tu correo electrónico';
  return EMAIL_REGEX.test(value) ? null : 'Ingresa un correo válido';
};

// Para búsquedas solo se exige el formato (10 dígitos): el módulo 10 se valida al registrar al socio en la web,
// y aplicarlo aquí impediría encontrar registros históricos.
export const validateCedulaFormato = (cedula: string): string | null => {
  const value = cedula.trim();
  if (!value) return 'Ingresa la cédula del socio';
  return /^\d{10}$/.test(value) ? null : 'La cédula debe tener 10 dígitos';
};

export const validatePassword = (password: string): string | null => {
  if (!password) return 'Ingresa tu contraseña';
  return password.length >= MIN_PASSWORD_LENGTH ? null : `Mínimo ${MIN_PASSWORD_LENGTH} caracteres`;
};

// Misma regla que el backend para contraseñas nuevas: 8+ caracteres con letras y números.
export const validateNewPassword = (password: string): string | null => {
  if (!password) return 'Ingresa una contraseña nueva';
  if (password.length < 8) return 'Mínimo 8 caracteres';
  return /[A-Za-z]/.test(password) && /\d/.test(password) ? null : 'Debe combinar letras y números';
};

export const validateResetCode = (codigo: string): string | null =>
  /^\d{6}$/.test(codigo.trim()) ? null : 'El código tiene 6 dígitos';
