const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { Usuario, Rol, Sucursal, RecuperacionPassword } = require('../models');
const { enviarCodigoRecuperacion } = require('../services/mailService');

const MINUTOS_VIGENCIA_CODIGO = 15;
const SEGUNDOS_ENTRE_ENVIOS = 60;
const MAX_INTENTOS_CODIGO = 5;
const PASSWORD_REGEX = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
// Respuesta idéntica exista o no la cuenta, para no revelar qué correos están registrados.
const MENSAJE_RECUPERACION = 'Si el correo está registrado, recibirás un código para restablecer tu contraseña.';

// Iniciar sesión con email y contraseña (RF-W01, RF-M01)
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Por favor ingrese email y contraseña.',
      });
    }

    const usuario = await Usuario.findOne({
      where: { email: email.toLowerCase().trim() },
      include: [
        { model: Rol, as: 'rol', attributes: ['id', 'nombre'] },
        { model: Sucursal, as: 'sucursal', attributes: ['id', 'nombre'] },
      ],
    });

    if (!usuario) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas. Usuario no encontrado.',
      });
    }

    if (usuario.estado !== 'ACTIVO') {
      return res.status(403).json({
        success: false,
        message: 'La cuenta de usuario se encuentra inactiva.',
      });
    }

    const passwordValido = await usuario.compararPassword(password);
    if (!passwordValido) {
      return res.status(401).json({
        success: false,
        message: 'Credenciales inválidas. Contraseña incorrecta.',
      });
    }

    // Generar Token JWT
    const token = jwt.sign(
      {
        id: usuario.id,
        email: usuario.email,
        rol: usuario.rol?.nombre,
        sucursalId: usuario.sucursalId,
      },
      process.env.JWT_SECRET || 'BoxControl_Super_Secret_Key_2026_Grupo4',
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    return res.status(200).json({
      success: true,
      message: 'Inicio de sesión exitoso.',
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        email: usuario.email,
        telefono: usuario.telefono,
        rol: usuario.rol?.nombre,
        sucursal: usuario.sucursal ? {
          id: usuario.sucursal.id,
          nombre: usuario.sucursal.nombre,
        } : null,
      },
    });
  } catch (error) {
    console.error('Error en login:', error);
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor al procesar el inicio de sesión.',
      error: error.message,
    });
  }
};

// Obtener perfil del usuario autenticado
const getPerfil = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      usuario: req.usuario,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Error al consultar perfil.',
      error: error.message,
    });
  }
};

// La respuesta al cliente es siempre la misma; en desarrollo la consola explica qué ocurrió.
const logRecuperacion = (mensaje) => {
  if (process.env.NODE_ENV !== 'production') console.log(`[recuperación] ${mensaje}`);
};

// Paso 1: enviar un código de 6 dígitos al correo del usuario
const solicitarRecuperacion = async (req, res) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    if (!email) {
      return res.status(400).json({ success: false, message: 'Ingresa tu correo electrónico.' });
    }

    const usuario = await Usuario.findOne({ where: { email, estado: 'ACTIVO' } });
    if (!usuario) {
      logRecuperacion(`${email}: no hay una cuenta activa con ese correo (no se envía nada).`);
      return res.status(200).json({ success: true, message: MENSAJE_RECUPERACION });
    }

    // Evita reenvíos seguidos (abuso del correo) sin cambiar la respuesta.
    const reciente = await RecuperacionPassword.findOne({
      where: { usuarioId: usuario.id, usado: false, createdAt: { [Op.gte]: new Date(Date.now() - SEGUNDOS_ENTRE_ENVIOS * 1000) } },
    });
    if (reciente) {
      logRecuperacion(`${email}: ya se envió un código hace menos de ${SEGUNDOS_ENTRE_ENVIOS} s (no se reenvía).`);
      return res.status(200).json({ success: true, message: MENSAJE_RECUPERACION });
    }
    logRecuperacion(`${email}: generando y enviando código...`);

    const codigo = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
    await RecuperacionPassword.update({ usado: true }, { where: { usuarioId: usuario.id, usado: false } });
    await RecuperacionPassword.create({
      usuarioId: usuario.id,
      codigoHash: await bcrypt.hash(codigo, 10),
      expiraEn: new Date(Date.now() + MINUTOS_VIGENCIA_CODIGO * 60 * 1000),
    });

    await enviarCodigoRecuperacion({ para: usuario.email, nombre: usuario.nombre, codigo, minutos: MINUTOS_VIGENCIA_CODIGO });
    return res.status(200).json({ success: true, message: MENSAJE_RECUPERACION });
  } catch (error) {
    console.error('Error en recuperación de contraseña:', error);
    return res.status(500).json({ success: false, message: 'No se pudo enviar el código. Inténtalo más tarde.' });
  }
};

// Paso 2: validar el código y guardar la nueva contraseña
const restablecerPassword = async (req, res) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const codigo = String(req.body.codigo || '').trim();
    const { password } = req.body;

    if (!/^\d{6}$/.test(codigo)) {
      return res.status(400).json({ success: false, message: 'El código debe tener 6 dígitos.' });
    }
    if (!PASSWORD_REGEX.test(password || '')) {
      return res.status(400).json({ success: false, message: 'La contraseña debe tener al menos 8 caracteres, con letras y números.' });
    }

    const codigoInvalido = () =>
      res.status(400).json({ success: false, message: 'Código inválido o vencido. Solicita uno nuevo.' });

    const usuario = await Usuario.findOne({ where: { email, estado: 'ACTIVO' } });
    if (!usuario) return codigoInvalido();

    const recuperacion = await RecuperacionPassword.findOne({
      where: { usuarioId: usuario.id, usado: false, expiraEn: { [Op.gt]: new Date() } },
      order: [['createdAt', 'DESC']],
    });
    if (!recuperacion || recuperacion.intentos >= MAX_INTENTOS_CODIGO) return codigoInvalido();

    if (!(await bcrypt.compare(codigo, recuperacion.codigoHash))) {
      const intentos = recuperacion.intentos + 1;
      await recuperacion.update({ intentos, usado: intentos >= MAX_INTENTOS_CODIGO });
      return codigoInvalido();
    }

    usuario.password = password; // el hook beforeUpdate del modelo aplica el hash
    await usuario.save();
    await RecuperacionPassword.update({ usado: true }, { where: { usuarioId: usuario.id, usado: false } });

    return res.status(200).json({ success: true, message: 'Contraseña actualizada. Ya puedes iniciar sesión.' });
  } catch (error) {
    console.error('Error al restablecer contraseña:', error);
    return res.status(500).json({ success: false, message: 'No se pudo restablecer la contraseña.' });
  }
};

module.exports = {
  login,
  getPerfil,
  solicitarRecuperacion,
  restablecerPassword,
};
