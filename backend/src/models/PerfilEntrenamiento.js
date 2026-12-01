const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

// Preferencias de entrenamiento del socio que alimentan el generador de rutinas.
const PerfilEntrenamiento = sequelize.define('PerfilEntrenamiento', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  clienteId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    field: 'cliente_id',
  },
  nivel: {
    type: DataTypes.ENUM('PRINCIPIANTE', 'INTERMEDIO', 'AVANZADO'),
    defaultValue: 'PRINCIPIANTE',
  },
  objetivo: {
    type: DataTypes.ENUM('TECNICA', 'CARDIO', 'FUERZA'),
    defaultValue: 'TECNICA',
  },
}, {
  tableName: 'perfiles_entrenamiento',
  timestamps: true,
  underscored: true,
});

module.exports = PerfilEntrenamiento;
