const express = require('express');
const router = express.Router();
const { login, getPerfil, solicitarRecuperacion, restablecerPassword } = require('../controllers/authController');
const { verificarToken } = require('../middlewares/authMiddleware');

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Iniciar sesión de usuario (Administrador / Recepcionista / Cliente)
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: admin@boxcontrol.com
 *               password:
 *                 type: string
 *                 example: Admin123*
 *     responses:
 *       200:
 *         description: Login exitoso, retorna Token JWT y datos del usuario
 *       401:
 *         description: Credenciales incorrectas
 */
router.post('/login', login);

/**
 * @swagger
 * /api/auth/profile:
 *   get:
 *     summary: Obtener perfil del usuario autenticado
 *     tags: [Autenticación]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Datos del perfil del usuario
 *       401:
 *         description: Token no provisto o inválido
 */
router.get('/profile', verificarToken, getPerfil);

/**
 * @swagger
 * /api/auth/recuperar:
 *   post:
 *     summary: Solicitar código de recuperación de contraseña (se envía por correo)
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *                 example: marco.rivera@mail.com
 *     responses:
 *       200:
 *         description: Respuesta genérica (no revela si el correo existe)
 */
router.post('/recuperar', solicitarRecuperacion);

/**
 * @swagger
 * /api/auth/restablecer:
 *   post:
 *     summary: Restablecer contraseña con el código recibido por correo
 *     tags: [Autenticación]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, codigo, password]
 *             properties:
 *               email:
 *                 type: string
 *               codigo:
 *                 type: string
 *                 example: '123456'
 *               password:
 *                 type: string
 *                 description: Mínimo 8 caracteres con letras y números
 *     responses:
 *       200:
 *         description: Contraseña actualizada
 *       400:
 *         description: Código inválido, vencido o contraseña débil
 */
router.post('/restablecer', restablecerPassword);

module.exports = router;
