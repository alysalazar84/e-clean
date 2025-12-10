// backend/models/Viagem.js
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Viagem = sequelize.define('Viagem', {
    id_viagem: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    id_trabalhador: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    id_veiculo: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    data_entrega_planejada: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    data_criacao: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    estado: {
      type: DataTypes.STRING(20),
      defaultValue: 'Planejado'
    },
    observacoes: {
      type: DataTypes.TEXT,
      allowNull: true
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
    tableName: 'viagens',
    timestamps: false
  });

  return Viagem;
};