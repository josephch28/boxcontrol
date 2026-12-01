const { Op } = require('sequelize');
const { Usuario, Rol, DispositivoPush, Notificacion } = require('../models');

const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';
const EXPO_CHUNK_SIZE = 100;
const TOKEN_REGEX = /^(Expo|Exponent)PushToken\[.+\]$/;

const esTokenValido = (token) => typeof token === 'string' && TOKEN_REGEX.test(token);

const dividirEnLotes = (items, tamano) => {
  const lotes = [];
  for (let i = 0; i < items.length; i += tamano) lotes.push(items.slice(i, i + tamano));
  return lotes;
};

// Envía mensajes a la API de Expo y elimina los tokens que ya no están registrados.
const enviarMensajes = async (mensajes) => {
  for (const lote of dividirEnLotes(mensajes, EXPO_CHUNK_SIZE)) {
    try {
      const respuesta = await fetch(EXPO_PUSH_URL, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(lote),
      });
      const { data: tickets = [] } = await respuesta.json();

      const obsoletos = tickets
        .map((ticket, i) => (ticket.details?.error === 'DeviceNotRegistered' ? lote[i].to : null))
        .filter(Boolean);
      if (obsoletos.length > 0) {
        await DispositivoPush.destroy({ where: { token: { [Op.in]: obsoletos } } });
      }
    } catch (error) {
      // Un fallo de red no debe romper el flujo de negocio que originó la notificación.
      console.error('Error al enviar notificaciones push:', error.message);
    }
  }
};

// Envía una notificación a un usuario y deja constancia para no repetirla.
// Devuelve false si ya se había notificado o si el usuario no tiene dispositivos.
// Sin dispositivos no se registra nada: el aviso se enviará cuando el socio instale la app.
const notificarUsuario = async ({ usuarioId, tipo, referenciaId, titulo, mensaje, data = {} }) => {
  const dispositivos = await DispositivoPush.findAll({ where: { usuarioId } });
  const tokens = dispositivos.map((d) => d.token).filter(esTokenValido);
  if (tokens.length === 0) return false;

  const [, creada] = await Notificacion.findOrCreate({
    where: { usuarioId, tipo, referenciaId },
    defaults: { titulo, mensaje },
  });
  if (!creada) return false;

  await enviarMensajes(
    tokens.map((to) => ({ to, title: titulo, body: mensaje, sound: 'default', data: { tipo, ...data } })),
  );
  return true;
};

// Difunde un aviso a todos los socios activos con dispositivo registrado.
const notificarATodosLosSocios = async ({ tipo, referenciaId, titulo, mensaje, data = {} }) => {
  const socios = await Usuario.findAll({
    where: { estado: 'ACTIVO' },
    attributes: ['id'],
    include: [
      { model: Rol, as: 'rol', where: { nombre: 'CLIENTE' }, attributes: [] },
      { model: DispositivoPush, as: 'dispositivos', required: true, attributes: [] },
    ],
  });

  let enviadas = 0;
  for (const socio of socios) {
    if (await notificarUsuario({ usuarioId: socio.id, tipo, referenciaId, titulo, mensaje, data })) enviadas += 1;
  }
  return enviadas;
};

module.exports = {
  esTokenValido,
  notificarUsuario,
  notificarATodosLosSocios,
};
