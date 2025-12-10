// backend/models/Planificacion.js
const { DataTypes } = require('sequelize');

module.exports = (sequelizeInstance) => {
  const Planificacion = sequelizeInstance.define('Planificacion', {
    id_asignacion: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
      field: 'id_asignacion'
    },
    id_trabalhador: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'id_trabalhador'
    },
    id_estacao: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'id_estacao'
    },
    data_asignacion: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'data_asignacion'
    },
    estado: {
      type: DataTypes.ENUM('activo', 'cancelado', 'completado'),
      allowNull: false,
      defaultValue: 'activo',
      field: 'estado'
    },
    hora_entrada: {
      type: DataTypes.TIME,
      allowNull: true,
      field: 'hora_entrada'
    },
    hora_salida: {
      type: DataTypes.TIME,
      allowNull: true,
      field: 'hora_salida'
    },
    observaciones: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'observaciones'
    },
    asignado_por: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'asignado_por'
    },

    // NUEVO CAMPO: estado_asistencia
    estado_asistencia: {
      type: DataTypes.STRING(20),
      allowNull: true,
      defaultValue: null,
      field: 'estado_asistencia'
      // Para no complicar con ENUM ahora; lo validaremos a nivel de lógica:
      // valores esperados en el MVP: null | 'presente'
    },

    created_at: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'created_at'
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'updated_at'
    }
  }, {
    tableName: 'planificacion_personal',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return Planificacion;
};