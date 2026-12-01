const express = require('express');
const router = express.Router();
const movilController = require('../controllers/movilController');
const { verificarToken, esCliente } = require('../middlewares/authMiddleware');

router.use(verificarToken, esCliente);

/**
 * @swagger
 * /api/movil/carnet:
 *   get:
 *     summary: Carnet digital con QR, estado de membresía y resumen del mes (RF-M02, RF-M04)
 *     tags: [App Móvil (Socio)]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Datos del carnet del socio autenticado
 *       403:
 *         description: El usuario no tiene rol CLIENTE
 */
router.get('/carnet', movilController.getCarnet);

/**
 * @swagger
 * /api/movil/asistencias:
 *   get:
 *     summary: Historial de asistencias del socio con resumen mensual (RF-M06)
 *     tags: [App Móvil (Socio)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: mes
 *         schema:
 *           type: string
 *           example: 2026-09
 *         description: Mes en formato YYYY-MM (por defecto el mes actual)
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Asistencias paginadas del mes
 */
router.get('/asistencias', movilController.getAsistencias);

/**
 * @swagger
 * /api/movil/pagos:
 *   get:
 *     summary: Historial de pagos del socio por año (RF-M08)
 *     tags: [App Móvil (Socio)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: anio
 *         schema:
 *           type: integer
 *           example: 2026
 *     responses:
 *       200:
 *         description: Pagos del año y total invertido
 */
router.get('/pagos', movilController.getPagos);

/**
 * @swagger
 * /api/movil/contenido:
 *   get:
 *     summary: Rutinas y alimentación publicadas por el administrador (RF-M07)
 *     tags: [App Móvil (Socio)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: tipo
 *         schema:
 *           type: string
 *           enum: [RUTINA, ALIMENTACION]
 *     responses:
 *       200:
 *         description: Contenido publicado
 */
router.get('/contenido', movilController.getContenido);

/**
 * @swagger
 * /api/movil/rutina-del-dia:
 *   get:
 *     summary: Sesión de boxeo generada automáticamente para hoy (RF-M07)
 *     description: Combina nivel y objetivo del socio, el enfoque del día de la semana y su constancia de las últimas 2 semanas. Es estable durante el día.
 *     tags: [App Móvil (Socio)]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Rutina con fases, ejercicios, rounds y tiempos
 */
router.get('/rutina-del-dia', movilController.getRutinaDelDia);

/**
 * @swagger
 * /api/movil/ejercicios:
 *   get:
 *     summary: Catálogo de ejercicios de boxeo con instrucciones y clave de animación
 *     tags: [App Móvil (Socio)]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de ejercicios
 */
router.get('/ejercicios', movilController.getEjercicios);

/**
 * @swagger
 * /api/movil/perfil-entrenamiento:
 *   get:
 *     summary: Nivel y objetivo de entrenamiento del socio
 *     tags: [App Móvil (Socio)]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Perfil (por defecto PRINCIPIANTE / TECNICA)
 *   put:
 *     summary: Actualizar nivel y objetivo de entrenamiento
 *     tags: [App Móvil (Socio)]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nivel, objetivo]
 *             properties:
 *               nivel:
 *                 type: string
 *                 enum: [PRINCIPIANTE, INTERMEDIO, AVANZADO]
 *               objetivo:
 *                 type: string
 *                 enum: [TECNICA, CARDIO, FUERZA]
 *     responses:
 *       200:
 *         description: Perfil actualizado
 *       400:
 *         description: Valores inválidos
 */
router.get('/perfil-entrenamiento', movilController.getPerfilEntrenamiento);
router.put('/perfil-entrenamiento', movilController.actualizarPerfilEntrenamiento);

/**
 * @swagger
 * /api/movil/dispositivos:
 *   post:
 *     summary: Registrar token de notificaciones push del dispositivo (RF-M05)
 *     tags: [App Móvil (Socio)]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *             properties:
 *               token:
 *                 type: string
 *                 example: ExponentPushToken[xxxxxxxxxxxxxxxxxxxxxx]
 *               plataforma:
 *                 type: string
 *                 enum: [ANDROID, IOS]
 *     responses:
 *       200:
 *         description: Dispositivo registrado
 *       400:
 *         description: Token inválido
 *   delete:
 *     summary: Dar de baja el token push al cerrar sesión
 *     tags: [App Móvil (Socio)]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               token:
 *                 type: string
 *     responses:
 *       200:
 *         description: Dispositivo dado de baja
 */
router.post('/dispositivos', movilController.registrarDispositivo);
router.delete('/dispositivos', movilController.eliminarDispositivo);

module.exports = router;
