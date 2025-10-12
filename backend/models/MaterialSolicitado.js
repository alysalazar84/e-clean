// backend/models/MaterialSolicitado.js
const { DataTypes } = require('sequelize');

// Exporta una función que recibe la instancia de Sequelize
module.exports = (sequelizeInstance) => {
  const MaterialSolicitado = sequelizeInstance.define('MaterialSolicitado', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false
    },
    id_solicitacao: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'id_solicitacao',
      comment: 'FK para materiais_solicitacoes.id_solicitacao'
    },
    item_key: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'item_key',
      comment: 'Identificador del frontend (ej: botas, microfibra, champoo)'
    },
    id_material_catalogo: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'id_material_catalogo',
      comment: 'FK opcional para materiais.id_material (catálogo)'
    },
    quantidade: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1,
      field: 'quantidade'
    },
    talla: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: 'talla',
      comment: 'Talla/tamanho para fardas (ej: M, L, 42, 43)'
    },
    unidade: {
      type: DataTypes.STRING(20),
      allowNull: true,
      field: 'unidade',
      comment: 'Unidad de medida (ej: unid., L, ml)'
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
    tableName: 'materiais_solicitados',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return MaterialSolicitado;
};