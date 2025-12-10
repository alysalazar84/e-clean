// backend/models/Categoria.js
const { DataTypes } = require('sequelize');

module.exports = (sequelizeInstance) => {
  const Categoria = sequelizeInstance.define('Categoria', {
    id_categoria: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
      field: 'id_categoria',
    },
    nome: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      field: 'nome',
      validate: {
        len: [2, 100],
      },
    },
    ativo: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'ativo',
    },
  }, {
    tableName: 'categorias',
    timestamps: false,
  });

  return Categoria;
};