const { Op } = require('sequelize');
const {
  Cliente,
  Sucursal,
  Membresia,
  TipoMembresia,
  Pago,
  Asistencia,
  ContenidoIA,
  DispositivoPush,
  PerfilEntrenamiento,
} = require('../models');
const { esTokenValido } = require('../services/notificacionService');
const { generarRutinaDelDia } = require('../services/generadorRutina');
const { NIVELES, CATEGORIAS, EJERCICIOS } = require('../data/ejerciciosBoxeo');

const OBJETIVOS = ['TECNICA', 'CARDIO', 'FUERZA'];
const PERFIL_POR_DEFECTO = { nivel: 'PRINCIPIANTE', objetivo: 'TECNICA' };

const META_ASISTENCIAS_MES = 20;
const DIAS_POR_VENCER = 7;
const MAX_LIMITE = 100;

const formatearFecha = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const calcularDiasRestantes = (fechaFin) => {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  return Math.ceil((new Date(`${fechaFin}T00:00:00`) - hoy) / (1000 * 60 * 60 * 24));
};

const limitarEntero = (valor, porDefecto, maximo) => {
  const numero = Number.parseInt(valor, 10);
  if (Number.isNaN(numero) || numero < 1) return porDefecto;
  return Math.min(numero, maximo);
};

// Rango [inicio, fin) de un mes con formato YYYY-MM. Por defecto el mes actual.
const rangoDeMes = (mes) => {
  const coincide = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(mes || '');
  const ahora = new Date();
  const anio = coincide ? Number(coincide[1]) : ahora.getFullYear();
  const indice = coincide ? Number(coincide[2]) - 1 : ahora.getMonth();
  return { desde: new Date(anio, indice, 1), hasta: new Date(anio, indice + 1, 1) };
};

const resumenAsistencias = (total) => ({
  total,
  meta: META_ASISTENCIAS_MES,
  porcentaje: Math.min(100, Math.round((total / META_ASISTENCIAS_MES) * 100)),
  restantes: Math.max(0, META_ASISTENCIAS_MES - total),
});

// Resuelve el registro Cliente del usuario autenticado (rol CLIENTE).
const obtenerSocio = async (req, res) => {
  const cliente = await Cliente.findOne({
    where: { usuarioId: req.usuario.id },
    include: [{ model: Sucursal, as: 'sucursalOrigen', attributes: ['id', 'nombre'] }],
  });
  if (!cliente) {
    res.status(404).json({ success: false, message: 'No existe un perfil de socio asociado a esta cuenta.' });
    return null;
  }
  return cliente;
};

const parsearDetalle = (descripcion) => {
  try {
    return JSON.parse(descripcion);
  } catch {
    return { resumen: descripcion };
  }
};

const manejarError = (res, mensaje, error) => {
  console.error(`${mensaje}:`, error);
  return res.status(500).json({ success: false, message: mensaje, error: error.message });
};

// Carnet digital + estado de membresía + resumen del mes (RF-M02, RF-M04)
const getCarnet = async (req, res) => {
  try {
    const cliente = await obtenerSocio(req, res);
    if (!cliente) return undefined;

    const { desde, hasta } = rangoDeMes();
    const [ultimaMembresia, asistenciasMes, ultimoIngreso] = await Promise.all([
      Membresia.findOne({
        where: { clienteId: cliente.id },
        include: [{ model: TipoMembresia, as: 'tipoMembresia', attributes: ['id', 'nombre'] }],
        order: [['fechaFin', 'DESC']],
      }),
      Asistencia.count({ where: { clienteId: cliente.id, fechaHora: { [Op.gte]: desde, [Op.lt]: hasta } } }),
      Asistencia.findOne({
        where: { clienteId: cliente.id },
        include: [{ model: Sucursal, as: 'sucursal', attributes: ['id', 'nombre'] }],
        order: [['fechaHora', 'DESC']],
      }),
    ]);

    let membresia = { estado: 'SIN_MEMBRESIA', plan: null, fechaInicio: null, fechaFin: null, diasRestantes: null, porVencer: false };
    if (ultimaMembresia) {
      const diasRestantes = calcularDiasRestantes(ultimaMembresia.fechaFin);
      const vigente = ultimaMembresia.estado === 'ACTIVA' && diasRestantes >= 0;
      membresia = {
        estado: vigente ? 'ACTIVA' : 'VENCIDA',
        plan: ultimaMembresia.tipoMembresia?.nombre || null,
        fechaInicio: ultimaMembresia.fechaInicio,
        fechaFin: ultimaMembresia.fechaFin,
        diasRestantes: Math.max(diasRestantes, 0),
        porVencer: vigente && diasRestantes <= DIAS_POR_VENCER,
      };
    }

    return res.status(200).json({
      success: true,
      data: {
        socio: {
          id: cliente.id,
          numeroSocio: `GD-${1000 + cliente.id}`,
          nombre: req.usuario.nombre,
          apellido: req.usuario.apellido,
          email: req.usuario.email,
          cedula: cliente.cedula,
          sucursal: cliente.sucursalOrigen?.nombre || null,
          codigoQr: cliente.codigoQr,
        },
        membresia,
        resumenMes: resumenAsistencias(asistenciasMes),
        ultimoIngreso: ultimoIngreso
          ? {
              fechaHora: ultimoIngreso.fechaHora,
              sucursal: ultimoIngreso.sucursal?.nombre || null,
              metodo: ultimoIngreso.metodo,
            }
          : null,
      },
    });
  } catch (error) {
    return manejarError(res, 'Error al consultar el carnet del socio.', error);
  }
};

