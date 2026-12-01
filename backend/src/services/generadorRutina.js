const { NIVELES, EJERCICIOS } = require('../data/ejerciciosBoxeo');

// Enfoque del día según el día de la semana (0 = domingo). Sesga la selección hacia ejercicios con esos tags.
const ENFOQUES = [
  { titulo: 'RECUPERACIÓN ACTIVA', tags: ['recuperacion', 'distancia'] },
  { titulo: 'DISTANCIA Y JAB', tags: ['distancia', 'velocidad'] },
  { titulo: 'POTENCIA EN EL SACO', tags: ['potencia'] },
  { titulo: 'DEFENSA Y CONTRAGOLPE', tags: ['defensa', 'contragolpe'] },
  { titulo: 'VELOCIDAD DE MANOS', tags: ['velocidad'] },
  { titulo: 'FONDO Y RESISTENCIA', tags: ['resistencia'] },
  { titulo: 'SPARRING TÉCNICO', tags: ['sparring', 'contragolpe'] },
];

// Parámetros base de cada round según el nivel del socio.
const PARAMETROS_NIVEL = {
  PRINCIPIANTE: { rounds: 2, trabajoSeg: 90, descansoSeg: 60, ejerciciosTecnica: 2 },
  INTERMEDIO: { rounds: 3, trabajoSeg: 120, descansoSeg: 60, ejerciciosTecnica: 3 },
  AVANZADO: { rounds: 3, trabajoSeg: 180, descansoSeg: 45, ejerciciosTecnica: 3 },
};

// Cuántos ejercicios entran en cada fase según el objetivo del socio.
const PLAN_OBJETIVO = {
  TECNICA: { tecnica: 1, saco: 1, acondicionamiento: 1, core: 1 },
  CARDIO: { tecnica: 0, saco: 1, acondicionamiento: 2, core: 1 },
  FUERZA: { tecnica: 0, saco: 2, acondicionamiento: 2, core: 1 },
};

// Tope de rounds por ejercicio: mantiene la sesión entre ~20 y ~75 minutos.
const MAX_ROUNDS = 3;

const KCAL_POR_MINUTO = { SUAVE: 7, MODERADA: 9, ALTA: 11 };

