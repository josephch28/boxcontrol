// Deja la base lista para una presentación en vivo (se ejecuta después del seed):
// 1. Restaura la contraseña Socio123* de los socios de prueba (el seed no la toca si ya existen).
// 2. Elimina al socio que se crea en vivo durante el demo, para poder repetir el alta.
// 3. Vacía avisos push enviados, dispositivos registrados y códigos de recuperación,
//    para que las notificaciones vuelvan a enviarse y ningún teléfono reciba avisos de otra cuenta.
const { Op } = require('sequelize');
const {
  sequelize,
  Usuario,
  Rol,
  Cliente,
  Membresia,
  Pago,
  Asistencia,
  PerfilEntrenamiento,
  DispositivoPush,
  Notificacion,
  RecuperacionPassword,
} = require('../models');

const PASSWORD_SOCIOS = 'Socio123*';
const DOMINIO_SOCIOS_SEED = '@mail.com';
const SOCIOS_CREADOS_EN_DEMO = ['andy.demo@mail.com'];

async function eliminarSocioDemo(email, transaction) {
  const usuario = await Usuario.findOne({ where: { email }, transaction });
  if (!usuario) return false;

  const cliente = await Cliente.findOne({ where: { usuarioId: usuario.id }, transaction });
  if (cliente) {
    const porCliente = { where: { clienteId: cliente.id }, transaction };
    await Asistencia.destroy(porCliente);
    await Pago.destroy(porCliente);
    await Membresia.destroy(porCliente);
    await PerfilEntrenamiento.destroy(porCliente);
    await cliente.destroy({ transaction });
  }
  await usuario.destroy({ transaction });
  return true;
}

async function prepararDemo() {
  const transaction = await sequelize.transaction();
  try {
    const rolCliente = await Rol.findOne({ where: { nombre: 'CLIENTE' }, transaction });
    const socios = await Usuario.findAll({
      where: {
        rolId: rolCliente.id,
        email: { [Op.like]: `%${DOMINIO_SOCIOS_SEED}`, [Op.notIn]: SOCIOS_CREADOS_EN_DEMO },
      },
      transaction,
    });
    // Se asigna uno por uno para que el hook beforeUpdate del modelo aplique el hash.
    for (const socio of socios) {
      socio.password = PASSWORD_SOCIOS;
      await socio.save({ transaction });
    }

    let eliminados = 0;
    for (const email of SOCIOS_CREADOS_EN_DEMO) {
      if (await eliminarSocioDemo(email, transaction)) eliminados += 1;
    }

    const todos = { where: {}, transaction };
    const avisos = await Notificacion.destroy(todos);
    const dispositivos = await DispositivoPush.destroy(todos);
    const codigos = await RecuperacionPassword.destroy(todos);

    await transaction.commit();
    console.log('\n🎬 DEMO PREPARADA');
    console.log(`  • Contraseña ${PASSWORD_SOCIOS} restaurada en ${socios.length} socios`);
    console.log(`  • Socios de demo eliminados: ${eliminados} (${SOCIOS_CREADOS_EN_DEMO.join(', ')})`);
    console.log(`  • Avisos push: ${avisos} · dispositivos: ${dispositivos} · códigos de recuperación: ${codigos} (borrados)`);
    console.log('  → Inicia sesión en los iPhone y reinicia el backend para enviar los avisos de vencimiento.\n');
    process.exit(0);
  } catch (error) {
    await transaction.rollback();
    console.error('Error al preparar la demo:', error);
    process.exit(1);
  }
}

prepararDemo();
