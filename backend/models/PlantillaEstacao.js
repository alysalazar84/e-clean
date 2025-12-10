// backend/models/PlantillaEstacao.js
const { DataTypes } = require('sequelize');

module.exports = (sequelizeInstance) => {
  const PlantillaEstacao = sequelizeInstance.define('PlantillaEstacao', {
    id_plantilla: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
      field: 'id_plantilla'
    },
    id_estacao: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'id_estacao'
    },
    data_inicio: {
      type: DataTypes.DATEONLY,
      allowNull: false,
      field: 'data_inicio'
    },
    data_fim: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      field: 'data_fim'
    },
    dia_semana: {
      type: DataTypes.TINYINT,
      allowNull: true,
      field: 'dia_semana',
      comment: '0=Domingo, 1=Lunes, ..., 6=Sábado. NULL=todos los días'
    },
    trabalhadores_requeridos: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'trabalhadores_requeridos'
    },
    observaciones: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'observaciones'
    },
    activo: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'activo'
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
    tableName: 'plantillas_estacoes',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return PlantillaEstacao;
};