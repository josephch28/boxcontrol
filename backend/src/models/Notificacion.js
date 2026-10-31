const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Bitácora de notificaciones enviadas. Su índice único evita enviar dos veces
// el mismo aviso (ej. vencimiento de una misma membresía) al mismo usuario.
const Notificacion = sequelize.define('Notificacion', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  usuarioId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'usuario_id',
  },
  tipo: {
    type: DataTypes.ENUM('VENCIMIENTO', 'CONTENIDO'),
    allowNull: false,
  },
  referenciaId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'referencia_id',
  },
  titulo: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  mensaje: {
    type: DataTypes.STRING(255),
    allowNull: false,
  },
}, {
  tableName: 'notificaciones',
  timestamps: true,
  updatedAt: false,
  underscored: true,
  indexes: [
    { unique: true, fields: ['usuario_id', 'tipo', 'referencia_id'], name: 'uq_notificacion_destino' },
  ],
});

module.exports = Notificacion;
