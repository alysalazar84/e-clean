// backend/models/Material.js
const { DataTypes } = require('sequelize');

// Exporta una función que recibe la instancia de Sequelize
module.exports = (sequelizeInstance) => {
  const Material = sequelizeInstance.define('Material', {
    id_material: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
      field: 'id_material' // Mapea a la columna en la DB
    },
    nome: {
      type: DataTypes.STRING(255),
      allowNull: false,
      field: 'nome'
    },
    categoria: {
      type: DataTypes.STRING(100),
      allowNull: true, // Puede ser NULL en tu esquema
      field: 'categoria'
    },
    unidade: {
      type: DataTypes.STRING(20),
      allowNull: true, // Puede ser NULL en tu esquema
      defaultValue: 'unid.',
      field: 'unidade'
    },
    tipo_controle: {
      type: DataTypes.ENUM('simples', 'tamanho', 'volume_ml'),
      allowNull: false,
      field: 'tipo_controle'
    }
  }, {
    tableName: 'materiais', // Asegúrate de que coincida con el nombre de tu tabla en la DB
    timestamps: false // Tu tabla no tiene created_at/updated_at
  });

  return Material;
};
