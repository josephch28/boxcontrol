const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Código temporal de recuperación de contraseña. Solo se guarda el hash del código.
const RecuperacionPassword = sequelize.define('RecuperacionPassword', {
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
  codigoHash: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'codigo_hash',
  },
  expiraEn: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'expira_en',
  },
  intentos: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  usado: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
}, {
  tableName: 'recuperaciones_password',
  timestamps: true,
  updatedAt: false,
  underscored: true,
});

module.exports = RecuperacionPassword;
