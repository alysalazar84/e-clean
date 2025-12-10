// backend/models/Veiculo.js
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Veiculo = sequelize.define('Veiculo', {
    id_veiculo: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    matricula: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true
    },
    modelo: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    marca: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    ano: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    estado: {
      type: DataTypes.STRING(20),
      defaultValue: 'Ativo'
    },
    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    updated_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'veiculos',
    timestamps: false
  });

  return Veiculo;
};