const nodemailer = require('nodemailer');

const esProduccion = process.env.NODE_ENV === 'production';
let transporterPromise = null;

// SMTP real si está configurado; en desarrollo, una bandeja de prueba de Ethereal
// (los correos no se entregan: se ven en la URL de vista previa que se imprime en consola).
const crearTransporter = async () => {
  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  if (esProduccion) throw new Error('SMTP no configurado (SMTP_HOST, SMTP_USER, SMTP_PASS).');

  const cuenta = await nodemailer.createTestAccount();
  console.log(`✉ Correo de desarrollo (Ethereal) activo: ${cuenta.user}`);
  return nodemailer.createTransport({ host: cuenta.smtp.host, port: cuenta.smtp.port, secure: cuenta.smtp.secure, auth: { user: cuenta.user, pass: cuenta.pass } });
};

const obtenerTransporter = () => {
  if (!transporterPromise) {
    transporterPromise = crearTransporter().catch((error) => {
      transporterPromise = null; // reintentar en el próximo envío
      throw error;
    });
  }
  return transporterPromise;
};

const enviarCorreo = async ({ para, asunto, texto, html }) => {
  const transporter = await obtenerTransporter();
  const info = await transporter.sendMail({
    from: process.env.SMTP_FROM || '"Guante Dorado · BoxControl" <no-reply@boxcontrol.com>',
    to: para,
    subject: asunto,
    text: texto,
    html,
  });
  const vistaPrevia = nodemailer.getTestMessageUrl(info);
  if (vistaPrevia) console.log(`✉ Vista previa del correo a ${para}: ${vistaPrevia}`);
  return info;
};

const escapeHtml = (valor) =>
  String(valor).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const enviarCodigoRecuperacion = ({ para, nombre, codigo, minutos }) =>
  enviarCorreo({
    para,
    asunto: 'Tu código para restablecer la contraseña',
    texto: `Hola ${nombre}, tu código de recuperación es ${codigo}. Vence en ${minutos} minutos. Si no lo solicitaste, ignora este correo.`,
    html: `
      <div style="font-family:Arial,sans-serif;background:#0B0B0D;color:#F5EFE0;padding:32px">
        <h2 style="margin:0;letter-spacing:2px">GUANTE <span style="color:#E8B84A">DORADO</span></h2>
        <p>Hola ${escapeHtml(nombre)}, usa este código para restablecer tu contraseña:</p>
        <p style="font-size:32px;letter-spacing:8px;color:#E8B84A;font-weight:bold">${codigo}</p>
        <p style="color:#A5A5AF">Vence en ${minutos} minutos. Si no lo solicitaste, ignora este correo.</p>
      </div>`,
  });

module.exports = { enviarCodigoRecuperacion };
