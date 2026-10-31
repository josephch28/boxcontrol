const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Token de notificaciones push (Expo) asociado a un dispositivo de un usuario (RF-M05)
const DispositivoPush = sequelize.define('DispositivoPush', {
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
  token: {
    type: DataTypes.STRING(255),
    allowNull: false,
    unique: true,
  },
  plataforma: {
    type: DataTypes.ENUM('ANDROID', 'IOS', 'OTRO'),
    defaultValue: 'OTRO',
  },
}, {
  tableName: 'dispositivos_push',
  timestamps: true,
  underscored: true,
});

module.exports = DispositivoPush;