// Historial de asistencias del mes (RF-M06)
const getAsistencias = async (req, res) => {
  try {
    const cliente = await obtenerSocio(req, res);
    if (!cliente) return undefined;

    const { desde, hasta } = rangoDeMes(req.query.mes);
    const limit = limitarEntero(req.query.limit, 50, MAX_LIMITE);
    const page = limitarEntero(req.query.page, 1, Number.MAX_SAFE_INTEGER);
    const where = { clienteId: cliente.id, fechaHora: { [Op.gte]: desde, [Op.lt]: hasta } };

    const { count, rows } = await Asistencia.findAndCountAll({
      where,
      include: [{ model: Sucursal, as: 'sucursal', attributes: ['id', 'nombre'] }],
      order: [['fechaHora', 'DESC']],
      limit,
      offset: (page - 1) * limit,
    });

    return res.status(200).json({
      success: true,
      resumen: resumenAsistencias(count),
      pagination: { page, limit, total: count, totalPages: Math.max(1, Math.ceil(count / limit)) },
      data: rows.map((a) => ({
        id: a.id,
        fechaHora: a.fechaHora,
        sucursal: a.sucursal?.nombre || null,
        metodo: a.metodo,
      })),
    });
  } catch (error) {
    return manejarError(res, 'Error al consultar el historial de asistencias.', error);
  }
};

// Historial de pagos del año (RF-M08)
const getPagos = async (req, res) => {
  try {
    const cliente = await obtenerSocio(req, res);
    if (!cliente) return undefined;

    const anio = /^\d{4}$/.test(req.query.anio || '') ? Number(req.query.anio) : new Date().getFullYear();
    const where = {
      clienteId: cliente.id,
      fechaPago: { [Op.gte]: new Date(anio, 0, 1), [Op.lt]: new Date(anio + 1, 0, 1) },
    };

    const [pagos, total] = await Promise.all([
      Pago.findAll({
        where,
        include: [
          { model: Sucursal, as: 'sucursal', attributes: ['id', 'nombre'] },
          {
            model: Membresia,
            as: 'membresia',
            attributes: ['id'],
            include: [{ model: TipoMembresia, as: 'tipoMembresia', attributes: ['nombre'] }],
          },
        ],
        order: [['fechaPago', 'DESC']],
      }),
      Pago.sum('monto', { where }),
    ]);

    return res.status(200).json({
      success: true,
      resumen: {
        anio,
        totalInvertido: Number(total || 0),
        cantidad: pagos.length,
        ultimoPago: pagos[0]?.fechaPago || null,
      },
      data: pagos.map((p) => ({
        id: p.id,
        fechaPago: p.fechaPago,
        monto: Number(p.monto),
        metodoPago: p.metodoPago,
        referencia: p.referencia,
        plan: p.membresia?.tipoMembresia?.nombre || 'Membresía',
        sucursal: p.sucursal?.nombre || null,
      })),
    });
  } catch (error) {
    return manejarError(res, 'Error al consultar el historial de pagos.', error);
  }
};

// Rutinas y recomendaciones de alimentación publicadas por el administrador (RF-M07)
const getContenido = async (req, res) => {
  try {
    const { tipo } = req.query;
    const where = { estado: 'PUBLICADO' };
    if (['RUTINA', 'ALIMENTACION'].includes(tipo)) where.tipo = tipo;

    const contenidos = await ContenidoIA.findAll({ where, order: [['updatedAt', 'DESC']] });

    return res.status(200).json({
      success: true,
      count: contenidos.length,
      data: contenidos.map((c) => ({
        id: c.id,
        tipo: c.tipo,
        titulo: c.titulo,
        nivel: c.nivel,
        publicadoEn: c.updatedAt,
        detalle: parsearDetalle(c.descripcion),
      })),
    });
  } catch (error) {
    return manejarError(res, 'Error al consultar el contenido de entrenamiento.', error);
  }
};