// PRNG determinista (mulberry32): la rutina es estable durante el día y cambia al siguiente.
const crearAleatorio = (semilla) => {
  let estado = semilla >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const hashTexto = (texto) => {
  let hash = 2166136261;
  for (let i = 0; i < texto.length; i += 1) {
    hash ^= texto.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

const permitidoParaNivel = (ejercicio, nivel) => NIVELES.indexOf(ejercicio.nivel) <= NIVELES.indexOf(nivel);

// Elige `cantidad` ejercicios sin repetir; los que coinciden con el enfoque del día tienen el triple de peso.
const elegir = ({ categorias, cantidad, nivel, tagsEnfoque, aleatorio, usados }) => {
  const candidatos = EJERCICIOS.filter(
    (e) => categorias.includes(e.categoria) && permitidoParaNivel(e, nivel) && !usados.has(e.id),
  );
  const elegidos = [];

  while (elegidos.length < cantidad && candidatos.length > 0) {
    const pesos = candidatos.map((e) => (e.tags.some((t) => tagsEnfoque.includes(t)) ? 3 : 1));
    let objetivo = aleatorio() * pesos.reduce((a, b) => a + b, 0);
    let indice = 0;
    while (objetivo >= pesos[indice]) {
      objetivo -= pesos[indice];
      indice += 1;
    }
    const [ejercicio] = candidatos.splice(indice, 1);
    usados.add(ejercicio.id);
    elegidos.push(ejercicio);
  }
  return elegidos;
};

// Ajusta la intensidad a la constancia del socio en las últimas dos semanas.
const calcularIntensidad = ({ asistencias14d, diasSinEntrenar }) => {
  if (diasSinEntrenar !== null && diasSinEntrenar >= 7) {
    return { intensidad: 'SUAVE', motivo: `Llevas ${diasSinEntrenar} días sin entrenar: sesión de readaptación más suave.` };
  }
  if (asistencias14d >= 8) {
    return { intensidad: 'ALTA', motivo: `${asistencias14d} asistencias en 2 semanas: tu constancia permite subir la intensidad.` };
  }
  if (diasSinEntrenar === null) {
    return { intensidad: 'SUAVE', motivo: 'Primera sesión: empezamos suave para conocer tu ritmo.' };
  }
  return { intensidad: 'MODERADA', motivo: `${asistencias14d} asistencias en 2 semanas: mantenemos una intensidad moderada.` };
};

const AJUSTE_INTENSIDAD = {
  SUAVE: { rounds: -1, descansoSeg: 15, trabajoFactor: 0.75 },
  MODERADA: { rounds: 0, descansoSeg: 0, trabajoFactor: 1 },
  ALTA: { rounds: 1, descansoSeg: -15, trabajoFactor: 1 },
};

const item = (ejercicio, { rounds, trabajoSeg, descansoSeg }) => ({
  ejercicio,
  rounds,
  trabajoSeg,
  descansoSeg,
  repeticiones: ejercicio.repeticiones || null,
});

/**
 * Genera la sesión del día para un socio.
 * @param {object} p
 * @param {number} p.clienteId
 * @param {string} p.fecha YYYY-MM-DD (local)
 * @param {'PRINCIPIANTE'|'INTERMEDIO'|'AVANZADO'} p.nivel
 * @param {'TECNICA'|'CARDIO'|'FUERZA'} p.objetivo
 * @param {number} p.asistencias14d
 * @param {number|null} p.diasSinEntrenar null si nunca registró un ingreso
 */
const generarRutinaDelDia = ({ clienteId, fecha, nivel, objetivo, asistencias14d, diasSinEntrenar }) => {
  const aleatorio = crearAleatorio(hashTexto(`${clienteId}|${fecha}|${nivel}|${objetivo}`));
  const diaSemana = new Date(`${fecha}T00:00:00`).getDay();
  const enfoque = ENFOQUES[diaSemana];
  const { intensidad, motivo } = calcularIntensidad({ asistencias14d, diasSinEntrenar });

  const base = PARAMETROS_NIVEL[nivel];
  const ajuste = AJUSTE_INTENSIDAD[intensidad];
  const round = {
    rounds: Math.min(MAX_ROUNDS, Math.max(1, base.rounds + ajuste.rounds)),
    trabajoSeg: Math.round((base.trabajoSeg * ajuste.trabajoFactor) / 15) * 15,
    descansoSeg: Math.max(30, base.descansoSeg + ajuste.descansoSeg),
  };
  const plan = PLAN_OBJETIVO[objetivo];
  const usados = new Set();
  const seleccion = (categorias, cantidad) =>
    elegir({ categorias, cantidad, nivel, tagsEnfoque: enfoque.tags, aleatorio, usados });

  // Bloques cortos y continuos para calentar, acondicionar y enfriar.
  const bloqueCorto = { rounds: 1, trabajoSeg: 120, descansoSeg: 30 };
  const bloqueIntervalo = { rounds: round.rounds, trabajoSeg: 40, descansoSeg: 20 };

  const fases = [
    { fase: 'CALENTAMIENTO', titulo: 'Calentamiento', items: seleccion(['CALENTAMIENTO'], 2).map((e) => item(e, bloqueCorto)) },
    {
      fase: 'TECNICA',
      titulo: 'Técnica',
      items: [
        ...seleccion(['TECNICA'], base.ejerciciosTecnica - 1 + plan.tecnica),
        ...seleccion(['DEFENSA', 'PIES'], 1),
      ].map((e) => item(e, round)),
    },
    { fase: 'SACO', titulo: 'Saco', items: seleccion(['SACO'], plan.saco).map((e) => item(e, round)) },
    {
      fase: 'ACONDICIONAMIENTO',
      titulo: 'Acondicionamiento',
      items: [
        ...seleccion(['ACONDICIONAMIENTO'], plan.acondicionamiento),
        ...seleccion(['CORE'], plan.core),
      ].map((e) => item(e, bloqueIntervalo)),
    },
    { fase: 'ENFRIAMIENTO', titulo: 'Enfriamiento', items: seleccion(['ENFRIAMIENTO'], 1).map((e) => item(e, bloqueCorto)) },
  ].filter((f) => f.items.length > 0);

  // Cada round va seguido de su descanso (también al cambiar de ejercicio), salvo el último de la sesión.
  const items = fases.flatMap((f) => f.items);
  const segundos =
    items.reduce((total, i) => total + i.rounds * (i.trabajoSeg + i.descansoSeg), 0) -
    (items.at(-1)?.descansoSeg ?? 0);
  const duracionMin = Math.round(segundos / 60);

  return {
    fecha,
    titulo: enfoque.titulo,
    nivel,
    objetivo,
    intensidad,
    motivo,
    duracionMin,
    kcalAprox: duracionMin * KCAL_POR_MINUTO[intensidad],
    totalEjercicios: items.length,
    fases,
  };
};

module.exports = { generarRutinaDelDia };
