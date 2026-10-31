const { Op } = require('sequelize');
const { Membresia, Cliente, TipoMembresia } = require('../models');
const { notificarUsuario } = require('./notificacionService');

const UNA_HORA_MS = 60 * 60 * 1000;
const DIAS_ANTICIPACION = Number(process.env.NOTIF_DIAS_VENCIMIENTO) || 3;

const formatearFecha = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const mensajeVencimiento = (dias) => {
  if (dias === 0) return { titulo: 'TU MEMBRESÍA VENCE HOY', cuando: 'vence hoy' };
  if (dias === 1) return { titulo: 'TU MEMBRESÍA VENCE MAÑANA', cuando: 'vence mañana' };
  return { titulo: `TU MEMBRESÍA VENCE EN ${dias} DÍAS`, cuando: `vence en ${dias} días` };
};

// Avisa a los socios cuya membresía vence dentro de la ventana configurada (RF-M05).
const notificarMembresiasPorVencer = async () => {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const limite = new Date(hoy);
  limite.setDate(limite.getDate() + DIAS_ANTICIPACION);

  const membresias = await Membresia.findAll({
    where: { estado: 'ACTIVA', fechaFin: { [Op.between]: [formatearFecha(hoy), formatearFecha(limite)] } },
    include: [
      { model: Cliente, as: 'cliente', attributes: ['usuarioId'] },
      { model: TipoMembresia, as: 'tipoMembresia', attributes: ['nombre'] },
    ],
  });

  let enviadas = 0;
  for (const membresia of membresias) {
    const dias = Math.round((new Date(`${membresia.fechaFin}T00:00:00`) - hoy) / (24 * UNA_HORA_MS));
    const { titulo, cuando } = mensajeVencimiento(dias);
    const plan = membresia.tipoMembresia?.nombre || 'plan';

    const notificada = await notificarUsuario({
      usuarioId: membresia.cliente.usuarioId,
      tipo: 'VENCIMIENTO',
      referenciaId: membresia.id,
      titulo,
      mensaje: `Tu ${plan} ${cuando} (${membresia.fechaFin}). Renueva pasando por recepción.`,
      data: { membresiaId: membresia.id, diasRestantes: dias },
    });
    if (notificada) enviadas += 1;
  }
  return enviadas;
};

// Ejecuta la revisión al arrancar y luego cada hora. Es idempotente gracias a la bitácora.
const iniciarJobVencimientos = () => {
  const ejecutar = async () => {
    try {
      const enviadas = await notificarMembresiasPorVencer();
      if (enviadas > 0) console.log(`✓ Notificaciones de vencimiento enviadas: ${enviadas}`);
    } catch (error) {
      console.error('Error en el job de vencimientos:', error.message);
    }
  };

  ejecutar();
  return setInterval(ejecutar, UNA_HORA_MS);
};

module.exports = { iniciarJobVencimientos, notificarMembresiasPorVencer };