// Registra (o reasigna) el token push del dispositivo del socio (RF-M05)
const registrarDispositivo = async (req, res) => {
  try {
    const { token, plataforma } = req.body;
    if (!esTokenValido(token)) {
      return res.status(400).json({ success: false, message: 'Token de notificaciones inválido.' });
    }

    await DispositivoPush.upsert({
      usuarioId: req.usuario.id,
      token,
      plataforma: ['ANDROID', 'IOS'].includes(plataforma) ? plataforma : 'OTRO',
    });
    return res.status(200).json({ success: true, message: 'Dispositivo registrado para notificaciones.' });
  } catch (error) {
    return manejarError(res, 'Error al registrar el dispositivo.', error);
  }
};

// Elimina el token al cerrar sesión para no notificar a un dispositivo ajeno
const eliminarDispositivo = async (req, res) => {
  try {
    const { token } = req.body;
    if (token) await DispositivoPush.destroy({ where: { token, usuarioId: req.usuario.id } });
    return res.status(200).json({ success: true, message: 'Dispositivo dado de baja.' });
  } catch (error) {
    return manejarError(res, 'Error al dar de baja el dispositivo.', error);
  }
};

const leerPerfil = async (clienteId) => {
  const perfil = await PerfilEntrenamiento.findOne({ where: { clienteId } });
  return perfil ? { nivel: perfil.nivel, objetivo: perfil.objetivo } : { ...PERFIL_POR_DEFECTO };
};

// Catálogo de ejercicios de boxeo con sus animaciones
const getEjercicios = (req, res) =>
  res.status(200).json({ success: true, count: EJERCICIOS.length, categorias: CATEGORIAS, data: EJERCICIOS });

// Nivel y objetivo del socio (alimentan el generador de rutinas)
const getPerfilEntrenamiento = async (req, res) => {
  try {
    const cliente = await obtenerSocio(req, res);
    if (!cliente) return undefined;
    return res.status(200).json({ success: true, data: await leerPerfil(cliente.id) });
  } catch (error) {
    return manejarError(res, 'Error al consultar el perfil de entrenamiento.', error);
  }
};

const actualizarPerfilEntrenamiento = async (req, res) => {
  try {
    const { nivel, objetivo } = req.body;
    if (!NIVELES.includes(nivel) || !OBJETIVOS.includes(objetivo)) {
      return res.status(400).json({
        success: false,
        message: `Nivel (${NIVELES.join(', ')}) y objetivo (${OBJETIVOS.join(', ')}) son obligatorios.`,
      });
    }

    const cliente = await obtenerSocio(req, res);
    if (!cliente) return undefined;

    await PerfilEntrenamiento.upsert({ clienteId: cliente.id, nivel, objetivo });
    return res.status(200).json({ success: true, message: 'Perfil de entrenamiento actualizado.', data: { nivel, objetivo } });
  } catch (error) {
    return manejarError(res, 'Error al actualizar el perfil de entrenamiento.', error);
  }
};

// Sesión del día generada automáticamente según nivel, objetivo y constancia del socio
const getRutinaDelDia = async (req, res) => {
  try {
    const cliente = await obtenerSocio(req, res);
    if (!cliente) return undefined;

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    const hace14Dias = new Date(hoy);
    hace14Dias.setDate(hace14Dias.getDate() - 14);

    const [perfil, asistencias14d, ultimaAsistencia] = await Promise.all([
      leerPerfil(cliente.id),
      Asistencia.count({ where: { clienteId: cliente.id, fechaHora: { [Op.gte]: hace14Dias } } }),
      Asistencia.findOne({ where: { clienteId: cliente.id }, order: [['fechaHora', 'DESC']] }),
    ]);

    const diasSinEntrenar = ultimaAsistencia
      ? Math.max(0, Math.floor((hoy - new Date(ultimaAsistencia.fechaHora).setHours(0, 0, 0, 0)) / 86_400_000))
      : null;

    const rutina = generarRutinaDelDia({
      clienteId: cliente.id,
      fecha: formatearFecha(hoy),
      nivel: perfil.nivel,
      objetivo: perfil.objetivo,
      asistencias14d,
      diasSinEntrenar,
    });

    return res.status(200).json({ success: true, data: rutina });
  } catch (error) {
    return manejarError(res, 'Error al generar la rutina del día.', error);
  }
};

module.exports = {
  getCarnet,
  getEjercicios,
  getPerfilEntrenamiento,
  actualizarPerfilEntrenamiento,
  getRutinaDelDia,
  getAsistencias,
  getPagos,
  getContenido,
  registrarDispositivo,
  eliminarDispositivo,
};
