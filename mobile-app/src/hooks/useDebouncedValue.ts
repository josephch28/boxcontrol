import { useEffect, useState } from 'react';

// Retrasa la propagación de un valor (ej. el texto del buscador) para no consultar la API en cada tecla.
export function useDebouncedValue<T>(value: T, delayMs = 350): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);

  return debounced;
}
